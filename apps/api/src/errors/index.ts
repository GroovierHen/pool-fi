/**
 * Custom HTTP error for consistent status and client-safe messages.
 * Throw from any layer; middleware formats the response and logs details.
 */
export class HttpError extends Error {
	constructor(
		public readonly statusCode: number,
		message: string,
		public readonly code?: string,
	) {
		super(message);
		this.name = "HttpError";
		Object.setPrototypeOf(this, HttpError.prototype);
	}
}

export const status = {
	badRequest: (message = "Bad request", code?: string) => new HttpError(400, message, code ?? "BAD_REQUEST"),
	conflict: (message = "Conflict", code?: string) => new HttpError(409, message, code ?? "CONFLICT"),
	forbidden: (message = "Forbidden", code?: string) => new HttpError(403, message, code ?? "FORBIDDEN"),
	internal: (message = "Internal server error", code?: string) => new HttpError(500, message, code ?? "INTERNAL_ERROR"),
	notFound: (message = "Not found", code?: string) => new HttpError(404, message, code ?? "NOT_FOUND"),
	unauthorized: (message = "Unauthorized", code?: string) => new HttpError(401, message, code ?? "UNAUTHORIZED"),
	unprocessable: (message = "Unprocessable entity", code?: string) =>
		new HttpError(422, message, code ?? "UNPROCESSABLE_ENTITY"),
} as const;
