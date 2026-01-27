import 'dotenv/config'

import { serve } from '@hono/node-server'
import { config } from './config/index.js'
import { app } from './app.js'
import { logger } from './logger.js'

serve(
	{
		fetch: app.fetch,
		port: config.PORT,
	},
	(info) => {
		logger.info({
			event: 'server_started',
			port: info.port,
			url: `http://localhost:${info.port}`,
		})
	}
)
