/**
 * Account-scoped MetaAPI routes.
 * Maps to MetaTrader REST API under /users/current/accounts/{accountId}/ (docs/metaapi.json).
 */

import { Hono } from 'hono'
import { z } from 'zod'
import { status } from '../errors/index.js'
import * as metaapi from '../services/metaapi.js'
import type { AppEnv } from '../types/env.js'

const accounts = new Hono<AppEnv>()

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

// Terminal state
accounts.get('/:accountId/information', async (c) => {
	const paramResult = accountIdParam.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId', 'INVALID_ACCOUNT_ID')
	const queryResult = queryRefresh.safeParse(c.req.query())
	const { accountId } = paramResult.data
	const refresh = queryResult.success
		? queryResult.data.refreshTerminalState
		: undefined
	const data = await metaapi.getAccountInformation(accountId, {
		refreshTerminalState: refresh,
	})
	c.get('logger').assign({
		metaapi: { accountId, resource: 'account-information' },
	})
	return c.json(data)
})

accounts.get('/:accountId/server-time', async (c) => {
	const paramResult = accountIdParam.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId', 'INVALID_ACCOUNT_ID')
	const { accountId } = paramResult.data
	const data = await metaapi.getServerTime(accountId)
	c.get('logger').assign({ metaapi: { accountId, resource: 'server-time' } })
	return c.json(data)
})

accounts.get('/:accountId/positions', async (c) => {
	const paramResult = accountIdParam.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId', 'INVALID_ACCOUNT_ID')
	const { accountId } = paramResult.data
	const data = await metaapi.getPositions(accountId)
	c.get('logger').assign({
		metaapi: { accountId, count: data.length, resource: 'positions' },
	})
	return c.json(data)
})

accounts.get('/:accountId/positions/:positionId', async (c) => {
	const paramResult = accountAndPositionParams.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId or positionId', 'INVALID_PARAMS')
	const { accountId, positionId } = paramResult.data
	const data = await metaapi.getPosition(accountId, positionId)
	c.get('logger').assign({
		metaapi: { accountId, positionId, resource: 'position' },
	})
	return c.json(data)
})

accounts.get('/:accountId/orders', async (c) => {
	const paramResult = accountIdParam.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId', 'INVALID_ACCOUNT_ID')
	const { accountId } = paramResult.data
	const data = await metaapi.getOrders(accountId)
	c.get('logger').assign({
		metaapi: { accountId, count: data.length, resource: 'orders' },
	})
	return c.json(data)
})

accounts.get('/:accountId/orders/:orderId', async (c) => {
	const paramResult = accountAndOrderParams.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId or orderId', 'INVALID_PARAMS')
	const { accountId, orderId } = paramResult.data
	const data = await metaapi.getOrder(accountId, orderId)
	c.get('logger').assign({ metaapi: { accountId, orderId, resource: 'order' } })
	return c.json(data)
})

// Trading
accounts.post('/:accountId/calculate-margin', async (c) => {
	const paramResult = accountIdParam.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId', 'INVALID_ACCOUNT_ID')
	const { accountId } = paramResult.data
	const body = await c.req.json().catch(() => ({}))
	const data = await metaapi.calculateMargin(accountId, body)
	c.get('logger').assign({
		metaapi: { accountId, resource: 'calculate-margin' },
	})
	return c.json(data)
})

accounts.post('/:accountId/trade', async (c) => {
	const paramResult = accountIdParam.safeParse(c.req.param())
	if (!paramResult.success)
		throw status.badRequest('Invalid accountId', 'INVALID_ACCOUNT_ID')
	const { accountId } = paramResult.data
	const body = await c.req.json().catch(() => ({}))
	const data = await metaapi.trade(accountId, body)
	c.get('logger').assign({ metaapi: { accountId, resource: 'trade' } })
	return c.json(data)
})

export { accounts }
