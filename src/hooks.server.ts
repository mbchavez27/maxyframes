import type { Handle } from '@sveltejs/kit/hooks';
import { requireAdmin } from '#lib/server/auth/access.ts';

const ADMIN_PREFIXES = ['/admin', '/api/admin'] as const;

const isAdminPath = (pathname: string) =>
	ADMIN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

export const handle: Handle = async ({ event, resolve }) => {
	if (isAdminPath(event.url.pathname)) {
		event.locals.admin = await requireAdmin(event);
	}
	return resolve(event);
};
