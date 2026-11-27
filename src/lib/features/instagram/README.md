# Instagram sync (post-launch)

The site is the source of truth: photos are uploaded through `/admin` first.
This feature will later sync between the site and Instagram.

## Notes for when it is built

- The `photos` table already reserves `instagram_media_id` (unique) and `instagram_permalink`.
- Likely shape: Instagram Graph API (Business/Creator account), a Worker cron trigger in
  `wrangler.jsonc`, and a long-lived token stored as a Worker secret.
- The admin page lives at `src/routes/admin/instagram/` (currently a placeholder).
- Decide direction first: import IG → site, publish site → IG, or both.
