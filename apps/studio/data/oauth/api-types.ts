import type { OAuthScope } from '@supabase/shared-types/out/constants'

import type { ReplicationCompatiblePaths } from '../replication/api-types'

// Keep generated declarations matched to production while CTRL-2275 rolls out.
type OAuthScopeWriteOperation<Operation> = Operation extends {
  requestBody: { content: { 'application/json': infer Body } }
}
  ? Omit<Operation, 'requestBody'> & {
      requestBody: Omit<Operation['requestBody'], 'content'> & {
        content: Omit<Operation['requestBody']['content'], 'application/json'> & {
          'application/json': Omit<Body, 'scopes'> & { scopes: OAuthScope[] }
        }
      }
    }
  : Operation

export type OAuthCompatiblePaths = {
  [Path in keyof ReplicationCompatiblePaths]: Path extends
    | '/platform/organizations/{slug}/oauth/apps'
    | '/platform/organizations/{slug}/oauth/apps/{id}'
    ? {
        [Method in keyof ReplicationCompatiblePaths[Path]]: Method extends 'post' | 'put'
          ? OAuthScopeWriteOperation<ReplicationCompatiblePaths[Path][Method]>
          : ReplicationCompatiblePaths[Path][Method]
      }
    : ReplicationCompatiblePaths[Path]
}
