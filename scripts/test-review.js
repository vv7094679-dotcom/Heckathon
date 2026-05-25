const analyze = require('../src/ai/analyze');

async function run() {
  const patches = [
    {
      filename: 'sample_repo/example.js',
      patch: `+function example() {
+  // TODO: remove debug
+  console.log('debug');
+  const a = [];
+  for (let i = 0; i < 1000; i++) {
+    a.push(i);
+  }
+  eval('2+2');
+}`
    }
  ];

  const comments = await analyze(patches);
  console.log('Automated review results:\n');
  if (!comments || comments.length === 0) console.log('No issues found.');
  for (const c of comments) {
    console.log(`- ${c.filename}: ${c.message}`);
  }
}

run().catch(err => {
  console.error('Test run failed', err);
  process.exit(1);
});
