/**
 * Global MetaAPI routes (not scoped to an account).
 * Maps to MetaTrader REST API paths: /hashing-ignored-field-lists, /adm/tasks, /uat/... (docs/metaapi.json).
 */

import { Hono } from 'hono'
import { z } from 'zod'
import { openApi } from '../middleware/openapi.js'
import * as metaapi from '../services/metaapi.js'
import type { AppEnv } from '../types/env.js'

const metaApiResponse = {
	mediaType: 'application/json' as const,
	schema: z.record(z.string(), z.unknown()).describe('MetaAPI response body'),
}
const metaApiListResponse = {
	mediaType: 'application/json' as const,
	schema: z.array(z.record(z.string(), z.unknown())).describe('List response'),
}

const metaapiRoutes = new Hono<AppEnv>()
	.get(
		'/hashing-ignored-field-lists',
		openApi({
			responses: { 200: metaApiResponse },
			summary: 'Get hashing ignored field lists (for SDK)',
			tags: ['MetaAPI'],
		}),
		async (c) => {
			const data = await metaapi.getHashingIgnoredFieldLists()
			c.get('logger').assign({ metaapi: { resource: 'hashing-ignored-field-lists' } })
			return c.json(data)
		}
	)
	.get(
		'/adm/tasks',
		openApi({
			responses: { 200: metaApiListResponse },
			summary: 'List scheduled and recent tasks (admin)',
			tags: ['MetaAPI'],
		}),
		async (c) => {
			const data = await metaapi.getAdmTasks()
			c.get('logger').assign({ metaapi: { resource: 'adm-tasks' } })
			return c.json(data)
		}
	)
	.get(
		'/uat/data-sets',
		openApi({
			responses: { 200: metaApiListResponse },
			summary: 'List UAT data sets',
			tags: ['MetaAPI'],
		}),
		async (c) => {
			const data = await metaapi.getUatDataSets()
			c.get('logger').assign({ metaapi: { resource: 'uat-data-sets' } })
			return c.json(data)
		}
	)
	.post(
		'/uat/data-sets/:id/apply',
		openApi({
			request: {
				param: z.object({ id: z.string().min(1) }),
			},
			responses: { 200: metaApiResponse },
			summary: 'Apply UAT data set by ID',
			tags: ['MetaAPI'],
		}),
		async (c) => {
			const { id } = c.req.valid('param')
			const data = await metaapi.applyUatDataSet(id)
			c.get('logger').assign({ metaapi: { id, resource: 'uat-data-sets-apply' } })
			return c.json(data)
		}
	)

export { metaapiRoutes }
export type MetaapiRoutesType = typeof metaapiRoutes
