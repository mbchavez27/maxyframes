import { env } from 'cloudflare:workers';
import { createDb, type Database } from './client';

/**
 * The D1 database for the current request, or undefined when the binding is missing (e.g. a build
 * without wrangler bindings). Bindings come from `cloudflare:workers`, which the Cloudflare adapter
 * provides in both `vite dev` and production; `event.platform` is not populated in dev.
 */
export function getDatabase(): Database | undefined {
	return env.DB ? createDb(env.DB) : undefined;
}
