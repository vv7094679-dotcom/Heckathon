#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const analyze = require('./ai/analyze');

function collectFiles(dir, exts = ['.js', '.ts']) {
  const out = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const ignoreDirs = new Set(['node_modules', '.git', '.cache']);
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (ignoreDirs.has(e.name)) continue;
      out.push(...collectFiles(full, exts));
    } else {
      if (exts.includes(path.extname(e.name))) {
        out.push(full);
      }
    }
  }
  return out;
}

async function runOnPath(target) {
  const stat = fs.statSync(target);
  const patches = [];
  if (stat.isDirectory()) {
    const files = collectFiles(target);
    for (const f of files) {
      patches.push({ filename: f, content: fs.readFileSync(f, 'utf8') });
    }
  } else {
    patches.push({ filename: target, content: fs.readFileSync(target, 'utf8') });
  }

  const comments = await analyze(patches);
  if (!comments || comments.length === 0) {
    console.log('No issues found.');
    return;
  }

  console.log('Automated review results:\n');
  for (const c of comments) {
    const loc = c.line ? ` (line ${c.line})` : '';
    console.log(`- ${c.filename}${loc}: ${c.message}`);
  }
}

const target = process.argv[2] || '.';
runOnPath(target).catch(err => { console.error('Error:', err); process.exit(1); });
