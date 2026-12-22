# SKINOVA

**YOUR PHOTO. YOUR MINECRAFT SKIN.**

SKINOVA is a Discord.js + TypeScript application that turns an uploaded photo into a valid 64×64 Minecraft skin texture. The first implementation focuses on the reliable core: secure image validation, deterministic pixel-art skin generation, downloadable PNG output, Discord slash commands, and an HTTP API. An AI provider can be configured later without changing the skin-format engine.

## Requirements
- Node.js 20.11 or newer
- Discord application/bot credentials for Discord features

## Quick start (Windows)
1. Install Node.js 20.11+.
2. Run `install.bat`.
3. Copy `.env.example` to `.env` and fill in your Discord token, application ID and (optionally) guild ID.
4. Run `npm run register-commands` once.
5. Run `start.bat`.

## Commands
- `/convert photo style model` — generate a valid Minecraft skin PNG from an uploaded photo.
- `/quickconvert photo` — use default style and Steve model.
- `/help` — show usage and privacy notes.

The converter uses local image analysis and deterministic pixel-art synthesis. It does not claim to perform AI face recognition or call an external image-generation API. Uploaded photos are processed in memory and are not stored; generated skins are saved under `data/skins` until removed by the owner.

## HTTP API
`POST /api/convert` accepts multipart form data with a `photo` file and optional `style` and `model` fields. It returns a PNG download. `GET /health` reports service status.

## Development
```bash
npm install
npm run dev
npm test
npm run build
```

See `docs/` for format, architecture, Discord setup, security and deployment notes. Never commit `.env` or bot credentials.