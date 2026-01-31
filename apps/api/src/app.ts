import { Scalar } from '@scalar/hono-api-reference'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { requestId } from 'hono/request-id'
import { pinoLogger } from 'hono-pino'
import { createOpenApiDocument } from 'hono-zod-openapi'
import { z } from 'zod'
import { logger } from './config/logger.js'
import { handleError } from './middleware/error-handler.js'
import { openApi } from './middleware/openapi.js'
import { routes } from './routes/index.js'
import type { AppEnv } from './types/env.js'

const app = new Hono<AppEnv>()

app.use('*', requestId())
app.use(
	'*',
	pinoLogger({
		http: {
			onResBindings: (c) => ({
				outcome: (c.res?.status ?? 500) < 400 ? 'success' : 'error',
			}),
			referRequestIdKey: 'requestId',
		},
		pino: logger,
	})
)
app.use('*', cors())
app.onError(handleError)

app.get(
	'/',
	openApi({
		responses: {
			200: z.object({ name: z.string(), version: z.string() }).meta({
				example: { name: 'api', version: '1.0.0' },
			}),
		},
		summary: 'API info',
		tags: ['API'],
	}),
	(c) => c.json({ name: 'api', version: '1.0.0' })
)

app.route('/', routes)

createOpenApiDocument(app, {
	info: { title: 'Pool API', version: '1.0.0' },
})

app.get('/scalar', Scalar({ pageTitle: 'Pool API Reference', url: '/doc' }))

export { app }
export type AppType = typeof app
