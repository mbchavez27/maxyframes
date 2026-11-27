import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

// hooks.server.ts already guards /admin; this re-checks so no admin page can render without it.
export const load: LayoutServerLoad = ({ locals }) => {
	if (!locals.admin) error(403, 'Forbidden');
	return { adminEmail: locals.admin.email };
};
