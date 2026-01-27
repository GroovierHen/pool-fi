import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { pinoLogger } from 'hono-pino'
import { logger } from './logger.js'
import { errorHandler } from './middleware/error-handler.js'
import { requestId } from './middleware/request-id.js'
import { routes } from './routes/index.js'
import type { AppEnv } from './types/env.js'

const app = new Hono<AppEnv>()

app.use('*', requestId)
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
app.use('*', errorHandler)
app.use('*', cors())

app.get('/', (c) => {
	return c.json({ name: 'api', version: '1.0.0' })
})

app.route('/', routes)

export { app }
