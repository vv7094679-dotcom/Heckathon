const OpenAI = require('openai');

const cache = new Map();

function makeCacheKey(patches) {
  try {
    return JSON.stringify(patches.map(p => ({ filename: p.filename, snippet: (p.patch || p.content || '').slice(0, 500) })));
  } catch (e) {
    return String(Date.now());
  }
}

async function reviewWithLLM(patches, options = {}) {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  const useModel = options.model || process.env.ANALYZER_LLM_MODEL || 'gpt-4o-mini';

  const key = makeCacheKey(patches);
  if (cache.has(key)) return cache.get(key);

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const promptParts = ['You are a helpful code review assistant. For each file below, return a JSON array of issues with keys: filename, message, severity (optional), line (optional). Keep results concise.\n'];

  for (const p of patches) {
    const content = (p.patch || p.content || '').slice(0, 2000);
    promptParts.push(`### File: ${p.filename}\n${content}\n`);
  }

  const prompt = promptParts.join('\n');

  try {
    const resp = await client.chat.completions.create({
      model: useModel,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800,
      temperature: 0.0
    });

    const text = (resp && resp.choices && resp.choices[0] && resp.choices[0].message && resp.choices[0].message.content) || '';

    // Try to extract JSON from the model response
    let parsed = null;
    const firstJson = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
    try {
      if (firstJson) parsed = JSON.parse(firstJson[0]);
      else parsed = JSON.parse(text);
    } catch (e) {
      parsed = null;
    }

    if (Array.isArray(parsed)) {
      cache.set(key, parsed);
      return parsed;
    }

    // Fallback: return null so caller can use heuristics
    return null;
  } catch (err) {
    return null;
  }
}

module.exports = { reviewWithLLM };
