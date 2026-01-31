/**
 * MetaAPI service: calls MetaTrader REST API (docs/metaapi.json).
 * Uses lib/metaapi client and paths; framework-agnostic.
 * Validates all responses with Zod before returning.
 */

import { z } from 'zod'
import { config } from '../config/env.js'
import { status } from '../errors/index.js'
import { createMetaApiClient } from '../lib/metaapi/client.js'
import * as paths from '../lib/metaapi/paths.js'
import {
	type Margin,
	type MetatraderAccountInformation,
	type MetatraderOrder,
	type MetatraderPosition,
	marginSchema,
	metatraderAccountInformationSchema,
	metatraderOrderSchema,
	metatraderPositionSchema,
	parseMetaApiResponse,
	type ServerTime,
	serverTimeSchema,
} from '../lib/metaapi/schemas.js'

/** Passthrough for responses without a strict schema; still validates JSON. */
const unknownSchema = z.unknown()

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
	const raw = await client.get(paths.accountInformation(accountId), {
		refreshTerminalState: opts?.refreshTerminalState,
	})
	return parseMetaApiResponse(raw, metatraderAccountInformationSchema, invalidResponse)
}

export async function getServerTime(accountId: string): Promise<ServerTime> {
	const raw = await getClient().get(paths.serverTime(accountId))
	return parseMetaApiResponse(raw, serverTimeSchema, invalidResponse)
}

export async function getPositions(accountId: string): Promise<MetatraderPosition[]> {
	const raw = await getClient().get(paths.positions(accountId))
	return parseMetaApiResponse(raw, metatraderPositionSchema.array(), invalidResponse)
}

export async function getPosition(accountId: string, positionId: string): Promise<MetatraderPosition> {
	const raw = await getClient().get(paths.positionById(accountId, positionId))
	return parseMetaApiResponse(raw, metatraderPositionSchema, invalidResponse)
}

export async function getOrders(accountId: string): Promise<MetatraderOrder[]> {
	const raw = await getClient().get(paths.orders(accountId))
	return parseMetaApiResponse(raw, metatraderOrderSchema.array(), invalidResponse)
}

export async function getOrder(accountId: string, orderId: string): Promise<MetatraderOrder> {
	const raw = await getClient().get(paths.orderById(accountId, orderId))
	return parseMetaApiResponse(raw, metatraderOrderSchema, invalidResponse)
}

// Trading
export async function calculateMargin(accountId: string, order: unknown): Promise<Margin> {
	const raw = await getClient().post(paths.calculateMargin(accountId), order)
	return parseMetaApiResponse(raw, marginSchema, invalidResponse)
}

export async function trade(accountId: string, tradeRequest: unknown): Promise<unknown> {
	return getClient().post(paths.trade(accountId), tradeRequest)
}

// History orders
export async function getHistoryOrdersByTicket(accountId: string, ticket: string): Promise<MetatraderOrder[]> {
	const raw = await getClient().get(paths.historyOrdersByTicket(accountId, ticket))
	return parseMetaApiResponse(raw, metatraderOrderSchema.array(), invalidResponse)
}

export async function getHistoryOrdersByPosition(
	accountId: string,
	positionId: string
): Promise<MetatraderOrder[]> {
	const raw = await getClient().get(paths.historyOrdersByPosition(accountId, positionId))
	return parseMetaApiResponse(raw, metatraderOrderSchema.array(), invalidResponse)
}

export async function getHistoryOrdersByTime(
	accountId: string,
	startTime: string,
	endTime: string,
	opts?: { limit?: number; offset?: number }
): Promise<MetatraderOrder[]> {
	const raw = await getClient().get(paths.historyOrdersByTime(accountId, startTime, endTime), {
		limit: opts?.limit,
		offset: opts?.offset,
	})
	return parseMetaApiResponse(raw, metatraderOrderSchema.array(), invalidResponse)
}

// History deals (dynamic shape; validate as array of records)
const dealArraySchema = z.array(z.record(z.string(), z.unknown()))
export async function getHistoryDealsByTicket(
	accountId: string,
	ticket: string
): Promise<Record<string, unknown>[]> {
	const raw = await getClient().get(paths.historyDealsByTicket(accountId, ticket))
	return parseMetaApiResponse(raw, dealArraySchema, invalidResponse)
}

