# SKINOVA

**YOUR PHOTO. YOUR MINECRAFT SKIN.**

SKINOVA is a Discord.js + TypeScript service and React web studio for creating 64×64 Minecraft skin textures, previewing them in 3D, and editing pixels.

## Quick start — Windows

1. Install Node.js 20.11 or newer.
2. Download the repository ZIP and extract it.
3. Run `start-all.bat`.
4. On first launch, the script installs dependencies and creates `.env` from `.env.example`.
5. Open `http://localhost:5173` when the dashboard appears.

The backend API runs at `http://localhost:3000`; check `/health` for status. Configure Discord credentials in `.env` if you want the bot online. The web studio can run without Discord credentials.

## Discord bot setup

1. Create a Discord application and bot in the Discord Developer Portal.
2. Copy the bot token and application/client ID into `.env`.
3. Optionally set `DISCORD_GUILD_ID` for faster guild command registration during development. `OWNER_DISCORD_ID` is prefilled in `.env.example` for the project owner, but owner verification is not yet wired into a web admin panel.
4. Invite the bot with the `bot` and `applications.commands` scopes.
5. Run `npm run register-commands` once.
6. Restart with `npm run dev` or `start-all.bat`.

Commands: `/convert`, `/quickconvert`, `/randomskin`, `/legend`, `/steve`, `/alex`, `/skininfo`, `/about`, `/privacy`, `/help`.

## Features in this repository

- Photo upload validation for JPG, PNG and WEBP.
- Photo-derived pixel texture sampling and synthesis into a 64×64 PNG skin texture.
- Ten visual style presets, Steve/Alex model selection, and 20 fully original SKINOVA palette themes.
- `/legend` for the original SKINOVA collection and `/randomskin` for a chosen or random original theme.
- React + Vite dashboard.
- Interactive 3D preview with camera angle controls.
- Pixel editor with brush, eraser, color picker, undo/redo, grid, PNG import and export.
- Discord slash commands for photo conversion, random skins, and PNG inspection.
- API upload limits, bounded in-memory IP rate limiting and Helmet headers.
- GitHub Actions CI and Windows ZIP artifact workflow.

## Important limitations — read before using

The current photo converter is a deterministic local image-processing algorithm. It samples portrait and clothing regions to create photo-derived skin colours and pixel texture, but it is **not generative AI**, face recognition, or semantic clothing/hair detection. All named themes are original SKINOVA designs and are not based on individual creators. Results will vary with the source photo and do not guarantee a faithful likeness.

This is a functional development foundation, not a production-ready hosted service. Discord OAuth2, user accounts, a database, cloud conversion history, a web admin dashboard, automatic retention controls, and a shared production rate-limit store are not implemented. `OWNER_DISCORD_ID` is a configuration value for planned owner-only features; setting it alone does not authenticate a Discord identity. Do not expose the API publicly without adding and reviewing those protections.

Source photos are processed in memory and are not intentionally saved. Avoid uploading sensitive photographs. Never commit `.env` or bot credentials.

## Development and verification

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dashboard:install
npm run dashboard:build
```

See `docs/` for architecture, installation, security, skin format and Discord setup.
