import { createFileRoute } from '@tanstack/react-router'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { z } from 'zod'

import { Addons } from '@/components/interfaces/Settings/Addons/Addons'
import { searchEnum } from '@/lib/search-params'
import { ADDONS_PANEL_KEYS_ARRAY } from '@/state/addons-page'

const addonsSearchSchema = z.object({
  panel: searchEnum(ADDONS_PANEL_KEYS_ARRAY),
})

export const Route = createFileRoute('/project/$ref/settings/addons')({
  validateSearch: addonsSearchSchema,
  component: ProjectAddons,
  staticData: { settingsLayoutTitle: 'Add-ons' },
})

function ProjectAddons() {
  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Add-ons</PageHeaderTitle>
            <PageHeaderDescription>Level up your project with add-ons</PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <Addons />
    </>
  )
}
