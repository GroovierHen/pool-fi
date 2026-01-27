import { zValidator } from '@hono/zod-validator'
import { createOpenApiMiddleware } from 'hono-zod-openapi'
import { status } from '../errors/index.js'

/**
 * openApi middleware with unified validation errors (HttpError).
 * Use in routes for request validation + OpenAPI doc generation.
 * Schema is asserted: hono-zod-openapi uses zod's ZodType while @hono/zod-validator
 * expects its ZodSchema union (v3/v4 internals); they are compatible at runtime.
 */
export const openApi = createOpenApiMiddleware((target, schema) =>
	zValidator(target, schema as unknown as Parameters<typeof zValidator>[1], (result) => {
		if (!result.success) throw status.badRequest('Invalid request', 'VALIDATION_ERROR')
	})
)
