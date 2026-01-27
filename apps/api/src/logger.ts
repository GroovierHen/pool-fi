import pino from 'pino'
import { config } from './config/index.js'

/**
 * Single root logger for the API. Use this for process-level logs (e.g. startup).
 * Request-scoped logging uses c.get('logger') from hono-pino middleware.
 *
 * Environment base fields are included in every log for correlation (commit, region, etc.).
 */
export const logger = pino({
	base: {
		commit_hash: process.env.COMMIT_SHA ?? process.env.GIT_COMMIT,
		environment: config.NODE_ENV,
		node_version: process.version,
		region: process.env.AWS_REGION ?? process.env.REGION,
		service: process.env.SERVICE_NAME ?? 'api',
		version:
			process.env.SERVICE_VERSION ??
			process.env.npm_package_version ??
			undefined,
	},
	formatters: {
		level: (label) => ({ level: label }),
	},
	level: config.LOG_LEVEL,
})
