import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'

import { readJson } from '../_shared/helper.ts'
import { createBaseApp, installGlobalErrorHandlers, safeFetch, supabaseCors } from '../_shared/http.ts'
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

installGlobalErrorHandlers('inventory')

// The path the function sees starts with its name ("/inventory/..."), on both self-hosted and Supabase Cloud.
// createBaseApp adds CORS, request id, access log, JSON 404 and the error handler.
const app = createBaseApp('inventory')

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

export default {
  fetch: safeFetch(
    'inventory',
    withSupabase({ auth: 'user', cors: supabaseCors }, async (req: Request, ctx: SupabaseContext) => {
      if (!ctx.userClaims) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return await app.fetch(req, { ctx })
    })
  ),
}
