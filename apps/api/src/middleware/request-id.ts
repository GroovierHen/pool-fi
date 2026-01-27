import type { Context, Next } from 'hono'
import type { AppEnv } from '../types/env.js'

/** Propagate x-request-id from client or generate one for request correlation. */
export async function requestId(c: Context<AppEnv>, next: Next) {
	const id = c.req.header('x-request-id') ?? crypto.randomUUID()
	c.set('requestId', id)
	await next()
}
