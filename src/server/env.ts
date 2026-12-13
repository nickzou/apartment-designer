import "@tanstack/react-start/server-only";
import { z } from "zod";

const schema = z.object({
	SESSION_SECRET: z
		.string()
		.min(32, "SESSION_SECRET must be at least 32 characters"),
	// argon2 hash from `pnpm hash-password`.
	APP_PASSWORD_HASH: z
		.string()
		.startsWith("$argon2", "APP_PASSWORD_HASH must be an argon2 hash"),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

// Parsed lazily so a missing variable fails the first request with a clear
// message instead of crashing the build.
export function env(): Env {
	cached ??= schema.parse(process.env);
	return cached;
}
