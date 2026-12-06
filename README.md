# Take Us For Granite

Website and backend for Take Us For Granite — stone slab fabrication & installation, Southern California.

## What's here

| Part | Files | What it does |
| --- | --- | --- |
| Site | `index.html`, `styles.css`, `app.js`, `kitchen3d.js`, `assets/` | The public website: stone library, project gallery, 3D kitchen visualizer, estimator, reviews, quote form |
| Backend | `server/server.js` | Stores quote requests and reviews in SQLite, serves the site, and powers the dashboard. No dependencies; needs Node 22.5+ |
| Dashboard | `admin/` | Password-protected owner page at `/admin`: see and track quote requests, export CSV, add or hide reviews |

## Run it locally

```bash
cp .env.example .env        # then set ADMIN_PASSWORD in .env
node --env-file=.env server/server.js
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for the dashboard.

## Put the backend online

GitHub Pages can only host the static site, so the form there falls back to "send by email or text".
To store requests and use the dashboard, run the server on any Node or Docker host:

- **Render**: New → Blueprint → pick this repo (`render.yaml` is included). Set `ADMIN_PASSWORD` when asked.
- **Anything with Docker**: `docker build -t tufg . && docker run -p 3000:3000 -v tufg-data:/data -e ADMIN_PASSWORD=... tufg`

The database is one file in `DATA_DIR`; keep that on a persistent disk.

Then either point your domain at that server (it serves the whole site), or keep GitHub Pages for the site and:

1. set `window.TUFG_API` in `config.js` to the server's URL, and
2. set `ALLOWED_ORIGIN` on the server to the Pages origin (for example `https://lukeb2222.github.io`).

### Email alerts (optional)

Set `RESEND_API_KEY`, `FROM_EMAIL` and `NOTIFY_EMAIL` on the server to get an email for each new quote request.

## Editing content

- Contact details, service areas, photos and the built-in reviews: top of `app.js`.
- Reviews when the backend is running: the Reviews tab in the dashboard.
- Estimator price ranges (`MATS` in `app.js`) are illustrative placeholders — set your own.
