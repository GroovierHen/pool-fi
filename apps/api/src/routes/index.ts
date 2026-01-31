import { Hono } from 'hono'
import { accounts } from './accounts.js'
import { health } from './health.js'

const routes = new Hono()
	.route('/accounts', accounts)
	.route('/health', health)

export { routes }
export type RoutesType = typeof routes
