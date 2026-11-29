import { error, type RequestEvent } from '@sveltejs/kit';
import { dev } from '$app/env';
import { env } from 'cloudflare:workers';
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';
import { parseServerEnv } from '#lib/config/env.ts';

export type Admin = { readonly email: string };

const DEV_ADMIN: Admin = { email: 'dev@localhost' };

/** Header Cloudflare Access adds to every request it lets through. */
const ACCESS_HEADER = 'cf-access-jwt-assertion';

/**
 * Verify a Cloudflare Access token: RS256, signed by the team's keys, issued by the team domain,
 * for this application's audience, unexpired, and carrying the signed-in email.
 * Throws on any failure.
 */
export async function verifyAccessToken(
	token: string,
	options: { teamDomain: string; aud: string; keys: JWTVerifyGetKey }
): Promise<Admin> {
	const { payload } = await jwtVerify(token, options.keys, {
		issuer: `https://${options.teamDomain}`,
		audience: options.aud,
		algorithms: ['RS256']
	});
	if (typeof payload.email !== 'string' || payload.email.length === 0) {
		throw new Error('Access token has no email');
	}
	return { email: payload.email };
}

// One key set per team domain per isolate; jose caches the fetched keys and refreshes on rotation.
const keySets = new Map<string, JWTVerifyGetKey>();
function accessKeys(teamDomain: string): JWTVerifyGetKey {
	let keys = keySets.get(teamDomain);
	if (!keys) {
		keys = createRemoteJWKSet(new URL(`https://${teamDomain}/cdn-cgi/access/certs`));
		keySets.set(teamDomain, keys);
	}
	return keys;
}

/**
 * Resolve the admin from the Cloudflare Access token on the request. Cloudflare's login runs before
 * the request reaches us; this re-verifies the token so a request that bypassed Access (e.g. the
 * workers.dev URL) is still refused. Fails closed. `vite dev` skips it with a fixed local admin.
 */
export async function requireAdmin(event: RequestEvent): Promise<Admin> {
	if (dev) return DEV_ADMIN;

	const token = event.request.headers.get(ACCESS_HEADER);
	if (!token) error(403, 'Forbidden');

	let config;
	try {
		config = parseServerEnv(env);
	} catch {
		error(503, 'Admin access is not configured');
	}

	try {
		return await verifyAccessToken(token, {
			teamDomain: config.CF_ACCESS_TEAM_DOMAIN,
			aud: config.CF_ACCESS_AUD,
			keys: accessKeys(config.CF_ACCESS_TEAM_DOMAIN)
		});
	} catch {
		error(403, 'Forbidden');
	}
}
