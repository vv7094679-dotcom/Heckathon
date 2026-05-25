const express = require('express');
const bodyParser = require('body-parser');

const githubWebhook = require('./webhooks/github');
const gitlabWebhook = require('./webhooks/gitlab');
const testWebhook = require('./webhooks/test-webhook');

const app = express();
app.use(bodyParser.json());

app.post('/webhook/github', githubWebhook);

app.post('/webhook/gitlab', gitlabWebhook);

app.post('/webhook/test', testWebhook);

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.get('/ready', (req, res) => res.status(200).send('ready'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AI Code Review Assistant backend running on port ${PORT}`);
});
