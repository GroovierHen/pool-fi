import 'dotenv/config'

import { serve } from '@hono/node-server'
import { config } from './config/index.js'
import { app } from './app.js'

serve(
	{
		fetch: app.fetch,
		port: config.PORT,
	},
	(info) => {
		console.log(`Server is running on http://localhost:${info.port}`)
	}
)
