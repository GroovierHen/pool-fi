/**
 * Hono app bindings (e.g. env in Cloudflare) and request-scoped variables.
 * Use: new Hono<{ Bindings: Env }>() for typed c.env and c.get('key').
 */
export type Env = {
  // Add bindings (secrets, D1, etc.) when needed
}

export type Variables = {
  // e.g. user: User after auth middleware
}

export type AppEnv = {
  Bindings: Env
  Variables: Variables
}
