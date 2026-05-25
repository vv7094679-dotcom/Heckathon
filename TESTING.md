# Testing Guide

Quick manual tests for the AI Code Review Assistant

1. Install dependencies

```bash
npm install
```

2. Run Jest unit tests

```bash
npm test
```

3. Run the test webhook server

```bash
# set GITHUB_TOKEN if you plan to call GitHub APIs
GITHUB_TOKEN=your_token PORT=3000 node src/index.js
```

4. Post a test payload to the local test webhook endpoint

```bash
curl -X POST http://localhost:3000/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"files":[{"filename":"a.js","content":"console.log(1) // TODO"}]}'
```

Response: JSON with `ok: true` and `comments` array.
