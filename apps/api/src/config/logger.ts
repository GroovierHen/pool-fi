import pino from 'pino'
import { config } from './index.js'

/**
 * Single root logger for the API. Use this for process-level logs (e.g. startup).
 * Request-scoped logging uses c.get('logger') from hono-pino middleware.
 *
 * Environment base fields are included in every log for correlation (commit, region, etc.).
 */
export const logger = pino({
	base: {
		environment: config.NODE_ENV,
	},
	formatters: {
		level: (label) => ({ level: label }),
	},
	level: config.LOG_LEVEL,
})
