const analyze = require('../ai/analyze');
const github = require('../integrations/github');

module.exports = async (req, res) => {
  try {
    const event = req.headers['x-github-event'] || req.headers['x-github-event'.toLowerCase()];
    if (!event || event !== 'pull_request') return res.status(200).send('ignored-event');

    const action = req.body.action;
    if (!['opened', 'synchronize', 'reopened'].includes(action)) return res.status(200).send('no-op-action');

    const pr = req.body.pull_request;
    const owner = req.body.repository.owner.login;
    const repo = req.body.repository.name;
    const number = pr.number;

    const files = await github.getPullFiles(owner, repo, number);
    const patches = files.map(f => ({ filename: f.filename, patch: f.patch || '' }));
    const comments = await analyze(patches);

    if (comments && comments.length) {
      await github.postReview(owner, repo, number, comments);
    }

    res.status(200).send('processed');
  } catch (err) {
    console.error('github webhook error', err);
    res.status(500).send('error');
  }
};
