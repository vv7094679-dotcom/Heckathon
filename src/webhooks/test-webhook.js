const analyze = require('../ai/analyze');

module.exports = async (req, res) => {
  try {
    const files = req.body.files || [];
    if (!Array.isArray(files) || files.length === 0) return res.status(400).json({ ok: false, error: 'missing files array' });

    const patches = files.map(f => ({ filename: f.filename, content: f.content || f.patch || '' }));
    const comments = await analyze(patches);
    return res.json({ ok: true, comments });
  } catch (err) {
    console.error('test webhook error', err);
    return res.status(500).json({ ok: false, error: 'server error' });
  }
};
