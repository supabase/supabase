import { createFileRoute } from '@tanstack/react-router'
import { useFlag } from 'common'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'

import { useIsJitDbAccessEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { DiskManagementPanelForm } from '@/components/interfaces/DiskManagement/DiskManagementPanelForm'
import { useIsDiskConfigurationSupported } from '@/components/interfaces/DiskManagement/useIsDiskConfigurationSupported'
import { BannedIPs } from '@/components/interfaces/Settings/Database/BannedIPs'
import { ConnectionLogging } from '@/components/interfaces/Settings/Database/ConnectionLogging'
import { ConnectionPooling } from '@/components/interfaces/Settings/Database/ConnectionPooling/ConnectionPooling'
import { DatabaseReadOnlyAlert } from '@/components/interfaces/Settings/Database/DatabaseReadOnlyAlert'
import { DatabaseAccess } from '@/components/interfaces/Settings/Database/DatabaseSettings/DatabaseAccess'
import { DiskSizeConfiguration } from '@/components/interfaces/Settings/Database/DiskSizeConfiguration'
import { NetworkRestrictions } from '@/components/interfaces/Settings/Database/NetworkRestrictions/NetworkRestrictions'
import { PoolingModesModal } from '@/components/interfaces/Settings/Database/PoolingModesModal'
import { SettingsDatabaseEmptyStateLocal } from '@/components/interfaces/Settings/Database/SettingsDatabaseEmptyStateLocal'
import { SSLConfiguration } from '@/components/interfaces/Settings/Database/SSLConfiguration'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useIsAwsK8sCloudProvider } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM } from '@/lib/constants'

export const Route = createFileRoute('/project/$ref/database/settings')({
  component: DatabaseSettings,
  staticData: {
    databaseLayoutTitle: 'Settings',
  },
})

function DatabaseSettings() {
  const isAwsK8s = useIsAwsK8sCloudProvider()
  const isDiskConfigSupported = useIsDiskConfigurationSupported()
  const showNewDiskManagementUI = isDiskConfigSupported || isAwsK8s
  const { databaseNetworkRestrictions } = useIsFeatureEnabled(['database:network_restrictions'])
  const databaseLogsConfigurationEnabled = useFlag('databaseLogsConfiguration')
  // The token access rules table has too many columns for the narrow default width
  const isJitDbAccessEnabled = useIsJitDbAccessEnabled()
  const pageSize = isJitDbAccessEnabled ? 'default' : 'small'

  return (
    <>
      <PageHeader size={pageSize}>
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Database Settings</PageHeaderTitle>
            <PageHeaderDescription>
              Connections, security, and network configuration
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      {IS_PLATFORM ? (
        <>
          <PageContainer size={pageSize} className="flex flex-col gap-8 pb-12">
            <DatabaseReadOnlyAlert />
            <DatabaseAccess />
            <ConnectionPooling />
            <SSLConfiguration />
            {showNewDiskManagementUI ? (
              // This form is hidden if Disk and Compute form is enabled, new form is on ./settings/infrastructure
              <DiskManagementPanelForm />
            ) : (
              <DiskSizeConfiguration />
            )}
            {databaseNetworkRestrictions && <NetworkRestrictions />}
            {databaseLogsConfigurationEnabled && <ConnectionLogging />}
            <BannedIPs />
          </PageContainer>
          <PoolingModesModal />
        </>
      ) : (
        <PageContainer size="small" className="pb-12">
          <PageSection>
            <PageSectionContent className="space-y-4 md:space-y-8">
              <SettingsDatabaseEmptyStateLocal />
            </PageSectionContent>
          </PageSection>
        </PageContainer>
      )}
    </>
  )
}
