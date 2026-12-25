/**
 * What an Assistant chat belongs to. Pure and isomorphic so the layout, the chat state and the
 * request can all agree on it.
 *
 * - `project`: a selected project. Chats are stored per project and the Assistant can use the
 *   project's database, logs and settings.
 * - `org`: an organization page with no project. Chats are stored per organization and the
 *   Assistant can only use tools that need no project.
 * - `none`: the Assistant isn't available here.
 */
export type AssistantScope =
  | { type: 'project'; projectRef: string }
  | { type: 'org'; orgSlug: string }
  | { type: 'none' }

/**
 * Organization pages that have the Assistant, matched against the router pathname (the base path
 * is already stripped). An allowlist so a new org page doesn't get the Assistant by accident.
 */
const ORG_ASSISTANT_PATHNAME = /^\/org\/[^/]+\/(usage|billing)\/?$/

export function isOrgAssistantRoute(pathname: string): boolean {
  return ORG_ASSISTANT_PATHNAME.test(pathname)
}

export function resolveAssistantScope({
  projectRef,
  orgSlug,
  pathname,
  isOrgAssistantEnabled,
  isPlatform,
}: {
  projectRef: string | undefined
  orgSlug: string | undefined
  pathname: string
  isOrgAssistantEnabled: boolean
  isPlatform: boolean
}): AssistantScope {
  // A selected project always wins, so the project Assistant behaves as it did before org
  // scope existed.
  if (projectRef) return { type: 'project', projectRef }

  // The org scope is hosted-only: it checks organization membership and reads billing data,
  // neither of which exists on a self-hosted instance.
  if (isPlatform && isOrgAssistantEnabled && orgSlug && isOrgAssistantRoute(pathname)) {
    return { type: 'org', orgSlug }
  }

  return { type: 'none' }
}

/**
 * The key a scope's chats are stored under. Project refs are lowercase letters only, so the
 * `org:` prefix can't collide with one, which lets both share a store keyed by project ref.
 */
export function getAssistantScopeStorageKey(scope: AssistantScope): string | undefined {
  switch (scope.type) {
    case 'project':
      return scope.projectRef
    case 'org':
      return `org:${scope.orgSlug}`
    case 'none':
      return undefined
  }
}
