import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { McpSecrets } from '@/components/interfaces/MCP/Secrets/McpSecrets'
import { withAuth } from '@/hooks/misc/withAuth'
import { buildStudioPageTitle } from '@/lib/page-title'
import { searchString } from '@/lib/search-params'

const mcpSecretsSearchSchema = z.object({
  ref: searchString(),
  name: searchString(),
  i: searchString(),
  state: searchString(),
})

export const Route = createFileRoute('/mcp/secrets')({
  validateSearch: mcpSecretsSearchSchema,
  component: McpSecretsRoute,
})

function McpSecretsRoute() {
  return <McpSecretsPageWithAuth />
}

const PAGE_TITLE = buildStudioPageTitle({ section: 'Store an API key', brand: 'Supabase' })

function McpSecretsPage() {
  return (
    <>
      <title>{PAGE_TITLE}</title>
      <McpSecrets />
    </>
  )
}

const McpSecretsPageWithAuth = withAuth(McpSecretsPage)
