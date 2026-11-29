# maxyframes

Photography portfolio. Photos are uploaded through a private `/admin` CMS and shown in a
public gallery. Instagram sync is planned for after launch (`src/lib/features/instagram/`).
Design system: [`STYLE.md`](./STYLE.md).

**Stack:** SvelteKit 3 (Svelte 5, TypeScript) on Cloudflare Workers · D1 + Drizzle ·
R2 (originals) · Cloudflare Images transformations · Cloudflare Access (`/admin`) ·
Tailwind v4 · Zod · sveltekit-superforms · exifr · Vitest · Playwright.

## Setup

```sh
npm install
cp .dev.vars.example .dev.vars      # Access team domain + audience tag
npm run db:migrate:local            # creates the local D1 under .wrangler/
npm run dev
```

`/admin` (the Studio) has no link on the site: bookmark it. Under `vite dev` it is open with a
fixed `dev@localhost` admin. Everywhere else it requires a Cloudflare Access login, and the app
re-verifies Access's signed token (`src/lib/server/auth/access.ts`), so it fails closed (403).

## Cloudflare resources

1. **D1:** `npx wrangler d1 create maxyframes` → paste the id into `wrangler.jsonc`.
2. **R2:** `npx wrangler r2 bucket create maxyframes-originals`.
3. **Access (Studio login):**
   1. Zero Trust → Settings → Authentication: enable **One-time PIN** (and Google if you want it).
   2. Zero Trust → Access → Applications → **Add → Self-hosted**: name `maxyframes studio`,
      session duration `24 hours`, destinations `<domain>/admin*` and `<domain>/api/admin*`.
   3. Policy: **Allow**, include **Emails** = your email only.
   4. Copy the application's **AUD tag** and your **team domain** (`<team>.cloudflareaccess.com`)
      into Worker variables `CF_ACCESS_AUD` and `CF_ACCESS_TEAM_DOMAIN`
      (and into `.dev.vars` for `npm run preview`).
   5. Optional, to match the site: Zero Trust → Settings → Custom pages → Access login page:
      black background, white text, title `maxyframes`.
   6. Once the custom domain is live, set `workers_dev` and `preview_urls` to `false` in
      `wrangler.jsonc` so the Worker can't be reached without passing through Access.
      (The app still rejects requests without a valid Access token either way.)

   Sign in by opening `https://<domain>/admin`; **Sign out** in the Studio ends the Access session.

4. **Images:** enable Image Transformations on the zone (serves `/cdn-cgi/image/...`).

After editing `wrangler.jsonc`, run `npm run cf-typegen`.

## Scripts

| Script                                   | What it does                                            |
| ---------------------------------------- | ------------------------------------------------------- |
| `dev`                                    | Vite dev server                                         |
| `build` / `preview`                      | Production build / run it in `wrangler dev`             |
| `deploy`                                 | Build and `wrangler deploy`                             |
| `db:generate`                            | Generate a migration from `src/lib/server/db/schema.ts` |
| `db:migrate:local` / `db:migrate:remote` | Apply migrations to local / remote D1                   |
| `check` · `lint` · `format` · `knip`     | Types · Prettier + ESLint · write format · unused code  |
| `test:unit` · `test:e2e` · `e2e:install` | Vitest · Playwright · download Chromium                 |
| `verify`                                 | check + lint + unit tests (run before pushing)          |

Migrations are versioned in `drizzle/` and committed. Never edit an applied migration;
add a new one. Do not use `drizzle-kit push` against remote data.

## Docker

The image runs the built Worker in `wrangler dev`, with D1 and R2 emulated on disk in
`/data`. Production still runs on Cloudflare Workers.

```sh
cp .dev.vars.example .dev.vars   # optional: Cloudflare Access values
docker compose up --build        # http://localhost:8787
```

Published releases push `ghcr.io/mbchavez27/maxyframes`.

## CI/CD

`.github/workflows/ci.yml` runs on every PR and push to `main`:

- **check:** audit, lint, typecheck, unit and e2e tests, build
- **lighthouse:** performance ≥ 0.95 and accessibility ≥ 0.9 on `/` and `/photos`
- **docker:** builds the image on PRs that touch it
- **preview:** uploads a preview version (`pr-<number>` alias) and comments the URL
- **deploy:** on `main`, applies remote D1 migrations, then `wrangler deploy`

Preview and deploy need the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets,
and the D1 id in `wrangler.jsonc` must be real.

## Structure

```
src/
  hooks.server.ts            guards /admin and /api/admin
  routes/                    thin: load → presentational components; form actions use PRG
  lib/
    config/env.ts            Zod-validated server env
    remote.ts                Remote<T> discriminated union
    components/
      ui/                    shadcn-svelte primitives (when added)
      frame/                 Backdrop, Navbar, ContactBand (STYLE.md §3)
      shared/                STYLE.md §4 recipes used by 2+ features
    features/<name>/         index.ts is the only import surface
      domain/                pure types + functions (no server/route imports)
      schemas/               Zod schemas + inferred types
      components/            presentational .svelte
      services/ mocks/
    server/                  server-only: db, repositories, R2 storage, image URLs, auth
  __tests__/unit/            Vitest, mirrors src/
e2e/                         Playwright specs
drizzle/                     SQL migrations
```

Imports use the `#lib/...` alias with explicit file paths (e.g. `#lib/features/photos/index.ts`).
