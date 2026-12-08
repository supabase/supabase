import { useParams } from '@tanstack/react-router'
import type { CommandOptions } from 'ui-patterns/CommandMenu'
import { useRegisterCommands } from 'ui-patterns/CommandMenu'
import { IRouteCommand } from 'ui-patterns/CommandMenu/internal/types'

import { COMMAND_MENU_SECTIONS } from '@/components/interfaces/App/CommandMenu/CommandMenu.utils'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'

export function useLogsGotoCommands(options?: CommandOptions) {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref }) || '_'

  const { logsAll, logsCollections } = useIsFeatureEnabled(['logs:all', 'logs:collections'])

  useRegisterCommands(
    COMMAND_MENU_SECTIONS.NAVIGATE,
    logsAll
      ? [
          {
            id: 'nav-logs-explorer',
            name: 'Logs Explorer',
            route: `/project/${ref}/logs/explorer`,
            defaultHidden: true,
          },
          ...(logsCollections
            ? ([
                {
                  id: 'nav-logs-postgres',
                  name: 'Postgres Logs',
                  route: `/project/${ref}/logs/postgres-logs`,
                  defaultHidden: true,
                },
                {
                  id: 'nav-logs-postgrest',
                  name: 'PostgREST Logs',
                  route: `/project/${ref}/logs/postgrest-logs`,
                  defaultHidden: true,
                },
                {
                  id: 'nav-logs-pooler',
                  name: 'Pooler Logs',
                  route: `/project/${ref}/logs/pooler-logs`,
                  defaultHidden: true,
                },
                {
                  id: 'nav-logs-auth',
                  name: 'Auth Logs',
                  route: `/project/${ref}/logs/auth-logs`,
                  defaultHidden: true,
                },
                {
                  id: 'nav-logs-storage',
                  name: 'Storage Logs',
                  route: `/project/${ref}/logs/storage-logs`,
                  defaultHidden: true,
                },
                {
                  id: 'nav-logs-realtime',
                  name: 'Realtime Logs',
                  route: `/project/${ref}/logs/realtime-logs`,
                  defaultHidden: true,
                },
              ] as IRouteCommand[])
            : []),
        ]
      : [],
    { ...options, deps: [ref] }
  )
}
