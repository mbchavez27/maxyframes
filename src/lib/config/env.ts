import { z } from 'zod';

const serverEnvSchema = z.object({
	CF_ACCESS_TEAM_DOMAIN: z.string().min(1, 'CF_ACCESS_TEAM_DOMAIN is required'),
	CF_ACCESS_AUD: z.string().min(1, 'CF_ACCESS_AUD is required')
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Validate the Worker's string vars once per request. Fails fast with the missing keys. */
export function parseServerEnv(env: unknown): ServerEnv {
	const result = serverEnvSchema.safeParse(env);
	if (!result.success) throw new Error(`Invalid server env: ${z.prettifyError(result.error)}`);
	return result.data;
}
