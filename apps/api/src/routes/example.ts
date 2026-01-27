import { Hono } from 'hono'
import { z } from 'zod'
import { status } from '../errors/index.js'
import { getExampleByIdOrThrow } from '../services/example.js'
import type { AppEnv } from '../types/env.js'

const example = new Hono<AppEnv>()

const idParamSchema = z.object({ id: z.string().min(1) })

example.get('/:id', async (c) => {
	const paramResult = idParamSchema.safeParse(c.req.param())
	if (!paramResult.success) {
		throw status.badRequest('Invalid id', 'INVALID_ID')
	}
	const { id } = paramResult.data
	const item = getExampleByIdOrThrow(id)
	// Enrich the single request log with business context (wide event)
	c.get('logger').assign({ example: { found: !!item, id } })
	return c.json(item)
})

export { example }
