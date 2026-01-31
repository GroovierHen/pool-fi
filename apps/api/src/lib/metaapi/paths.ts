/**
 * MetaAPI path builders. Paths match docs/metaapi.json basePath + paths.
 */

const ACCOUNTS = "/users/current/accounts";

export function accountInformation(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/account-information`;
}

export function serverTime(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/server-time`;
}

export function positions(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/positions`;
}

export function positionById(accountId: string, positionId: string): string {
	return `${ACCOUNTS}/${accountId}/positions/${positionId}`;
}

export function orders(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/orders`;
}

export function orderById(accountId: string, orderId: string): string {
	return `${ACCOUNTS}/${accountId}/orders/${orderId}`;
}

export function calculateMargin(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/calculate-margin`;
}

export function trade(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/trade`;
}

export function historyOrdersByTicket(accountId: string, ticket: string): string {
	return `${ACCOUNTS}/${accountId}/history-orders/ticket/${ticket}`;
}

export function historyOrdersByPosition(accountId: string, positionId: string): string {
	return `${ACCOUNTS}/${accountId}/history-orders/position/${positionId}`;
}

export function historyOrdersByTime(accountId: string, startTime: string, endTime: string): string {
	return `${ACCOUNTS}/${accountId}/history-orders/time/${encodeURIComponent(startTime)}/${encodeURIComponent(endTime)}`;
}

export function historyDealsByTicket(accountId: string, ticket: string): string {
	return `${ACCOUNTS}/${accountId}/history-deals/ticket/${ticket}`;
}

export function historyDealsByPosition(accountId: string, positionId: string): string {
	return `${ACCOUNTS}/${accountId}/history-deals/position/${positionId}`;
}

export function historyDealsByTime(accountId: string, startTime: string, endTime: string): string {
	return `${ACCOUNTS}/${accountId}/history-deals/time/${encodeURIComponent(startTime)}/${encodeURIComponent(endTime)}`;
}

export function symbols(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/symbols`;
}

export function symbolSpecification(accountId: string, symbol: string): string {
	return `${ACCOUNTS}/${accountId}/symbols/${encodeURIComponent(symbol)}/specification`;
}

export function symbolCurrentPrice(accountId: string, symbol: string): string {
	return `${ACCOUNTS}/${accountId}/symbols/${encodeURIComponent(symbol)}/current-price`;
}

export function symbolCurrentCandles(accountId: string, symbol: string, timeframe: string): string {
	return `${ACCOUNTS}/${accountId}/symbols/${encodeURIComponent(symbol)}/current-candles/${encodeURIComponent(timeframe)}`;
}

export function symbolCurrentTick(accountId: string, symbol: string): string {
	return `${ACCOUNTS}/${accountId}/symbols/${encodeURIComponent(symbol)}/current-tick`;
}

export function symbolCurrentBook(accountId: string, symbol: string): string {
	return `${ACCOUNTS}/${accountId}/symbols/${encodeURIComponent(symbol)}/current-book`;
}

export function waitSynchronized(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/wait-synchronized`;
}

export function credits(accountId: string): string {
	return `${ACCOUNTS}/${accountId}/credits`;
}

export function symbolUnsubscribe(accountId: string, symbol: string): string {
	return `${ACCOUNTS}/${accountId}/symbols/${encodeURIComponent(symbol)}/unsubscribe`;
}

export function hashingIgnoredFieldLists(): string {
	return '/hashing-ignored-field-lists';
}

export function admTasks(): string {
	return '/adm/tasks';
}

export function uatDataSets(): string {
	return '/uat/data-sets';
}

export function uatDataSetsApply(id: string): string {
	return `/uat/data-sets/${encodeURIComponent(id)}/apply`;
}
