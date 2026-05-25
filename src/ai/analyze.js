const acorn = require('acorn');
const { reviewWithLLM } = require('./llm');

function findLongFunctions(code, limit = 50) {
  const issues = [];
  try {
    const ast = acorn.parse(code, { ecmaVersion: 2020, locations: true });
    acorn.walk = require('acorn-walk');
    acorn.walk.simple(ast, {
      FunctionDeclaration(node) {
        const lines = node.loc.end.line - node.loc.start.line;
        if (lines >= limit) issues.push({ line: node.loc.start.line, lines });
      },
      FunctionExpression(node) {
        const lines = node.loc.end.line - node.loc.start.line;
        if (lines >= limit) issues.push({ line: node.loc.start.line, lines });
      },
      ArrowFunctionExpression(node) {
        const lines = node.loc.end.line - node.loc.start.line;
        if (lines >= limit) issues.push({ line: node.loc.start.line, lines });
      }
    });
  } catch (e) {
  }
  return issues;
}

module.exports = async function analyzeCode(patches) {
  const results = [];
  for (const p of patches) {
    const { filename } = p;
    const patch = p.patch || p.content || '';
    if (!patch) continue;

    const lower = patch.toLowerCase();

    if (lower.includes('console.log(')) {
      results.push({ filename, message: 'Avoid leaving console.log in production code.' });
    }

    if (lower.includes('todo')) {
      results.push({ filename, message: 'Contains TODOs — consider resolving before merge.' });
    }

    if (lower.includes('eval(')) {
      results.push({ filename, message: 'Usage of eval detected — this can be a security risk.' });
    }

    if (patch.length > 2000) {
      results.push({ filename, message: 'Large change in this file — consider splitting into smaller commits.' });
    }

    if (/(for\s*\(.*;.*;.*\))/.test(patch) && /push\(|concat\(|splice\(/.test(patch)) {
      results.push({ filename, message: 'Potentially heavy array operations inside loop — check for performance impact.' });
    }

    if (/new RegExp\(/.test(patch) && /\\\\\w\+/.test(patch)) {
      results.push({ filename, message: 'Potentially unsafe dynamic RegExp creation detected.' });
    }

    
    const longFns = findLongFunctions(patch, 80);
    if (longFns.length) {
      for (const f of longFns) {
        results.push({ filename, message: `Function is long (${f.lines} lines) — consider refactoring.`, line: f.line });
      }
    }
  }
  // Optionally enhance results using an LLM. Enable by setting ANALYZE_USE_LLM=1 and providing OPENAI_API_KEY.
  if (process.env.ANALYZE_USE_LLM === '1') {
    try {
      const llmRes = await reviewWithLLM(patches);
      if (Array.isArray(llmRes)) {
        for (const item of llmRes) {
          if (item && item.filename && item.message) results.push(item);
        }
      }
    } catch (e) {
      // ignore LLM failures and fall back to heuristics
    }
  }

  return results;
};
