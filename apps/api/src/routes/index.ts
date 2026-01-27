import { Hono } from 'hono'
import { accounts } from './accounts.js'
import { health } from './health.js'

const routes = new Hono()

routes.route('/accounts', accounts)
routes.route('/health', health)

export { routes }
