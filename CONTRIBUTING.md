# Contributing to BeatAPI/n8n-nodes-kling-4-5

Thank you for helping improve **BeatAPI/n8n-nodes-kling-4-5**!

## Development Guidelines

1. **Follow the live BeatAPI OpenAPI contract:** all generation calls target `https://api.beatapi.io/v1/videos/tasks` with `Authorization: Bearer <BEATAPI_API_KEY>` and `Idempotency-Key`. See [Kling 4.5 Preview API Reference](https://docs.beatapi.io/api-reference/video-api/kling-v4-5-preview).
2. **Never commit secrets or real API keys:** store keys in n8n encrypted credentials (`BeatAPI API` or HTTP Bearer Auth).
3. **Run `npm test` before opening a PR:** validates TypeScript build, `dist/` node & credential outputs, icon copy, and workflow tests.

## Reporting Issues

Open an issue at [github.com/BeatAPI/n8n-nodes-kling-4-5/issues](https://github.com/BeatAPI/n8n-nodes-kling-4-5/issues) with your n8n version, Node.js version, and redacted error output.
