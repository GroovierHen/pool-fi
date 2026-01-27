/**
 * HTTP client for MetaAPI (AgiliumTrade MetaTrader REST API).
 * Paths and schemas: docs/metaapi.json.
 */

import { status } from "../../errors/index.js";
import type { MetaApiError } from "../../types/metaapi.js";

const AUTH_HEADER = "auth-token";

function isMetaApiError(body: unknown): body is MetaApiError {
	return (
		typeof body === "object" &&
		body !== null &&
		"error" in body &&
		"message" in body &&
		"id" in body
	);
}

function toHttpError(res: Response, body: unknown): never {
	const statusCode = res.status;
	const message =
		isMetaApiError(body) ? body.message : res.statusText || "MetaAPI request failed";
	const code = isMetaApiError(body) ? body.code : undefined;

	if (statusCode === 401) throw status.unauthorized(message, code);
	if (statusCode === 403) throw status.forbidden(message, code);
	if (statusCode === 404) throw status.notFound(message, code);
	if (statusCode === 409) throw status.conflict(message, code);
	if (statusCode === 422) throw status.unprocessable(message, code);
	if (statusCode >= 400 && statusCode < 500) throw status.badRequest(message, code);
	throw status.internal(message, code);
}

export interface MetaApiClientOptions {
	authToken: string;
	baseUrl: string;
}

export function createMetaApiClient(options: MetaApiClientOptions) {
	const { authToken, baseUrl } = options;
	const normalizedBase = baseUrl.replace(/\/$/, "");

	async function request<T>(
		method: "GET" | "POST",
		path: string,
		opts?: { body?: unknown; query?: Record<string, string | boolean | number | undefined> },
	): Promise<T> {
		const url = new URL(path.startsWith("http") ? path : `${normalizedBase}${path}`);
		if (opts?.query) {
			for (const [k, v] of Object.entries(opts.query)) {
				if (v !== undefined) url.searchParams.set(k, String(v));
			}
		}

		const headers: Record<string, string> = {
			"Content-Type": "application/json",
			[AUTH_HEADER]: authToken,
		};

		const res = await fetch(url.toString(), {
			method,
			headers,
			body:
				opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
		});

		let body: unknown;
		const contentType = res.headers.get("content-type");
		if (contentType?.includes("application/json")) {
			try {
				body = await res.json();
			} catch {
				body = await res.text();
			}
		} else {
			body = await res.text();
		}

		if (!res.ok) toHttpError(res, body);

		return body as T;
	}

	return {
		get: <T>(path: string, query?: Record<string, string | boolean | number | undefined>) =>
			request<T>("GET", path, { query }),
		post: <T>(path: string, body?: unknown) => request<T>("POST", path, { body }),
	};
}

export type MetaApiClient = ReturnType<typeof createMetaApiClient>;
