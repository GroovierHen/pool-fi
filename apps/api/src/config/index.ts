import { createEnv } from '@t3-oss/env-core'
import { z } from 'zod'

export const config = createEnv({
	server: {
		NODE_ENV: z
			.enum(['development', 'production', 'test'])
			.default('development'),
		PORT: z.coerce.number().min(1).max(65535).default(3000),
	},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
})

export type Config = typeof config
