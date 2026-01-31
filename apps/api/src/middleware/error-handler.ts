import type { Context } from 'hono'
import { config } from '../config/env.js'
import { HttpError } from '../errors/index.js'
import type { AppEnv } from '../types/env.js'

/**
 * Hono catches thrown errors before they reach middleware (next() never throws).
 * Use app.onError(handleError) so our HttpError and logging run for handler errors.
 */
export function handleError(err: unknown, c: Context<AppEnv>): Response {
	const log = c.get('logger')

	if (err instanceof HttpError) {
		log.assign({
			error: {
				code: err.code ?? 'ERROR',
				message: err.message,
				type: err.name,
			},
			status_code: err.statusCode,
		})
		const level = err.statusCode >= 500 ? 'error' : 'info'
		log.setResLevel(level)
		const body = {
			code: err.code ?? 'ERROR',
			error: err.message,
		}
		return c.json(body, err.statusCode as 400 | 401 | 403 | 404 | 409 | 422 | 500)
	}

	// Unhandled: log structured error; never expose internals to client
	log.assign({
		error: {
			message: err instanceof Error ? err.message : String(err),
			type: err instanceof Error ? err.name : 'UnknownError',
		},
		status_code: 500,
	})
	log.setResLevel('error')

	const message =
		config.NODE_ENV === 'production' ? 'Internal server error' : err instanceof Error ? err.message : 'Unknown error'
	return c.json(
		{
			code: 'INTERNAL_ERROR',
			error: message,
		},
		500
	)
}
