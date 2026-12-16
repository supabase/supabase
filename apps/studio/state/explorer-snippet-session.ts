import { proxy, ref, useSnapshot, type Snapshot } from 'valtio'

import { DEFAULT_CELL_ROW_LIMIT } from '@/components/interfaces/Explorer/QueryCell/QueryCell.utils'
import { type QueryDisplay, type QueryResult } from '@/components/interfaces/Explorer/types'
import { type ImpersonationRole } from '@/lib/role-impersonation'

/**
 * Run settings for a snippet opened in Explorer. The snippet itself (name, SQL) lives in
 * the SQL editor store and saves through its coordinator; these settings have no place in
 * the snippet's stored content, so they last for the browser session only, keyed by
 * snippet id so they survive switching tabs.
 */
export type ExplorerSnippetSession = {
  result?: QueryResult & { executedAt: number }
  display: QueryDisplay
  rowLimit: number
  databaseIdentifier?: string
  role?: ImpersonationRole
}

const DEFAULT_SESSION: ExplorerSnippetSession = {
  display: { view: 'table' },
  rowLimit: DEFAULT_CELL_ROW_LIMIT,
}

export const createExplorerSnippetSessionState = () => {
  const state = proxy({
    sessions: {} as Record<string, ExplorerSnippetSession>,

    update: ({ id, session }: { id: string; session: Partial<ExplorerSnippetSession> }) => {
      state.sessions[id] = { ...DEFAULT_SESSION, ...state.sessions[id], ...session }
    },

    setResult: ({ id, result }: { id: string; result: QueryResult }) => {
      state.update({ id, session: { result: ref({ ...result, executedAt: Date.now() }) } })
    },

    remove: ({ id }: { id: string }) => {
      delete state.sessions[id]
    },
  })

  return state
}

export const explorerSnippetSessionState = createExplorerSnippetSessionState()

export const useExplorerSnippetSession = (
  id: string | undefined
): Snapshot<ExplorerSnippetSession> => {
  const snap = useSnapshot(explorerSnippetSessionState)
  return (id ? snap.sessions[id] : undefined) ?? DEFAULT_SESSION
}
