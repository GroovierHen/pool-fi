import type { Env as HonoPinoEnv } from 'hono-pino'

/**
 * Hono app bindings (e.g. env in Cloudflare) and request-scoped variables.
 * Use: new Hono<{ Bindings: Env }>() for typed c.env and c.get('key').
 */
export type Env = Record<string, unknown>

export type Variables = {
	/** Set by request-id middleware; propagated for correlation. */
	requestId?: string
	// e.g. user: User after auth middleware
}

export type AppEnv = {
	Bindings: Env
	Variables: Variables
} & HonoPinoEnv
