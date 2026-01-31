/**
 * Zod schemas for MetaAPI responses (docs/metaapi.json).
 * Use safeParse on raw client responses before returning from the service.
 */

import { z } from 'zod'

/** #/definitions/Error */
export const metaApiErrorSchema = z.object({
	arguments: z.array(z.unknown()).optional(),
	code: z.string().optional(),
	details: z.record(z.string(), z.unknown()).optional(),
	error: z.string(),
	id: z.number(),
	message: z.string(),
})

/** #/definitions/MetatraderAccountInformation */
export const metatraderAccountInformationSchema = z.object({
	accountCurrencyExchangeRate: z.number().optional(),
	balance: z.number(),
	broker: z.string(),
	credit: z.number(),
	currency: z.string(),
	currencyDigits: z.number(),
	equity: z.number(),
	freeMargin: z.number(),
	investorMode: z.boolean().optional(),
	leverage: z.number(),
	login: z.number(),
	margin: z.number(),
	marginLevel: z.number().optional(),
	marginMode: z.string(),
	name: z.string(),
	platform: z.enum(['mt4', 'mt5']),
	server: z.string(),
	tradeAllowed: z.boolean(),
	type: z.string(),
})

/** #/definitions/ServerTime */
export const serverTimeSchema = z.object({
	brokerTime: z.string(),
	lastQuoteTime: z.string().optional(),
	time: z.string(),
})

/** #/definitions/Margin */
export const marginSchema = z.object({
	margin: z.number().optional(),
})

/** #/definitions/MetatraderPosition */
export const metatraderPositionSchema = z.object({
	brokerTime: z.string(),
	commission: z.number(),
	currentPrice: z.number(),
	currentTickValue: z.number(),
	id: z.string(),
	magic: z.number(),
	openPrice: z.number(),
	profit: z.number(),
	realizedCommission: z.number(),
	realizedProfit: z.number(),
	realizedSwap: z.number(),
	reason: z.string(),
	stopLoss: z.number().optional(),
	swap: z.number(),
	symbol: z.string(),
	takeProfit: z.number().optional(),
	time: z.string(),
	trailingStopLoss: z.unknown().optional(),
	type: z.string(),
	unrealizedCommission: z.number(),
	unrealizedProfit: z.number(),
	unrealizedSwap: z.number(),
	updateTime: z.string(),
	volume: z.number(),
})

/** #/definitions/MetatraderOrder */
export const metatraderOrderSchema = z.object({
	brokerTime: z.string(),
	comment: z.string().optional(),
	commission: z.number(),
	currentPrice: z.number(),
	id: z.string(),
	magic: z.number(),
	openPrice: z.number(),
	originalComment: z.string().optional(),
	positionId: z.string(),
	profit: z.number(),
	reason: z.string(),
	state: z.string(),
	stopLoss: z.number().optional(),
	symbol: z.string(),
	takeProfit: z.number().optional(),
	time: z.string(),
	type: z.string(),
	updateTime: z.string(),
	volume: z.number(),
})

/** Inferred types — single source of truth for MetaAPI response shapes. */
export type MetaApiError = z.infer<typeof metaApiErrorSchema>
export type MetatraderAccountInformation = z.infer<typeof metatraderAccountInformationSchema>
export type ServerTime = z.infer<typeof serverTimeSchema>
export type Margin = z.infer<typeof marginSchema>
export type MetatraderPosition = z.infer<typeof metatraderPositionSchema>
export type MetatraderOrder = z.infer<typeof metatraderOrderSchema>

/** Throws HttpError with METAAPI_INVALID_RESPONSE when validation fails. */
export function parseMetaApiResponse<T>(raw: unknown, schema: z.ZodType<T>, onInvalid: (message: string) => never): T {
	const result = schema.safeParse(raw)
	if (!result.success) {
		const msg = result.error.issues.map((e) => `${e.path.map(String).join('.')}: ${e.message}`).join('; ')
		return onInvalid(`MetaAPI response validation failed: ${msg}`)
	}
	return result.data
}
