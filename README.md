# Apartment Designer

Personal app for visualizing and designing my apartment. TanStack Start (React), single-password auth, deployed to a Hetzner VPS via GitHub Actions on every push to `main`.

## Local development

```sh
cp .env.example .env   # SESSION_SECRET: openssl rand -base64 48
pnpm hash-password     # paste the output into .env as APP_PASSWORD_HASH
pnpm install
pnpm dev               # http://localhost:3000
```

`pnpm check` (Biome), `pnpm typecheck`, `pnpm build`. `docker compose up --build` serves the production image on http://localhost:3500.

## Auth

One password, stored as an argon2 hash in `APP_PASSWORD_HASH`. A successful login sets an HMAC-signed, HTTP-only cookie (30 days) keyed by `SESSION_SECRET`; rotating the secret signs every device out. Failed logins are rate-limited per IP in memory.

- Pages: everything under `src/routes/_authed/` requires a session (`beforeLoad` redirect to `/login`).
- Data: **every server function that reads or writes private data must use `requireAuth`** from `src/server/auth.ts`. A route guard does not protect server functions.

## Deployment

Hosted on `parthica` (Hetzner) at https://apartment-designer.waffleruntime.com, behind the server-wide Traefik proxy. Same pattern as the other apps:

- DNS record: `infra-parthica/dns.tf` (`waffleruntime_names`).
- Deploy key and `/srv/apartment-designer`: `provisions/group_vars/control.yml`.
- Every push to `main`: CI (gitleaks, lint, build, typecheck) and Deploy (build image to `ghcr.io/nickzou/apartment-designer:<sha>`, `scp` the compose files, `docker compose pull && up -d`, wait until `/api/health` reports the new sha).

Repo secrets: `SSH_HOST`, `SSH_USER` (`deploy`), `SSH_KEY` (`~/.ssh/apartment-designer-deploy`), `SSH_KNOWN_HOSTS`.

On the server, `/srv/apartment-designer/.env` holds `SESSION_SECRET`, `APP_PASSWORD_HASH` and `SITE_HOST`; it is created by hand and never leaves the server. App data lives in the `data` volume mounted at `/data`.

```sh
cd /srv/apartment-designer
docker compose -f compose.yaml -f compose.prod.yaml logs -f app
docker compose -f compose.yaml -f compose.prod.yaml up -d --force-recreate app   # after editing .env
```

To roll back, re-run an older Deploy workflow run from the Actions tab.
