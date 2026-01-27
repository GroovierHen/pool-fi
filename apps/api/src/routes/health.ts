import { Hono } from 'hono'
import { z } from 'zod'
import { openApi } from '../middleware/openapi.js'

const health = new Hono()

const healthResponse = z
	.object({ status: z.literal('ok'), timestamp: z.string() })
	.meta({ example: { status: 'ok', timestamp: new Date().toISOString() } })

health.get(
	'/',
	openApi({
		responses: { 200: healthResponse },
		summary: 'Health check',
		tags: ['Health'],
	}),
	(c) =>
		c.json({
			status: 'ok',
			timestamp: new Date().toISOString(),
		})
)

export { health }
