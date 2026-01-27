/**
 * Types aligned with docs/metaapi.json (AgiliumTrade MetaTrader REST API).
 * Source of truth: definitions in metaapi.json.
 */

/** API error shape — #/definitions/Error */
export interface MetaApiError {
	arguments?: unknown[]
	code?: string
	details?: Record<string, unknown>
	error: string
	id: number
	message: string
}

/** Account information — #/definitions/MetatraderAccountInformation */
export interface MetatraderAccountInformation {
	balance: number
	broker: string
	credit: number
	currency: string
	currencyDigits: number
	equity: number
	freeMargin: number
	leverage: number
	login: number
	margin: number
	marginMode: string
	name: string
	platform: "mt4" | "mt5"
	server: string
	tradeAllowed: boolean
	type: string
	accountCurrencyExchangeRate?: number
	investorMode?: boolean
	marginLevel?: number
}

/** Server time — #/definitions/ServerTime */
export interface ServerTime {
	brokerTime: string
	time: string
	lastQuoteTime?: string
}

/** Margin calculation result — #/definitions/Margin */
export interface Margin {
	margin?: number
}

/** Position — #/definitions/MetatraderPosition */
export interface MetatraderPosition {
	brokerTime: string
	commission: number
	currentPrice: number
	currentTickValue: number
	id: string
	magic: number
	openPrice: number
	profit: number
	realizedCommission: number
	realizedProfit: number
	realizedSwap: number
	reason: string
	swap: number
	symbol: string
	time: string
	type: string
	unrealizedCommission: number
	unrealizedProfit: number
	unrealizedSwap: number
	updateTime: string
	volume: number
	stopLoss?: number
	takeProfit?: number
	trailingStopLoss?: unknown
}

/** Order — from spec definitions */
export interface MetatraderOrder {
	brokerTime: string
	comment?: string
	commission: number
	currentPrice: number
	id: string
	magic: number
	openPrice: number
	originalComment?: string
	positionId: string
	profit: number
	reason: string
	state: string
	symbol: string
	time: string
	type: string
	updateTime: string
	volume: number
	stopLoss?: number
	takeProfit?: number
}
