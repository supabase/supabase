import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { MarketplaceDetail } from '@/components/interfaces/Integrations/Marketplace/MarketplaceDetail'
import { searchBoolean, searchString } from '@/lib/search-params'

const integrationDetailSearchSchema = z.object({
  search: searchString(),
  new: searchBoolean(),
  edit: searchString(),
  delete: searchString(),
  page: searchString(),
  resource: searchString(),
  rpc: searchString(),
})

export const Route = createFileRoute('/project/$ref/integrations/$id/$pageId/')({
  validateSearch: integrationDetailSearchSchema,
  component: MarketplaceDetail,
})
