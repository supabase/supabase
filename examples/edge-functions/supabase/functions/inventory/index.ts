import { Hono } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'

import { readJson } from '../_shared/helper.ts'
import {
  assignCurrency,
  getCatalogue,
  getCatalogueItem,
  getCataloguePage,
  getInventory,
  getInventoryPage,
  getWallet,
  purchaseCatalogueItem,
} from '../_shared/inventory/helper.ts'

type Env = { Bindings: { ctx: SupabaseContext } }

// The path the function sees starts with its name ("/push/..."), on both self-hosted and Supabase Cloud.
const app = new Hono<Env>().basePath('/inventory')

app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['authorization', 'x-client-info', 'apikey', 'content-type'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
)

// get catalogue
app.get('/catalogue', async (c) => {
  return getCatalogue(c.env.ctx)
})

// get catalogue page
app.post('/catalogue', async (c) => {
  const body = await readJson(c.req.raw)
  return getCataloguePage(c.env.ctx, body)
})

// single profile
app.get('/catalogue/:catalogueId', (c) => {
  return getCatalogueItem(c.env.ctx, c.req.param('catalogueId'))
})

// get inventory
app.get('/', async (c) => {
  return getInventory(c.env.ctx)
})

// get inventory page
app.post('/', async (c) => {
  const body = await readJson(c.req.raw)
  return getInventoryPage(c.env.ctx, body)
})

// get wallet
app.get('/wallet', async (c) => {
  return getWallet(c.env.ctx)
})

// purchase catalogue item
app.post('/purchase', async (c) => {
  const body = await readJson(c.req.raw)
  return purchaseCatalogueItem(c.env.ctx, body)
})

// assign currency
app.post('/currency', async (c) => {
  const body = await readJson(c.req.raw)
  return assignCurrency(c.env.ctx, body)
})

app.notFound((c) => c.json({ error: `No route for ${c.req.method} ${c.req.path}` }, 404))

app.onError((err, c) => {
  console.error('push', err)
  return c.json({ error: 'Internal error' }, 500)
})

export default {
  fetch: withSupabase({ auth: 'user' }, async (req: Request, ctx: SupabaseContext) => {
    if (!ctx.userClaims) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return await app.fetch(req, { ctx })
  }),
}
