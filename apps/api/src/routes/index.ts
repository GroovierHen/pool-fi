import { Hono } from 'hono'
import { accounts } from './accounts.js'
import { health } from './health.js'
import { metaapiRoutes } from './metaapi.js'

const routes = new Hono()
	.route('/accounts', accounts)
	.route('/health', health)
	.route('/metaapi', metaapiRoutes)

export { routes }
export type RoutesType = typeof routes
