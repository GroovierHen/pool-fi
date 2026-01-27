/**
 * MetaAPI service: calls MetaTrader REST API (docs/metaapi.json).
 * Uses lib/metaapi client and paths; framework-agnostic.
 */

import { status } from "../errors/index.js";
import { config } from "../config/index.js";
import { createMetaApiClient } from "../lib/metaapi/client.js";
import * as paths from "../lib/metaapi/paths.js";
import type {
	Margin,
	MetatraderAccountInformation,
	MetatraderOrder,
	MetatraderPosition,
	ServerTime,
} from "../types/metaapi.js";

function getClient() {
	const baseUrl = config.METAAPI_BASE_URL;
	const authToken = config.METAAPI_AUTH_TOKEN;
	if (!baseUrl || !authToken) {
		throw status.internal(
			"MetaAPI is not configured (METAAPI_BASE_URL and METAAPI_AUTH_TOKEN required)",
			"METAAPI_NOT_CONFIGURED",
		);
	}
	return createMetaApiClient({ baseUrl, authToken });
}

// Terminal state
export function getAccountInformation(
	accountId: string,
	opts?: { refreshTerminalState?: boolean },
): Promise<MetatraderAccountInformation> {
	const client = getClient();
	return client.get<MetatraderAccountInformation>(paths.accountInformation(accountId), {
		refreshTerminalState: opts?.refreshTerminalState,
	});
}

export function getServerTime(accountId: string): Promise<ServerTime> {
	return getClient().get<ServerTime>(paths.serverTime(accountId));
}

export function getPositions(accountId: string): Promise<MetatraderPosition[]> {
	return getClient().get<MetatraderPosition[]>(paths.positions(accountId));
}

export function getPosition(
	accountId: string,
	positionId: string,
): Promise<MetatraderPosition> {
	return getClient().get<MetatraderPosition>(paths.positionById(accountId, positionId));
}

export function getOrders(accountId: string): Promise<MetatraderOrder[]> {
	return getClient().get<MetatraderOrder[]>(paths.orders(accountId));
}

export function getOrder(accountId: string, orderId: string): Promise<MetatraderOrder> {
	return getClient().get<MetatraderOrder>(paths.orderById(accountId, orderId));
}

// Trading
export function calculateMargin(
	accountId: string,
	order: unknown,
): Promise<Margin> {
	return getClient().post<Margin>(paths.calculateMargin(accountId), order);
}

export function trade(accountId: string, tradeRequest: unknown): Promise<unknown> {
	return getClient().post(paths.trade(accountId), tradeRequest);
}
