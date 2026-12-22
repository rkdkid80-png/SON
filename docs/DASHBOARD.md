# Web studio

The React + TypeScript dashboard lives in `dashboard/`. It uses Vite and skinview3d for an interactive Minecraft player viewer. The pixel editor supports painting, erasing, undo/redo, grid display, PNG import and PNG export. When editing, the updated texture is loaded into the 3D viewer.

## Run locally

Start the backend with `npm run dev` in one terminal. In another, run `npm run dashboard:install` once and `npm run dashboard:dev`. Open `http://localhost:5173`. Vite proxies `/api` and `/health` to `http://localhost:3000`.

The dashboard is a local development studio, not a hosted multi-user account dashboard. It does not yet have Discord OAuth2, cloud history or account settings.
