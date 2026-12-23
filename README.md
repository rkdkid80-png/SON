# SKINOVA

**YOUR PHOTO. YOUR MINECRAFT SKIN.**

SKINOVA is a Discord.js + TypeScript service and responsive React web studio for creating 64×64 Minecraft skin textures, previewing them in 3D, and editing pixels.

## Quick start — Windows

1. Install Node.js 20.11 or newer.
2. Download the repository ZIP and extract it.
3. Run start-all.bat.
4. On first launch, the script installs dependencies and creates .env from .env.example.
5. Open http://localhost:5173 when the dashboard appears.

The backend API runs at http://localhost:3000; check /health for status. Configure Discord credentials in .env if you want the bot online. The web studio can run without Discord credentials.

## Discord bot setup

1. Create a Discord application and bot in the Discord Developer Portal.
2. Copy the bot token and application/client ID into .env.
3. Set OWNER_DISCORD_ID to the numeric Discord user ID allowed to use /admin.
4. Optionally set DISCORD_GUILD_ID for faster guild command registration during development.
5. Invite the bot with the bot and applications.commands scopes.
6. Run npm run register-commands once, then restart the bot.\n7. The host startup command can be `npm start` (it builds the TypeScript app before launching).

Commands: /convert, /quickconvert, /randomskin, /legend, /steve, /alex, /skininfo, /about, /privacy, /help, /admin.

## Features

- Mobile-first photo upload workspace for phones, tablets and desktop browsers, including drag-and-drop, tap-to-browse, touch-friendly controls and a responsive layout.\n- Original SKINOVA logo and studio banner, with Made by Sinan branding throughout the dashboard and bot responses.
- JPG, PNG and WEBP upload validation with configurable size limits.
- Photo-derived colour sampling and synthesis into a 64×64 PNG skin texture.
- Ten visual style presets and Steve/Alex arm models.
- Twenty original SKINOVA theme palettes and /legend original archetypes; no creator-branded skin themes.
- Interactive 3D preview with camera angle controls.
- Pixel editor with brush, eraser, color picker, undo/redo, grid, PNG import and export.
- Discord slash commands for photo conversion, random skins, and PNG inspection.
- Private owner-only /admin console with live status, interactive refresh, and harmless cosmetic fun buttons; owner identity is checked on every button interaction.
- API upload limits, bounded in-memory IP rate limiting and Helmet headers.

## Photo conversion limitations

The photo converter uses deterministic local image processing, portrait-focused cropping and softened pixel sampling. It does not use generative AI, face recognition, or semantic hair/clothing segmentation. Minecraft skins have a fixed 64×64 texture layout, so a normal photograph must be simplified; exact likeness or 100% accuracy cannot be guaranteed. Clear, front-facing photos with good lighting generally produce more consistent colour results.

## Security and privacy

The current project is a development foundation, not a production-ready hosted service. Discord OAuth2, user accounts, a database, cloud conversion history, authenticated web admin tools, automatic retention controls, and a shared production rate-limit store are not implemented. The /admin command checks the interaction's verified Discord user ID against OWNER_DISCORD_ID; it does not create a web admin login.

Source photos are processed in memory and are not intentionally saved. Avoid uploading sensitive photographs. Never commit .env or bot credentials. A Discord username is not an authentication method; use the numeric user ID.

## Development and verification

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dashboard:install
npm run dashboard:build
```

See docs/ for architecture, installation, security, skin format and Discord setup.
