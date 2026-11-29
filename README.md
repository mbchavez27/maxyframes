# maxyframes

A minimal, black-and-white photography site. Photos are organised into albums, uploaded through a
private Content Management System at `/admin`, and served from Cloudflare.

## What it does

**For visitors**

- **Home:** an edge-to-edge wall of every photo. Click one to open its album.
- **Album pages:** one photo per row with its title and camera details (camera, lens, focal
  length, aperture, shutter, ISO, date).
- **Likes:** an aperture button under each photo. One like per browser, no account needed.
- **Small touches:** a soft blur under the navbar and footer, photos that "develop" in on the
  first visit, and a shutter flash when you like a photo.

**For you, in `/admin`**

- See every album at a glance.
- Create an album, then drag in as many photos as you want.
- Each photo's camera details are read from the file automatically and resized in your browser
  before upload, so uploads stay fast and the site stays light.
- Rename photos, fix or fill in their camera details, and delete them.

`/admin` isn't linked anywhere: bookmark it. It's protected by Cloudflare Access (email login).

## Stack

SvelteKit 3 · Svelte 5 · TypeScript · Tailwind v4 · Cloudflare Workers · D1 (SQLite, via
Drizzle) · R2 (photo files) · Cloudflare Access (admin login) · Zod · exifr · Vitest · Playwright.

Design notes live in [`STYLE.md`](./STYLE.md).

## Run it locally

```sh
npm install
npm run db:migrate:local   # creates the local database in .wrangler/
npm run dev                # http://localhost:5173
```

Locally you're signed in to `/admin` automatically as `dev@localhost`, and the database and photo
storage live on your disk. With an empty database the site shows sample photos so it's never blank.

## Put it online (Cloudflare)

Everything fits in Cloudflare's free tiers for a personal site. Do this once:

1. **Database:** `npx wrangler d1 create maxyframes`, then paste the id into `wrangler.jsonc`.
2. **Photo storage:** `npx wrangler r2 bucket create maxyframes-originals`.
3. **Tables:** `npm run db:migrate:remote`.
4. **Admin login (Cloudflare Zero Trust):**
   - Settings → Authentication: turn on **One-time PIN**.
   - Access → Applications → **Add → Self-hosted**, covering `<your-domain>/admin*` and
     `<your-domain>/api/admin*`, with a policy that allows **only your email**.
   - Copy the app's **AUD tag** and your **team domain** (`<team>.cloudflareaccess.com`) into the
     Worker variables `CF_ACCESS_AUD` and `CF_ACCESS_TEAM_DOMAIN`.
   - Optional: Settings → Custom pages, to make the login page black and white.
5. **Deploy:** `npm run deploy`.

Once your own domain works, set `workers_dev` and `preview_urls` to `false` in `wrangler.jsonc`
so `/admin` can only be reached through the login. The app checks the login token itself as well,
so a request that skips Cloudflare is refused either way.

## Scripts

| Command                     | What it does                                    |
| --------------------------- | ----------------------------------------------- |
| `npm run dev`               | Start the site locally                          |
| `npm run build`             | Production build                                |
| `npm run preview`           | Run the production build locally                |
| `npm run deploy`            | Build and deploy to Cloudflare                  |
| `npm run db:generate`       | Make a migration after changing the schema      |
| `npm run db:migrate:local`  | Apply migrations to the local database          |
| `npm run db:migrate:remote` | Apply migrations to the live database           |
| `npm run verify`            | Type check, lint and unit tests (before a push) |
| `npm run test:e2e`          | Browser tests (Playwright)                      |

Migrations in `drizzle/` are committed. Never edit one that's already applied; add a new one.

## Run it with Docker

The image runs the production build with the database and photos stored in a `/data` volume.
Handy for a home server.

```sh
docker compose up --build   # http://localhost:8787
```

## CI/CD

Every push and pull request runs lint, type checks, unit and browser tests, a build, and a
Lighthouse check. Pull requests get a preview URL. Pushing to `main` applies database migrations
and deploys. This needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets.

## Project layout

```
src/
  routes/              pages and endpoints
    +page.svelte         home wall
    albums/[slug]/       album page + likes
    admin/               Content Management System (albums, upload, photo details)
    api/admin/           photo upload endpoint
    images/              serves resized photos from R2
  lib/
    features/          photos, albums, upload, votes: each has domain/, schemas/, components/
    server/            database, repositories, R2 storage, admin login check
    components/        navbar, footer and shared pieces
  __tests__/unit/      unit tests
e2e/                   browser tests
drizzle/               database migrations
```
