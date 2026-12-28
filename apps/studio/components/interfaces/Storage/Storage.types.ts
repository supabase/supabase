import type { components } from 'api-types'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from './Storage.constants'
import { PolicyFormField } from './StoragePolicies/StoragePolicies.types'

export interface StoragePolicyFormField extends PolicyFormField {
  allowedOperations: string[]
}

export interface StorageItem {
  id: string | null
  name: string
  type: STORAGE_ROW_TYPES
  status: STORAGE_ROW_STATUS
  metadata: StorageItemMetadata | null
  created_at: string | null
  updated_at: string | null
  last_accessed_at: string | null
  is_versioned?: boolean | null
  // UI specific properties, not from API
  isCorrupted: boolean
  path?: string
  archived?: { archivedObjectId?: string }
}

export type StorageItemWithColumn = StorageItem & { columnIndex: number }

/** A folder the explorer has a column open for. */
export type OpenedFolder = {
  name: string
  /** Restored from `?path` and not yet found in its parent's listing, so it may not exist. */
  isUnconfirmed?: true
}

export interface StorageItemMetadata {
  cacheControl: string
  contentLength: number
  size: number
  httpStatusCode: number
  eTag: string
  lastModified: string
  mimetype: string
}

/** A file entry as returned by the storage list-v2 endpoint's `objects` array */
export type StorageObjectV2Object =
  components['schemas']['StorageListResponseV2_Output']['objects'][number]
