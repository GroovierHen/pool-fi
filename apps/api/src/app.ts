import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { errorHandler } from './middleware/error-handler.js'
import { routes } from './routes/index.js'
import type { AppEnv } from './types/env.js'

const app = new Hono<AppEnv>()

app.use('*', errorHandler)
app.use('*', cors())

app.get('/', (c) => {
  return c.json({ name: 'api', version: '1.0.0' })
})

app.route('/', routes)

export { app }
