# Security Policy

## Protecting Your BeatAPI API Key

- Never hardcode `BEATAPI_API_KEY` inside exported n8n workflow JSONs.
- Use n8n's built-in encrypted credential store (`BeatAPI API` or `HTTP Bearer Auth`).
- Rotate compromised keys immediately at [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys).

## Reporting a Vulnerability

If you discover a security vulnerability in **BeatAPI/n8n-nodes-kling-4-5**, please email **security@beatapi.io** with reproduction steps rather than opening a public issue. We acknowledge reports within 48 hours.
