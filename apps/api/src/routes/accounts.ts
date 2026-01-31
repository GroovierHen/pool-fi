/**
 * Account-scoped MetaAPI routes.
 * Maps to MetaTrader REST API under /users/current/accounts/{accountId}/ (docs/metaapi.json).
 */

import { Hono } from 'hono'
import type { HonoOpenApiResponseObject } from 'hono-zod-openapi'
import { z } from 'zod'
import { openApi } from '../middleware/openapi.js'
import * as metaapi from '../services/metaapi.js'
import type { AppEnv } from '../types/env.js'

const accountIdParam = z.object({ accountId: z.string().min(1) })
const accountAndPositionParams = z.object({
	accountId: z.string().min(1),
	positionId: z.string().min(1),
})
const accountAndOrderParams = z.object({
	accountId: z.string().min(1),
	orderId: z.string().min(1),
})
const queryRefresh = z.object({
	refreshTerminalState: z
		.string()
		.optional()
		.transform((v) => v === 'true' || v === '1'),
})

/** MetaAPI responses are dynamic; document as generic JSON with explicit mediaType for OpenAPI. */
const metaApiResponse: HonoOpenApiResponseObject = {
	mediaType: 'application/json' as const,
	schema: z.record(z.string(), z.unknown()).describe('MetaAPI response body'),
}
const metaApiListResponse = (description: string): HonoOpenApiResponseObject => ({
	mediaType: 'application/json' as const,
	schema: z.array(z.record(z.string(), z.unknown())).describe(description),
})

const accounts = new Hono<AppEnv>()
	// Terminal state
	.get(
		'/:accountId/information',
		openApi({
			request: { param: accountIdParam, query: queryRefresh },
			responses: { 200: metaApiResponse },
			summary: 'Get account information',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId } = c.req.valid('param')
		const { refreshTerminalState } = c.req.valid('query')
		const data = await metaapi.getAccountInformation(accountId, {
			refreshTerminalState,
		})
		c.get('logger').assign({
			metaapi: { accountId, resource: 'account-information' },
		})
		return c.json(data)
	}
	)
	.get(
		'/:accountId/server-time',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiResponse },
			summary: 'Get server time',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId } = c.req.valid('param')
		const data = await metaapi.getServerTime(accountId)
		c.get('logger').assign({ metaapi: { accountId, resource: 'server-time' } })
		return c.json(data)
	}
	)
	.get(
		'/:accountId/positions',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiListResponse('List of positions') },
			summary: 'List positions',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId } = c.req.valid('param')
		const data = await metaapi.getPositions(accountId)
		c.get('logger').assign({
			metaapi: { accountId, count: data.length, resource: 'positions' },
		})
		return c.json(data)
	}
	)
	.get(
		'/:accountId/positions/:positionId',
		openApi({
			request: { param: accountAndPositionParams },
			responses: { 200: metaApiResponse },
			summary: 'Get position by ID',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId, positionId } = c.req.valid('param')
		const data = await metaapi.getPosition(accountId, positionId)
		c.get('logger').assign({
			metaapi: { accountId, positionId, resource: 'position' },
		})
		return c.json(data)
	}
	)
	.get(
		'/:accountId/orders',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiListResponse('List of orders') },
			summary: 'List orders',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId } = c.req.valid('param')
		const data = await metaapi.getOrders(accountId)
		c.get('logger').assign({
			metaapi: { accountId, count: data.length, resource: 'orders' },
		})
		return c.json(data)
	}
	)
	.get(
		'/:accountId/orders/:orderId',
		openApi({
			request: { param: accountAndOrderParams },
			responses: { 200: metaApiResponse },
			summary: 'Get order by ID',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId, orderId } = c.req.valid('param')
		const data = await metaapi.getOrder(accountId, orderId)
		c.get('logger').assign({ metaapi: { accountId, orderId, resource: 'order' } })
		return c.json(data)
	}
	)
	// Trading
	.post(
		'/:accountId/calculate-margin',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiResponse },
			summary: 'Calculate margin',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId } = c.req.valid('param')
		const body = await c.req.json().catch(() => ({}))
		const data = await metaapi.calculateMargin(accountId, body)
		c.get('logger').assign({
			metaapi: { accountId, resource: 'calculate-margin' },
		})
		return c.json(data)
	}
	)
	.post(
		'/:accountId/trade',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiResponse },
			summary: 'Execute trade',
			tags: ['Accounts'],
		}),
		async (c) => {
		const { accountId } = c.req.valid('param')
		const body = await c.req.json().catch(() => ({}))
		const data = await metaapi.trade(accountId, body)
		c.get('logger').assign({ metaapi: { accountId, resource: 'trade' } })
		return c.json(data)
	}
	)

export { accounts }
export type AccountsType = typeof accounts
