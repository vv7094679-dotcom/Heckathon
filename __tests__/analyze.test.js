const analyze = require('../src/ai/analyze');

test('detects console.log and todo and eval', async () => {
  const patches = [
    { filename: 'test.js', content: "function f(){\n  // TODO fix\n  console.log('x');\n  eval('2+2');\n}\n" }
  ];
  const res = await analyze(patches);
  const messages = res.map(r => r.message);
  expect(messages).toEqual(expect.arrayContaining([
    expect.stringContaining('console.log'),
    expect.stringContaining('TODO'),
    expect.stringContaining('eval')
  ]));
});

test('returns empty for clean code', async () => {
  const patches = [ { filename: 'clean.js', content: 'function a(){ return 1; }' } ];
  const res = await analyze(patches);
  expect(res.length).toBe(0);
});
