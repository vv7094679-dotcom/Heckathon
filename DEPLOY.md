Deployment
==========

Run with Docker (build + run):

```bash
docker build -t ai-code-review-assistant .
docker run -e OPENAI_API_KEY="sk_..." -e ANALYZE_USE_LLM=1 -p 3000:3000 ai-code-review-assistant
```

Or use docker-compose (copy `.env.example` to `.env` and fill in keys):

```bash
cp .env.example .env
docker-compose up --build
```

For production, ensure `GITHUB_TOKEN` and `OPENAI_API_KEY` are set and expose the webhook endpoint publicly (ngrok or deployed URL) so GitHub/GitLab can reach `/webhook/github`.
