import { defineConfig } from 'drizzle-kit';

// `drizzle-kit generate` only reads the schema. Credentials are needed only for remote
// tooling (`drizzle-kit studio`). Migrations are applied with `wrangler d1 migrations apply`.
const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_DATABASE_ID, CLOUDFLARE_D1_TOKEN } = process.env;

export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	out: './drizzle',
	dialect: 'sqlite',
	driver: 'd1-http',
	dbCredentials: {
		accountId: CLOUDFLARE_ACCOUNT_ID ?? '',
		databaseId: CLOUDFLARE_DATABASE_ID ?? '',
		token: CLOUDFLARE_D1_TOKEN ?? ''
	},
	verbose: true,
	strict: true
});