export async function getHistoryDealsByPosition(
	accountId: string,
	positionId: string
): Promise<Record<string, unknown>[]> {
	const raw = await getClient().get(paths.historyDealsByPosition(accountId, positionId))
	return parseMetaApiResponse(raw, dealArraySchema, invalidResponse)
}

export async function getHistoryDealsByTime(
	accountId: string,
	startTime: string,
	endTime: string,
	opts?: { limit?: number; offset?: number }
): Promise<Record<string, unknown>[]> {
	const raw = await getClient().get(paths.historyDealsByTime(accountId, startTime, endTime), {
		limit: opts?.limit,
		offset: opts?.offset,
	})
	return parseMetaApiResponse(raw, dealArraySchema, invalidResponse)
}

// Symbols
const symbolListSchema = z.array(z.string())
export async function getSymbols(accountId: string): Promise<string[]> {
	const raw = await getClient().get(paths.symbols(accountId))
	return parseMetaApiResponse(raw, symbolListSchema, invalidResponse)
}

export async function getSymbolSpecification(
	accountId: string,
	symbol: string
): Promise<Record<string, unknown>> {
	const raw = await getClient().get(paths.symbolSpecification(accountId, symbol))
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

export async function getSymbolCurrentPrice(
	accountId: string,
	symbol: string,
	opts?: { keepSubscription?: boolean }
): Promise<Record<string, unknown>> {
	const raw = await getClient().get(paths.symbolCurrentPrice(accountId, symbol), {
		keepSubscription: opts?.keepSubscription,
	})
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

export async function getSymbolCurrentCandles(
	accountId: string,
	symbol: string,
	timeframe: string,
	opts?: { keepSubscription?: boolean }
): Promise<Record<string, unknown>> {
	const raw = await getClient().get(
		paths.symbolCurrentCandles(accountId, symbol, timeframe),
		{ keepSubscription: opts?.keepSubscription }
	)
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

export async function getSymbolCurrentTick(
	accountId: string,
	symbol: string,
	opts?: { keepSubscription?: boolean }
): Promise<Record<string, unknown>> {
	const raw = await getClient().get(paths.symbolCurrentTick(accountId, symbol), {
		keepSubscription: opts?.keepSubscription,
	})
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

export async function getSymbolCurrentBook(
	accountId: string,
	symbol: string,
	opts?: { keepSubscription?: boolean }
): Promise<Record<string, unknown>> {
	const raw = await getClient().get(paths.symbolCurrentBook(accountId, symbol), {
		keepSubscription: opts?.keepSubscription,
	})
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

export async function unsubscribeSymbol(accountId: string, symbol: string): Promise<void> {
	await getClient().post(paths.symbolUnsubscribe(accountId, symbol))
}

export async function waitSynchronized(accountId: string): Promise<Record<string, unknown>> {
	const raw = await getClient().get(paths.waitSynchronized(accountId))
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

export async function getCredits(accountId: string): Promise<Record<string, unknown>> {
	const raw = await getClient().get(paths.credits(accountId))
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

// Global (non-account) MetaAPI endpoints
export async function getHashingIgnoredFieldLists(): Promise<Record<string, unknown>> {
	const raw = await getClient().get(paths.hashingIgnoredFieldLists())
	return parseMetaApiResponse(raw, z.record(z.string(), z.unknown()), invalidResponse)
}

export async function getAdmTasks(): Promise<unknown[]> {
	const raw = await getClient().get(paths.admTasks())
	return parseMetaApiResponse(raw, z.array(unknownSchema), invalidResponse)
}

export async function getUatDataSets(): Promise<unknown[]> {
	const raw = await getClient().get(paths.uatDataSets())
	return parseMetaApiResponse(raw, z.array(unknownSchema), invalidResponse)
}

export async function applyUatDataSet(id: string): Promise<unknown> {
	const raw = await getClient().post(paths.uatDataSetsApply(id))
	return parseMetaApiResponse(raw, unknownSchema, invalidResponse)
}
