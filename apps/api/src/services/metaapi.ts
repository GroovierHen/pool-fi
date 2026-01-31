/**
 * MetaAPI service: calls MetaTrader REST API (docs/metaapi.json).
 * Uses lib/metaapi client and paths; framework-agnostic.
 * Validates all responses with Zod before returning.
 */

import { config } from '../config/index.js'
import { status } from '../errors/index.js'
import { createMetaApiClient } from '../lib/metaapi/client.js'
import * as paths from '../lib/metaapi/paths.js'
import {
	marginSchema,
	metatraderAccountInformationSchema,
	metatraderOrderSchema,
	metatraderPositionSchema,
	parseMetaApiResponse,
	serverTimeSchema,
	type Margin,
	type MetatraderAccountInformation,
	type MetatraderOrder,
	type MetatraderPosition,
	type ServerTime,
} from '../lib/metaapi/schemas.js'

const invalidResponse = (message: string): never => {
	throw status.internal(message, 'METAAPI_INVALID_RESPONSE')
}

function getClient() {
	const baseUrl = config.METAAPI_BASE_URL
	const authToken = config.METAAPI_AUTH_TOKEN
	if (!baseUrl || !authToken) {
		throw status.internal(
			'MetaAPI is not configured (METAAPI_BASE_URL and METAAPI_AUTH_TOKEN required)',
			'METAAPI_NOT_CONFIGURED'
		)
	}
	return createMetaApiClient({ authToken, baseUrl })
}

// Terminal state
export async function getAccountInformation(
	accountId: string,
	opts?: { refreshTerminalState?: boolean }
): Promise<MetatraderAccountInformation> {
	const client = getClient()
	const raw = await client.get<unknown>(paths.accountInformation(accountId), {
		refreshTerminalState: opts?.refreshTerminalState,
	})
	return parseMetaApiResponse(raw, metatraderAccountInformationSchema, invalidResponse)
}

export async function getServerTime(accountId: string): Promise<ServerTime> {
	const raw = await getClient().get<unknown>(paths.serverTime(accountId))
	return parseMetaApiResponse(raw, serverTimeSchema, invalidResponse)
}

export async function getPositions(accountId: string): Promise<MetatraderPosition[]> {
	const raw = await getClient().get<unknown>(paths.positions(accountId))
	return parseMetaApiResponse(raw, metatraderPositionSchema.array(), invalidResponse)
}

export async function getPosition(accountId: string, positionId: string): Promise<MetatraderPosition> {
	const raw = await getClient().get<unknown>(paths.positionById(accountId, positionId))
	return parseMetaApiResponse(raw, metatraderPositionSchema, invalidResponse)
}

export async function getOrders(accountId: string): Promise<MetatraderOrder[]> {
	const raw = await getClient().get<unknown>(paths.orders(accountId))
	return parseMetaApiResponse(raw, metatraderOrderSchema.array(), invalidResponse)
}

export async function getOrder(accountId: string, orderId: string): Promise<MetatraderOrder> {
	const raw = await getClient().get<unknown>(paths.orderById(accountId, orderId))
	return parseMetaApiResponse(raw, metatraderOrderSchema, invalidResponse)
}

// Trading
export async function calculateMargin(accountId: string, order: unknown): Promise<Margin> {
	const raw = await getClient().post<unknown>(paths.calculateMargin(accountId), order)
	return parseMetaApiResponse(raw, marginSchema, invalidResponse)
}

export async function trade(accountId: string, tradeRequest: unknown): Promise<unknown> {
	return getClient().post(paths.trade(accountId), tradeRequest)
}
