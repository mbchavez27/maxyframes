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

`/admin` is open only under `vite dev`. Everywhere else it fails closed (403) until
Access JWT verification is implemented in `src/lib/server/auth/access.ts`.

## Cloudflare resources

1. **D1:** `npx wrangler d1 create maxyframes` → paste the id into `wrangler.jsonc`.
2. **R2:** `npx wrangler r2 bucket create maxyframes-originals`.
3. **Access:** Zero Trust → Access → Applications → self-hosted app on `<domain>/admin*`
   (and `/api/admin*`), policy = your email. Set `CF_ACCESS_TEAM_DOMAIN` and
   `CF_ACCESS_AUD` as Worker variables.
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
