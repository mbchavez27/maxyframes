import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// The album list lives on the CMS home.
export const load: PageServerLoad = () => redirect(307, '/admin');
