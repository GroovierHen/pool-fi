import type { Context, Next } from 'hono'
import { HttpError } from '../errors/index.js'
import { config } from '../config/index.js'

export async function errorHandler(c: Context, next: Next) {
	try {
		await next()
	} catch (err) {
		if (err instanceof HttpError) {
			const body = {
				error: err.message,
				code: err.code ?? 'ERROR',
			}
			return c.json(body, err.status)
		}

		// Log full details; never expose internals to client
		console.error('Unhandled error:', err)
		const message =
			config.NODE_ENV === 'production'
				? 'Internal server error'
				: err instanceof Error
					? err.message
					: 'Unknown error'
		return c.json(
			{
				error: message,
				code: 'INTERNAL_ERROR',
			},
			500
		)
	}
}
