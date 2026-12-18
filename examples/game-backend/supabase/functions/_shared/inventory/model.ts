export type PageRequest = {
  limit?: number // page size
  offset?: number // number of rows to skip
}

export type PurchaseRequest = {
  idempotency_key: string
  catalogue_id: number
  currency_id: number
  quantity: number
}

export type CurrencyRequest = {
  idempotency_key: string
  currency_id: number
  quantity: number
}

export type CatalogueItem = {
  id: number
  name: string
  stackable?: number
  max: number
  consumable: boolean
  is_bundle: boolean
  metadata: object
  start: Date
  finish?: Date
  price: Price[]
  bundle_items: BundleItem[]
}

export type CataloguePageItem = CatalogueItem & {
  total_rows: number
  total_pages: number
}

export type Price = {
  currency_id: number
  currency_name: string
  currency_quantity: number
}

export type BundleItem = {
  bundle_item_id: number
  bundle_item_name: string
  bundle_item_quantity: number
  bundle_item_stackable?: number
  bundle_item_max: number
  bundle_item_consumable: boolean
  bundle_item_metadata: object
  bundle_item_start: Date
  bundle_item_finish?: Date
}

export type Inventory = {
  user_id: string
  quantity: number
  catalogue_id: number
  name: string
  stackable?: number
  max: number
  consumable: boolean
  is_bundle: boolean
  metadata: object
}

export type Wallet = {
  user_id: string
  currency_id: number
  quantity: number
  name: string
}

export type Ledger = {
  id: number
  transaction_id: number
  user_id: string
  catalogue_id: number | null
  currency_id: number | null
  catalogue_price_id: number | null
  quantity: number | null
  date: string // timestamp arrives as an ISO string, not a Date
  description: string | null
  is_bundle_header: boolean | null
  is_bundle_item: boolean | null
  is_system: boolean
}
