import { createFileRoute } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import { TableList } from '@/components/interfaces/Database/Tables/TableList'
import { DeleteConfirmationDialogs } from '@/components/interfaces/TableGridEditor/DeleteConfirmationDialogs'
import { SidePanelEditor } from '@/components/interfaces/TableGridEditor/SidePanelEditor/SidePanelEditor'
import { useTableActions } from '@/components/interfaces/TableGridEditor/useTableActions'
import { AutoEnableRLSNotice } from '@/components/ui/AutoEnableRLSNotice'
import { DocsButton } from '@/components/ui/DocsButton'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { DOCS_URL } from '@/lib/constants'
import { searchEnum, searchInt, searchString } from '@/lib/search-params'
import { useTableEditorStateSnapshot } from '@/state/table-editor'

const databaseTablesSearchSchema = z.object({
  search: searchString(),
  partitionsOf: searchInt(undefined, { min: 1 }),
  create: searchEnum(['table']),
})

export const Route = createFileRoute('/project/$ref/database/tables/')({
  validateSearch: databaseTablesSearchSchema,
  component: DatabaseTables,
  staticData: {
    databaseLayoutTitle: 'Tables',
  },
})

function DatabaseTables() {
  const { ref: projectRef } = Route.useParams()
  const snap = useTableEditorStateSnapshot()
  const { editTable, duplicateTable, deleteTable } = useTableActions()

  const [isAutoEnableRLSMinimized] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.RLS_EVENT_TRIGGER_BANNER_DISMISSED(projectRef),
    false
  )

  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Database Tables</PageHeaderTitle>
          </PageHeaderSummary>

          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/database/tables`} />
            {isAutoEnableRLSMinimized && <AutoEnableRLSNotice iconOnly />}
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="default">
        <PageSection>
          {!isAutoEnableRLSMinimized && <AutoEnableRLSNotice />}

          <PageSectionContent>
            <TableList
              onAddTable={snap.onAddTable}
              onEditTable={(table) => editTable(table.id)}
              onDeleteTable={(table) => deleteTable(table.id)}
              onDuplicateTable={(table) => duplicateTable(table.id)}
            />
          </PageSectionContent>
        </PageSection>
      </PageContainer>

      <DeleteConfirmationDialogs />
      <SidePanelEditor includeColumns />
    </>
  )
}
