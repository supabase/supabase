import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { MarketplaceIndex } from '@/components/interfaces/Integrations/Marketplace/MarketplaceIndex'
import { searchString } from '@/lib/search-params'

// `type` and `source` are intentionally inherited as `searchString()` from `/project/$ref`
// because the global ConnectSheet also writes connection-string types and replica sources
// to those keys; `MarketplaceIndex` narrows them inside its own `useSearch` selectors.
const marketplaceSearchSchema = z.object({
  search: searchString(),
  category: searchString(),
})

export const Route = createFileRoute('/project/$ref/integrations/')({
  validateSearch: marketplaceSearchSchema,
  component: MarketplaceIndex,
})
