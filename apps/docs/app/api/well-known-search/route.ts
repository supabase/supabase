import * as Sentry from '@sentry/nextjs'
import { NextRequest } from 'next/server'

import { BASE_PATH } from '~/lib/constants'
import { MARKDOWN_CONTENT_TYPE } from '~/lib/md-alternates'
import { GET as searchV2 } from '../search_v2/route'
import { corsHeaders } from './cors'

export const runtime = 'edge'

// docs_search_v2 scores are tiered: strict matches are 3000-3999 and lower tiers are below that.
// Dividing by the next band boundary keeps the tier ordering and maps the scale onto 0-1.
const MAX_SEARCH_SCORE = 4000

type SearchRow = {
  slug: string
  page_title: string
  excerpt?: string | null
  score: number
  content?: string | null
}

const USAGE = `# Supabase docs search

Search the Supabase documentation. Returns ranked results as markdown.

## Parameters

- \`q\` (required): the search query.
- \`limit\` (optional): the maximum number of results.
- \`content=true\` (optional): inline each page's markdown in its result.

## Example

https://supabase.com/.well-known/search?q=auth
`

const markdownHeaders = { ...corsHeaders, 'Content-Type': MARKDOWN_CONTENT_TYPE }

function formatScore(score: number) {
  return Math.min(1, Math.max(0, score / MAX_SEARCH_SCORE)).toFixed(3)
}

function formatResult(row: SearchRow) {
  const path = row.slug ? `${BASE_PATH}/${row.slug}` : BASE_PATH
  const description = row.excerpt?.replace(/\s+/g, ' ').trim()

  return [
    `## ${path} (score: ${formatScore(row.score)})`,
    `# ${row.page_title}`,
    description,
    row.content?.trim(),
    '---',
  ]
    .filter(Boolean)
    .join('\n\n')
}

function formatSearchResults(rows: SearchRow[]) {
  const body = rows.length ? rows.map(formatResult) : ['No results found.']
  return ['# Search results', ...body].join('\n\n') + '\n'
}

export async function OPTIONS() {
  return new Response(null, { headers: corsHeaders })
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // A bare request is discovery (e.g. a crawler following ard.json), so describe the endpoint.
    if (!searchParams.get('q')?.trim()) {
      return new Response(USAGE, { headers: markdownHeaders })
    }

    // Only forward what was provided, so search_v2 keeps owning the defaults (e.g. limit).
    const upstreamUrl = new URL(`${BASE_PATH}/api/search_v2`, request.url)
    for (const key of ['q', 'limit']) {
      const value = searchParams.get(key)
      if (value !== null) upstreamUrl.searchParams.set(key, value)
    }
    if (searchParams.get('content') === 'true') upstreamUrl.searchParams.set('content', 'true')

    const response = await searchV2(new NextRequest(upstreamUrl))

    if (!response.ok) {
      return Response.json(await response.json(), { status: response.status, headers: corsHeaders })
    }

    const rows = (await response.json()) as SearchRow[]
    return new Response(formatSearchResults(rows), { headers: markdownHeaders })
  } catch (error) {
    console.error('Error handling docs well-known search request:', error)
    Sentry.captureException(error, { tags: { route: 'well-known-search' } })
    return Response.json(
      { error: 'There was an error processing your request' },
      { status: 500, headers: corsHeaders }
    )
  }
}
