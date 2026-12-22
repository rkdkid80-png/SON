# SKINOVA

**YOUR PHOTO. YOUR MINECRAFT SKIN.**

SKINOVA is a Discord.js + TypeScript service with a React skin studio. It can generate a 64×64 Minecraft skin texture from a photo using local color sampling and pixel-art synthesis, then let you preview and edit the texture in the browser.

## Windows setup

1. Install Node.js 20.11 or newer.
2. Run `install.bat` from the repository root.
3. Copy `.env.example` to `.env` and configure Discord credentials.
4. Run `npm run register-commands` once.
5. Start the backend and Discord bot with `start.bat`.
6. In another terminal, run `npm run dashboard:install`, then `npm run dashboard:dev`.
7. Open `http://localhost:5173`.

The dashboard proxies API requests to the backend at `http://localhost:3000`.

## Current features

- Discord slash commands: `/convert`, `/quickconvert`, `/randomskin`, `/steve`, `/alex`, `/skininfo`, `/about`, `/privacy`, `/help`.
- JPG, PNG and WEBP upload validation.
- Local photo color sampling and 64×64 PNG texture synthesis.
- Steve/Alex selection and style presets.
- React dashboard with upload, conversion, style/model controls and download.
- Interactive 3D skin preview using skinview3d.
- 64×64 pixel editor with brush, eraser, undo/redo, grid, PNG import and export.
- HTTP API: `GET /health`, `POST /api/convert`.

## Important limitations

The photo engine is deterministic local color sampling, not facial recognition or generative AI. It cannot reliably identify clothing, hair, or skin regions in arbitrary photographs. This project is still under development: OAuth2, persistent user history, full admin controls, API rate limiting, retention management, and a production deployment configuration are not yet included. Do not expose the API publicly until those protections are added.

## Commands

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dashboard:install
npm run dashboard:build
```

See `docs/` for setup, architecture, format and security notes. Never commit `.env` or bot credentials.
