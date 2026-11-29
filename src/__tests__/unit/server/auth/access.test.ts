import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTVerifyGetKey } from 'jose';

// access.ts imports SvelteKit/Cloudflare virtual modules that don't exist under plain Vitest.
vi.mock('$app/env', () => ({ dev: false }));
vi.mock('cloudflare:workers', () => ({ env: {} }));

const { verifyAccessToken } = await import('#lib/server/auth/access.ts');

const teamDomain = 'maxyframes.cloudflareaccess.com';
const aud = 'test-audience-tag';

type Key = Awaited<ReturnType<typeof generateKeyPair>>['privateKey'];
let signingKey: Key;
let otherKey: Key;
let keys: JWTVerifyGetKey;

beforeAll(async () => {
	const pair = await generateKeyPair('RS256');
	signingKey = pair.privateKey;
	otherKey = (await generateKeyPair('RS256')).privateKey;
	keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), alg: 'RS256' }] });
});

function token(
	claims: Record<string, unknown> = { email: 'admin@example.com' },
	opts: { key?: Key; issuer?: string; audience?: string; expires?: string } = {}
) {
	return new SignJWT(claims)
		.setProtectedHeader({ alg: 'RS256' })
		.setIssuer(opts.issuer ?? `https://${teamDomain}`)
		.setAudience(opts.audience ?? aud)
		.setIssuedAt()
		.setExpirationTime(opts.expires ?? '1h')
		.sign(opts.key ?? signingKey);
}

const verify = async (jwt: Promise<string>) =>
	verifyAccessToken(await jwt, { teamDomain, aud, keys });

describe('verifyAccessToken', () => {
	it('accepts a valid token and returns its email', async () => {
		await expect(verify(token())).resolves.toEqual({ email: 'admin@example.com' });
	});

	it('rejects a token for another application', async () => {
		await expect(verify(token(undefined, { audience: 'other-app' }))).rejects.toThrow();
	});

	it('rejects a token from another issuer', async () => {
		await expect(verify(token(undefined, { issuer: 'https://evil.example' }))).rejects.toThrow();
	});

	it('rejects an expired token', async () => {
		await expect(verify(token(undefined, { expires: '-1m' }))).rejects.toThrow();
	});

	it('rejects a token signed with a different key', async () => {
		await expect(verify(token(undefined, { key: otherKey }))).rejects.toThrow();
	});

	it('rejects a token without an email', async () => {
		await expect(verify(token({ sub: 'service-token' }))).rejects.toThrow('no email');
	});
});
