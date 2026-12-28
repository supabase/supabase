import {
  productionSpecifications,
  regenerateCommittedTypes,
  runMain,
} from './verify-production-types.mjs'

// Regenerates the committed API types directly from the production OpenAPI specifications,
// bypassing the need for a running local API (unlike `codegen`, which reads from localhost).
export const generateProductionTypes = regenerateCommittedTypes(productionSpecifications)

if (import.meta.main) runMain(generateProductionTypes)
