import { error, type RequestEvent } from '@sveltejs/kit';
import { dev } from '$app/env';

const DEV_ADMIN = { email: 'dev@localhost' } as const;

/**
 * Resolve the admin identity from Cloudflare Access.
 *
 * TODO: verify the `Cf-Access-Jwt-Assertion` header against
 * https://<CF_ACCESS_TEAM_DOMAIN>/cdn-cgi/access/certs (RS256, aud = CF_ACCESS_AUD,
 * check exp) using parseServerEnv(event.platform?.env), and return the token's email.
 *
 * Fails closed: outside `vite dev` every request is rejected until verification exists.
 */
export function requireAdmin(event: RequestEvent): { readonly email: string } {
	if (dev) return DEV_ADMIN;
	void event;
	error(403, 'Admin access is not configured yet');
}
