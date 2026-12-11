import type { PermissionAction } from '@supabase/shared-types/out/constants'
import type jsonLogic from 'json-logic-js'

export interface Permission {
  actions: PermissionAction[]
  condition: jsonLogic.RulesLogic
  organization_slug: string
  resources: string[]
  restrictive?: boolean
  /**
   * Projects the row is limited to. Organization-wide rows arrive as [] or null — the API
   * contract is nullable and some view-synthesized rows serialize as null.
   */
  project_refs: string[] | null
}

export interface ResponseFailure {
  error: Error
}
