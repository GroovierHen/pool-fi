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
const accountAndTicketParams = z.object({
	accountId: z.string().min(1),
	ticket: z.string().min(1),
})
const accountAndSymbolParams = z.object({
	accountId: z.string().min(1),
	symbol: z.string().min(1),
})
const accountSymbolTimeframeParams = z.object({
	accountId: z.string().min(1),
	symbol: z.string().min(1),
	timeframe: z.string().min(1),
})
const accountHistoryTimeParams = z.object({
	accountId: z.string().min(1),
	endTime: z.string().min(1),
	startTime: z.string().min(1),
})
const queryRefresh = z.object({
	refreshTerminalState: z
		.string()
		.optional()
		.transform((v) => v === 'true' || v === '1'),
})
const queryTimeRange = z.object({
	limit: z.coerce.number().int().min(1).max(1000).optional(),
	offset: z.coerce.number().int().min(0).optional(),
})
const queryKeepSubscription = z.object({
	keepSubscription: z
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
const metaApiStringListResponse: HonoOpenApiResponseObject = {
	mediaType: 'application/json' as const,
	schema: z.array(z.string()).describe('List of symbol names'),
}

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
	// History orders
	.get(
		'/:accountId/history-orders/ticket/:ticket',
		openApi({
			request: { param: accountAndTicketParams },
			responses: { 200: metaApiListResponse('History orders by ticket') },
			summary: 'Get history orders by ticket',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, ticket } = c.req.valid('param')
			const data = await metaapi.getHistoryOrdersByTicket(accountId, ticket)
			c.get('logger').assign({
				metaapi: { accountId, resource: 'history-orders-ticket', ticket },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/history-orders/position/:positionId',
		openApi({
			request: { param: accountAndPositionParams },
			responses: { 200: metaApiListResponse('History orders by position') },
			summary: 'Get history orders by position',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, positionId } = c.req.valid('param')
			const data = await metaapi.getHistoryOrdersByPosition(accountId, positionId)
			c.get('logger').assign({
				metaapi: { accountId, positionId, resource: 'history-orders-position' },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/history-orders/time/:startTime/:endTime',
		openApi({
			request: { param: accountHistoryTimeParams, query: queryTimeRange },
			responses: { 200: metaApiListResponse('History orders by time range') },
			summary: 'Get history orders by time range',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, startTime, endTime } = c.req.valid('param')
			const { limit, offset } = c.req.valid('query')
			const data = await metaapi.getHistoryOrdersByTime(accountId, startTime, endTime, {
				limit,
				offset,
			})
			c.get('logger').assign({
				metaapi: { accountId, resource: 'history-orders-time' },
			})
			return c.json(data)
		}
	)
	// History deals
	.get(
		'/:accountId/history-deals/ticket/:ticket',
		openApi({
			request: { param: accountAndTicketParams },
			responses: { 200: metaApiListResponse('History deals by ticket') },
			summary: 'Get history deals by ticket',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, ticket } = c.req.valid('param')
			const data = await metaapi.getHistoryDealsByTicket(accountId, ticket)
			c.get('logger').assign({
				metaapi: { accountId, resource: 'history-deals-ticket', ticket },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/history-deals/position/:positionId',
		openApi({
			request: { param: accountAndPositionParams },
			responses: { 200: metaApiListResponse('History deals by position') },
			summary: 'Get history deals by position',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, positionId } = c.req.valid('param')
			const data = await metaapi.getHistoryDealsByPosition(accountId, positionId)
			c.get('logger').assign({
				metaapi: { accountId, positionId, resource: 'history-deals-position' },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/history-deals/time/:startTime/:endTime',
		openApi({
			request: { param: accountHistoryTimeParams, query: queryTimeRange },
			responses: { 200: metaApiListResponse('History deals by time range') },
			summary: 'Get history deals by time range',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, startTime, endTime } = c.req.valid('param')
			const { limit, offset } = c.req.valid('query')
			const data = await metaapi.getHistoryDealsByTime(accountId, startTime, endTime, {
				limit,
				offset,
			})
			c.get('logger').assign({
				metaapi: { accountId, resource: 'history-deals-time' },
			})
			return c.json(data)
		}
	)
	// Symbols
	.get(
		'/:accountId/symbols',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiStringListResponse },
			summary: 'List symbols',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId } = c.req.valid('param')
			const data = await metaapi.getSymbols(accountId)
			c.get('logger').assign({
				metaapi: { accountId, count: data.length, resource: 'symbols' },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/symbols/:symbol/specification',
		openApi({
			request: { param: accountAndSymbolParams },
			responses: { 200: metaApiResponse },
			summary: 'Get symbol specification',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, symbol } = c.req.valid('param')
			const data = await metaapi.getSymbolSpecification(accountId, symbol)
			c.get('logger').assign({
				metaapi: { accountId, resource: 'symbol-specification', symbol },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/symbols/:symbol/current-price',
		openApi({
			request: { param: accountAndSymbolParams, query: queryKeepSubscription },
			responses: { 200: metaApiResponse },
			summary: 'Get symbol current price',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, symbol } = c.req.valid('param')
			const { keepSubscription } = c.req.valid('query')
			const data = await metaapi.getSymbolCurrentPrice(accountId, symbol, {
				keepSubscription,
			})
			c.get('logger').assign({
				metaapi: { accountId, resource: 'symbol-current-price', symbol },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/symbols/:symbol/current-candles/:timeframe',
		openApi({
			request: { param: accountSymbolTimeframeParams, query: queryKeepSubscription },
			responses: { 200: metaApiResponse },
			summary: 'Get symbol current candle',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, symbol, timeframe } = c.req.valid('param')
			const { keepSubscription } = c.req.valid('query')
			const data = await metaapi.getSymbolCurrentCandles(accountId, symbol, timeframe, { keepSubscription })
			c.get('logger').assign({
				metaapi: { accountId, resource: 'symbol-current-candles', symbol, timeframe },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/symbols/:symbol/current-tick',
		openApi({
			request: { param: accountAndSymbolParams, query: queryKeepSubscription },
			responses: { 200: metaApiResponse },
			summary: 'Get symbol current tick',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, symbol } = c.req.valid('param')
			const { keepSubscription } = c.req.valid('query')
			const data = await metaapi.getSymbolCurrentTick(accountId, symbol, {
				keepSubscription,
			})
			c.get('logger').assign({
				metaapi: { accountId, resource: 'symbol-current-tick', symbol },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/symbols/:symbol/current-book',
		openApi({
			request: { param: accountAndSymbolParams, query: queryKeepSubscription },
			responses: { 200: metaApiResponse },
			summary: 'Get symbol current order book',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, symbol } = c.req.valid('param')
			const { keepSubscription } = c.req.valid('query')
			const data = await metaapi.getSymbolCurrentBook(accountId, symbol, {
				keepSubscription,
			})
			c.get('logger').assign({
				metaapi: { accountId, resource: 'symbol-current-book', symbol },
			})
			return c.json(data)
		}
	)
	.post(
		'/:accountId/symbols/:symbol/unsubscribe',
		openApi({
			request: { param: accountAndSymbolParams },
			responses: { 204: { description: 'Unsubscribed' } },
			summary: 'Unsubscribe from symbol market data',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId, symbol } = c.req.valid('param')
			await metaapi.unsubscribeSymbol(accountId, symbol)
			c.get('logger').assign({
				metaapi: { accountId, resource: 'symbol-unsubscribe', symbol },
			})
			return c.body(null, 204)
		}
	)
	.get(
		'/:accountId/wait-synchronized',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiResponse },
			summary: 'Wait until history orders/deals are synchronized',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId } = c.req.valid('param')
			const data = await metaapi.waitSynchronized(accountId)
			c.get('logger').assign({
				metaapi: { accountId, resource: 'wait-synchronized' },
			})
			return c.json(data)
		}
	)
	.get(
		'/:accountId/credits',
		openApi({
			request: { param: accountIdParam },
			responses: { 200: metaApiResponse },
			summary: 'Get CPU credits for user and account',
			tags: ['Accounts'],
		}),
		async (c) => {
			const { accountId } = c.req.valid('param')
			const data = await metaapi.getCredits(accountId)
			c.get('logger').assign({
				metaapi: { accountId, resource: 'credits' },
			})
			return c.json(data)
		}
	)

export { accounts }
export type AccountsType = typeof accounts
