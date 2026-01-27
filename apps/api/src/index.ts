import "dotenv/config";

import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { config } from "./config/index.js";
import { logger } from "./config/logger.js";

serve(
	{
		fetch: app.fetch,
		port: config.PORT,
	},
	(info) => {
		logger.info({
			event: "server_started",
			port: info.port,
			url: `http://localhost:${info.port}`,
		});
	},
);
