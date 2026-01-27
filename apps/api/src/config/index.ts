import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const config = createEnv({
	emptyStringAsUndefined: true,
	runtimeEnv: process.env,
	server: {
		LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]).default("info"),
		METAAPI_AUTH_TOKEN: z.string().min(1).optional(),
		METAAPI_BASE_URL: z.string().url().optional(),
		NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
		PORT: z.coerce.number().min(1).max(65535).default(3000),
	},
});

export type Config = typeof config;
