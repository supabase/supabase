import { Config } from 'effect'

import { regenerateCommittedTypes, runMain } from './verify-production-types.mjs'

export const localSpecifications = Config.String('LOCAL_API_URL').pipe(
  Config.withDefault('http://localhost:8080'),
  Config.map((baseUrl) => [
    { name: 'api-v1', url: `${baseUrl}/api/v1-json` },
    { name: 'api-v2', url: `${baseUrl}/api/v2-json` },
    { name: 'platform', url: `${baseUrl}/api/platform-json` },
  ])
)

// Regenerates the committed API types from a locally running API.
export const generateLocalTypes = regenerateCommittedTypes(localSpecifications)

if (import.meta.main) runMain(generateLocalTypes)
