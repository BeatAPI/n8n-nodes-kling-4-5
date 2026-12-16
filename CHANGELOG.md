# Changelog

All notable changes to **BeatAPI/n8n-nodes-kling-4-5** are documented in this file.

## [2.0.0] - 2026-12-16

### Changed
- Upgraded package (`n8n-nodes-kling-4-5`) and community node (`BeatApiKling45` / `BeatAPI Kling 4.5 Preview`) to live **Kling 4.5 Preview** (`kling-v4.5-preview`).
- Added full support for **4–45s duration**, **6 aspect ratios** (`16:9`, `9:16`, `1:1`, `4:3`, `3:4`, `21:9`), **first & last frame URLs**, **synced stereo audio (`generate_audio`)**, **480p Draft Mode (`draft: true`)**, and the dedicated **Promote Draft to 1080p (`finalizeDraft`)** operation using `draft_task_id`.
- Updated both workflow templates (`workflows/quickstart-workflow.json` and `workflows/kling-4-5-native-http-workflow.json`) and test suites.

## [1.0.0] - 2026-12-08

### Added
- Initial n8n community node, BeatAPI credentials type, native HTTP polling workflow, and CI verification.
