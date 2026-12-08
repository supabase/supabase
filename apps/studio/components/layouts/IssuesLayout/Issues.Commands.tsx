import { useParams } from '@tanstack/react-router'
import { useFlag } from 'common'
import type { CommandOptions } from 'ui-patterns/CommandMenu'
import { useRegisterCommands } from 'ui-patterns/CommandMenu'

import { COMMAND_MENU_SECTIONS } from '@/components/interfaces/App/CommandMenu/CommandMenu.utils'

export function useIssuesGoToCommands(options?: CommandOptions) {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref }) || '_'
  const isHealthAdvisorEnabled = useFlag('healthAdvisor')

  useRegisterCommands(
    COMMAND_MENU_SECTIONS.NAVIGATE,
    [
      { id: 'nav-issues', name: 'Issues', route: `/project/${ref}/issues`, defaultHidden: true },
      {
        id: 'nav-issues-security',
        name: 'Security issues',
        route: `/project/${ref}/issues?category=security`,
        defaultHidden: true,
      },
      {
        id: 'nav-issues-performance',
        name: 'Performance issues',
        route: `/project/${ref}/issues?category=performance`,
        defaultHidden: true,
      },
      ...(isHealthAdvisorEnabled
        ? [
            {
              id: 'nav-issues-health',
              name: 'Health issues',
              route: `/project/${ref}/issues?category=health` as const,
              defaultHidden: true,
            },
          ]
        : []),
    ],
    { ...options, deps: [ref, isHealthAdvisorEnabled] }
  )
}
