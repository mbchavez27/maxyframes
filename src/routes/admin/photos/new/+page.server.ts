import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	// TODO: superValidate(zod4(photoFormSchema)) for the empty form
	return {};
};

export const actions: Actions = {
	// TODO: re-check locals.admin, validate with photoFormSchema, put original in R2,
	// insert row, then redirect(303, `/admin/photos`) (Post-Redirect-Get).
	default: () => fail(501, { message: 'Upload is not implemented yet' })
};
