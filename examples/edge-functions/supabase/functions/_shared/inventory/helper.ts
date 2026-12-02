import { type SupabaseContext } from 'npm:@supabase/server@^1'

import { dbErrorResponse } from '../db-error.ts'
import { json } from '../helper.ts'
import type { CatalogueItem, CataloguePageItem, Inventory, Ledger, Wallet } from './model.ts'
import {
  validateCurrencyRequest,
  validatePageRequest,
  validatePurchaseRequest,
} from './validation.ts'

const ALLOWED_METHODS = 'GET, POST, OPTIONS'

export const getCatalogue = async (ctx: SupabaseContext): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  let params: { p_limit?: number; p_offset?: number } = {}
  const db = supabase.schema('inventory')

  const { data, error } = await db.rpc('get_catalogue', params)
  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  return json((data ?? []) as CataloguePageItem[], 200, ALLOWED_METHODS)
}

export const getCataloguePage = async (ctx: SupabaseContext, body: any): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  const validationResponse = validatePageRequest(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400, ALLOWED_METHODS)
  }
  const params = {
    p_limit: validationResponse.value.limit,
    p_offset: validationResponse.value.offset,
  }

  const db = supabase.schema('inventory')

  const { data, error } = await db.rpc('get_catalogue', params)
  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  return json((data ?? []) as CataloguePageItem[], 200, ALLOWED_METHODS)
}

export const getCatalogueItem = async (ctx: SupabaseContext, key: string): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  const catalogueId = Number(key)
  if (!Number.isInteger(catalogueId) || catalogueId < 1) {
    return json({ error: 'Catalogue id must be a whole number of 1 or more' }, 400, ALLOWED_METHODS)
  }

  const db = supabase.schema('inventory')

  const params: { p_catalogue_id: number } = {
    p_catalogue_id: catalogueId,
  }

  const { data, error } = await db.rpc('get_catalogue_item', params)
  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  // The SQL function returns a table; an id matches at most one row.
  const item = (data as CatalogueItem[] | null)?.[0]
  if (!item) {
    return json({ error: `Catalogue item ${catalogueId} not found` }, 404, ALLOWED_METHODS)
  }

  return json(item, 200, ALLOWED_METHODS)
}

export const getInventory = async (ctx: SupabaseContext): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  const params = {
    p_user_id: userClaims.id,
  }

  const db = supabase.schema('inventory')

  const { data, error } = await db.rpc('get_inventory', params)
  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  return json((data ?? []) as Inventory[], 200, ALLOWED_METHODS)
}

export const getInventoryPage = async (ctx: SupabaseContext, body: any): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  const validationResponse = validatePageRequest(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400, ALLOWED_METHODS)
  }
  const params = {
    p_user_id: userClaims.id,
    p_limit: validationResponse.value.limit,
    p_offset: validationResponse.value.offset,
  }

  const db = supabase.schema('inventory')

  const { data, error } = await db.rpc('get_inventory', params)
  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  return json((data ?? []) as Inventory[], 200, ALLOWED_METHODS)
}

export const getWallet = async (ctx: SupabaseContext): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  const params: { p_user_id: string } = {
    p_user_id: userClaims.id,
  }

  const db = supabase.schema('inventory')

  const { data, error } = await db.rpc('get_wallet', params)
  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  return json((data ?? []) as Wallet[], 200, ALLOWED_METHODS)
}

export const purchaseCatalogueItem = async (
  ctx: SupabaseContext,
  body: unknown
): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  const validationResponse = validatePurchaseRequest(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400, ALLOWED_METHODS)
  }
  const purchaseRequest = validationResponse.value

  const params: {
    p_user_id: string
    p_idempotency_key: string
    p_catalogue_id: number
    p_currency_id: number
    p_quantity: number
  } = {
    p_user_id: userClaims.id,
    p_idempotency_key: purchaseRequest.idempotency_key,
    p_catalogue_id: purchaseRequest.catalogue_id,
    p_currency_id: purchaseRequest.currency_id,
    p_quantity: purchaseRequest.quantity,
  }

  const db = supabase.schema('inventory')

  const { data: purchase_data, error: purchase_error } = await db
    .rpc('purchase_catalogue_item', params)
    .overrideTypes<Ledger[], { merge: false }>() // or .returns<Ledger[]>() on older supabase-js
  if (purchase_error) {
    return dbErrorResponse(purchase_error, ALLOWED_METHODS)
  }

  const purchased_catalogue_ids = (purchase_data as Ledger[])
    .map((l) => l.catalogue_id)
    .filter((id): id is number => id !== null)

  const { data: inventory_item_data, error: inventory_item_error } = await db.rpc(
    'get_inventory_items',
    {
      p_user_id: userClaims.id,
      p_catalogue_ids: purchased_catalogue_ids,
    }
  )
  if (inventory_item_error) {
    return dbErrorResponse(inventory_item_error, ALLOWED_METHODS)
  }

  const { data: wallet_data, error: wallet_error } = await db.rpc('get_wallet', {
    p_user_id: userClaims.id,
  })
  if (wallet_error) {
    return dbErrorResponse(wallet_error, ALLOWED_METHODS)
  }

  return json(
    {
      inventory: (inventory_item_data ?? []) as Inventory[],
      wallet: (wallet_data ?? []) as Wallet[],
    },
    200,
    ALLOWED_METHODS
  )
}

export const assignCurrency = async (ctx: SupabaseContext, body: unknown): Promise<Response> => {
  const { supabase, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)

  const validationResponse = validateCurrencyRequest(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400, ALLOWED_METHODS)
  }
  const currencyRequest = validationResponse.value

  const params: {
    p_user_id: string
    p_idempotency_key: string
    p_currency_id: number
    p_quantity: number
  } = {
    p_user_id: userClaims.id,
    p_idempotency_key: currencyRequest.idempotency_key,
    p_currency_id: currencyRequest.currency_id,
    p_quantity: currencyRequest.quantity,
  }

  const db = supabase.schema('inventory')

  const { data: _, error: currency_error } = await db
    .rpc('assign_currency', params)
    .overrideTypes<Ledger[], { merge: false }>()

  if (currency_error) {
    return dbErrorResponse(currency_error, ALLOWED_METHODS)
  }

  const { data: wallet_data, error: wallet_error } = await db.rpc('get_wallet', {
    p_user_id: userClaims.id,
  })
  if (wallet_error) {
    return dbErrorResponse(wallet_error, ALLOWED_METHODS)
  }

  return json(
    {
      wallet: (wallet_data ?? []) as Wallet[],
    },
    200,
    ALLOWED_METHODS
  )
}
