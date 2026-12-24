<p align="center">
  <a href="https://beatapi.io/kling-4.5-api">
    <img src="assets/banner.svg" alt="Kling 4.5 Preview n8n Community Node by BeatAPI" width="100%" />
  </a>
</p>

# n8n Community Node for Kling 4.5 Preview (by BeatAPI)

[![CI](https://github.com/BeatAPI/n8n-nodes-kling-4-5/actions/workflows/ci.yml/badge.svg)](https://github.com/BeatAPI/n8n-nodes-kling-4-5/actions/workflows/ci.yml)
[![Powered by BeatAPI](https://img.shields.io/badge/Powered%20by-BeatAPI-1258ff?style=flat-square)](https://beatapi.io/kling-4.5-api)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**[Kling 4.5 Preview API Page](https://beatapi.io/kling-4.5-api) ([中文](https://beatapi.io/zh/kling-4.5-api) · [日本語](https://beatapi.io/ja/kling-4.5-api)) · [Prompt Gallery](https://beatapi.io/kling-4-5-prompts) ([中文](https://beatapi.io/zh/kling-4-5-prompts)) · [Awesome Prompts](https://github.com/BeatAPI/awesome-kling-4-5-prompts) · [API Reference](https://beatapi.io/docs/api-reference/video-api/kling-v4-5-preview) · [What Is Kling 4.5 Preview?](https://beatapi.io/blog/what-is-kling-4-5-preview) · [API Starter Kit](https://github.com/BeatAPI/kling-4-5-api) · [MCP Server](https://github.com/BeatAPI/kling-4-5-mcp) · [ComfyUI Nodes](https://github.com/BeatAPI/kling-4-5-comfyui)**

Official **n8n community node** (`BeatAPI Kling 4.5 Preview`) and **zero-install native HTTP workflow template** for automating live **Kling 4.5 Preview** (`kling-v4.5-preview`) via BeatAPI (`POST https://api.beatapi.io/v1/videos/tasks`).

## Supported Operations

| Operation | BeatAPI Endpoint | Description |
| --- | --- | --- |
| **Generate Video** (`generate`) | `POST /v1/videos/tasks` | Create a 4–45s video from text or first/last frame URLs with synced stereo audio (`1080p` final or `480p` Draft Mode with `draft: true`). Also supports legacy `kling-v4` / `kling-v4-flash`. |
| **Promote Draft to 1080p** (`finalizeDraft`) | `POST /v1/videos/tasks` | Render a 1080p final from a succeeded 480p draft (`draft_task_id`, ≤7 days old). |
| **Get Task Result** (`getTask`) | `GET /v1/tasks/{task_id}` | Retrieve status, usage receipt, and final MP4 URL with optional built-in polling (`waitUntilDone`). |

## Included n8n Workflows

- [`workflows/quickstart-workflow.json`](workflows/quickstart-workflow.json) — Manual Trigger → `BeatAPI Kling 4.5 Preview` community node (8s 1080p with synced stereo audio).
- [`workflows/kling-4-5-native-http-workflow.json`](workflows/kling-4-5-native-http-workflow.json) — **Works on n8n Cloud & self-hosted without installing custom packages**: uses built-in `HTTP Request` + `Wait` + `If` nodes with `Idempotency-Key`, transient `429/5xx` retry backoff, deadline guards, and automatic task polling.

## Verified Live BeatAPI Pricing

Billed per output second. Synced stereo audio (`generate_audio`), aspect ratio, and frame inputs add **$0**. Failed or moderated jobs are **100% automatically refunded**. See [beatapi.io/pricing](https://beatapi.io/pricing).

| Model / Spec | Resolution | Per Second | 8s Clip | Notes |
| --- | --- | ---: | ---: | --- |
| `kling-v4.5-preview` (`kling-v4.5-preview-480p`) | `480p` (`draft: true`) | **$0.049** / s | **$0.392** | Fast Draft Mode; promote to 1080p within 7 days |
| `kling-v4.5-preview` (`kling-v4.5-preview-1080p`) | `1080p` | **$0.1576** / s | **$1.2608** | 4–45s final render with synced stereo audio |
| `kling-v4-flash` (legacy) | `720p` | **$0.0799** / s | **$0.6392** | Legacy fast v4 tier |
| `kling-v4` (legacy) | `720p` / `1080p` | **$0.15** / **$0.23** / s | **$1.20** / **$1.84** | Legacy v4 tier |

## Installation & Build

### Option A: Self-Hosted n8n (Community Node from Source)

```bash
git clone https://github.com/BeatAPI/n8n-nodes-kling-4-5.git
cd n8n-nodes-kling-4-5
npm install && npm test
```

Link or install the compiled package in your n8n custom nodes folder (`~/.n8n/custom`), restart n8n, and configure the **BeatAPI API** credential with your key from [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys).

### Option B: n8n Cloud (Zero Package Install)

Import [`workflows/kling-4-5-native-http-workflow.json`](workflows/kling-4-5-native-http-workflow.json) directly into n8n and attach a standard **Header Auth / HTTP Bearer Auth** credential using your BeatAPI API key.

## Testing

```bash
npm test
```

Runs `tsc` build, copies the node icon, validates `package.json` n8n metadata + `dist/` outputs (`tests/verify-package.mjs`), and executes the native HTTP workflow state-machine test suite (`tests/native-workflow.test.mjs`).

## Related BeatAPI Projects & Resources

- **Kling 4.5 Preview Product Page & Playground:** [beatapi.io/kling-4.5-api](https://beatapi.io/kling-4.5-api) · [中文](https://beatapi.io/zh/kling-4.5-api) · [日本語](https://beatapi.io/ja/kling-4.5-api)
- **Kling 4.5 Prompt Gallery:** [beatapi.io/kling-4-5-prompts](https://beatapi.io/kling-4-5-prompts) · [中文画廊](https://beatapi.io/zh/kling-4-5-prompts)
- **Awesome Kling 4.5 Prompts (GitHub):** [BeatAPI/awesome-kling-4-5-prompts](https://github.com/BeatAPI/awesome-kling-4-5-prompts)
- **What Is Kling 4.5 Preview?:** [beatapi.io/blog/what-is-kling-4-5-preview](https://beatapi.io/blog/what-is-kling-4-5-preview)
- **API Documentation:** [beatapi.io/docs/api-reference/video-api/kling-v4-5-preview](https://beatapi.io/docs/api-reference/video-api/kling-v4-5-preview) · [beatapi.io/docs](https://beatapi.io/docs)
- **Python / Node.js / TypeScript / cURL Starter Kit:** [BeatAPI/kling-4-5-api](https://github.com/BeatAPI/kling-4-5-api)
- **MCP Server (Claude / Cursor / Glama):** [BeatAPI/kling-4-5-mcp](https://github.com/BeatAPI/kling-4-5-mcp)
- **ComfyUI Custom Nodes:** [BeatAPI/kling-4-5-comfyui](https://github.com/BeatAPI/kling-4-5-comfyui)

## License

MIT — see [LICENSE](LICENSE).
