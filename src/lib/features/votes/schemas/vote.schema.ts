import { z } from 'zod';

/** The vote form posted from under a photo. Re-validated on the server in the `vote` action. */
export const voteFormSchema = z.object({
	photoId: z.string().trim().min(1),
	// Thumbs up only: the domain also models -1, but the site no longer offers thumbs down.
	vote: z.coerce.number().pipe(z.literal(1))
});
