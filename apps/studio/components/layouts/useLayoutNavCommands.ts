import { useSearch } from '@tanstack/react-router'
import { useFlag, useIsLoggedIn } from 'common'

import { useStorageGotoCommands } from '../interfaces/Storage/Storage.Commands'
import { useAdvisorsGoToCommands } from './AdvisorsLayout/Advisors.Commands'
import { useAuthGotoCommands } from './AuthLayout/Auth.Commands'
import { useBillingGotoCommands } from './BillingLayout/Billing.Commands'
import { useComputeGotoCommands } from './ComputeLayout/Compute.Commands'
import { useDatabaseGotoCommands } from './DatabaseLayout/Database.Commands'
import { useFunctionsGotoCommands } from './EdgeFunctionsLayout/EdgeFunctions.Commands'
import { useIntegrationsGotoCommands } from './IntegrationsLayout/Integrations.Commands'
import { useIssuesGoToCommands } from './IssuesLayout/Issues.Commands'
import { useLogsGotoCommands } from './LogsLayout/Logs.Commands'
import { useProjectSettingsGotoCommands } from './ProjectSettingsLayout/ProjectSettings.Commands'
import { useReportsGotoCommands } from './ReportsLayout/Reports.Commands'
import { useSnippetCommands, useSqlEditorGotoCommands } from './SQLEditorLayout/SqlEditor.Commands'
import { useTableEditorGotoCommands } from './TableEditorLayout/TableEditor.Commands'
import { parseSecretsParams } from '@/components/interfaces/MCP/Secrets/McpSecrets.params'
import { useApiDocsGotoCommands } from '@/components/interfaces/ProjectAPIDocs/ProjectAPIDocs.Commands'
import { useOptionalProjectRef } from '@/hooks/misc/routeParams'

export function useLayoutNavCommands() {
  const pathRef = useOptionalProjectRef()
  const secretsRef = useSearch({
    from: '/mcp/secrets',
    shouldThrow: false,
    select: ({ ref }) => parseSecretsParams({ ref }).ref,
  })
  const projectRef = pathRef ?? secretsRef
  const ref = projectRef || '_'
  const isLoggedIn = useIsLoggedIn()
  const isIssuesInboxEnabled = useFlag('issuesInbox')
  const computeEnabled = useFlag('compute')

  useSnippetCommands(projectRef)
  useTableEditorGotoCommands(ref, { enabled: isLoggedIn })
  useSqlEditorGotoCommands(ref, { enabled: isLoggedIn })
  useDatabaseGotoCommands(ref, { enabled: isLoggedIn })
  useAuthGotoCommands(ref, { enabled: isLoggedIn })
  useAdvisorsGoToCommands(ref, { enabled: isLoggedIn && !isIssuesInboxEnabled })
  useIssuesGoToCommands(ref, { enabled: isLoggedIn && isIssuesInboxEnabled })
  useStorageGotoCommands(ref, { enabled: isLoggedIn })
  useFunctionsGotoCommands(ref, { enabled: isLoggedIn })
  useComputeGotoCommands(ref, { enabled: isLoggedIn && computeEnabled })
  useLogsGotoCommands(ref, { enabled: isLoggedIn })
  useReportsGotoCommands(ref, { enabled: isLoggedIn })
  useApiDocsGotoCommands(ref, { enabled: isLoggedIn })
  useProjectSettingsGotoCommands(ref, { enabled: isLoggedIn, isProjectRoute: !!pathRef })
  useIntegrationsGotoCommands(ref, { enabled: isLoggedIn })
  useBillingGotoCommands({ enabled: isLoggedIn })
}
