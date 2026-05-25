const axios = require('axios');

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
if (!GITHUB_TOKEN) {
  console.warn('Warning: GITHUB_TOKEN not set — authenticated GitHub requests will fail. Set GITHUB_TOKEN in environment.');
}

const api = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Authorization: GITHUB_TOKEN ? `token ${GITHUB_TOKEN}` : undefined,
    'User-Agent': 'ai-code-review-assistant'
  }
});

module.exports = {
  getPullFiles: async (owner, repo, pull_number) => {
    const res = await api.get(`/repos/${owner}/${repo}/pulls/${pull_number}/files`);
    return res.data || [];
  },

  postReview: async (owner, repo, pull_number, comments) => {
    const lines = comments.map(c => `- **${c.filename}**: ${c.message}`);
    const body = `Automated review suggestions:\n\n${lines.join('\n')}`;
    await api.post(`/repos/${owner}/${repo}/pulls/${pull_number}/reviews`, {
      body,
      event: 'COMMENT'
    });
  }
};
