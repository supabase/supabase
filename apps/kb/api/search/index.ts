import * as Sentry from '@sentry/node'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { corsHeaders } from './_cors.js'
import type { Database, KbSearchResult } from './_types.js'

// `vercel dev` sets VERCEL_ENV to 'development'. Elsewhere, Sentry stays disabled without a DSN (tests).
const IS_DEV = process.env.VERCEL_ENV === 'development'

if (!IS_DEV) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.VERCEL_ENV,
  })
}

let client: SupabaseClient<Database> | undefined
function supabase() {
  client ??= createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } }
  )
  return client
}

/** Fetches the markdown export of a page (`<href>.md`); null if it can't be loaded. */
async function fetchContent(href: string): Promise<string | null> {
  try {
    const response = await fetch(`${href}.md`)
    if (!response.ok) {
      console.warn(`Failed to fetch kb content from ${href}.md: ${response.status}`)
      return null
    }
    return await response.text()
  } catch (error) {
    console.warn(`Failed to fetch kb content from ${href}.md:`, error)
    return null
  }
}

/** Turns a pasted error into the words an article has. Other queries do not change. */
const toSearchText = (rawQuery: string): string => {
  // no search needs more text, and the cap limits the regex work on hostile input
  const query = rawQuery.slice(0, 2000)
  // a js stack frame or a postgres detail line, matched without line breaks. a time such as 00:00:00 is not a frame
  const trailer = query.search(
    /\s+(?:at\s+(?:async\s+|new\s+)?(?:\S+(?:\s+\[as \S+\])?\s+\(\S*[A-Za-z/]\S*:\d+:\d+\)|\S*[A-Za-z/]\S*:\d+:\d+)|(?:DETAIL|HINT|CONTEXT|QUERY|STATEMENT|LINE \d+):)/
  )
  // the error class before the message, e.g. "Uncaught (in promise) AuthApiError:", "ERROR:" or "error: Uncaught"
  const line = (trailer === -1 ? query : query.slice(0, trailer))
    .replace(/^(?:(?:Uncaught(?: \(in promise\))?(?=\s+[\w.]*Error:)|[\w.]*Error:)\s*)+/i, '')
    .trim()
  // a leading sqlstate or postgrest code, e.g. "42P01: relation does not exist". a sqlstate always has a digit
  const lineCode = line.match(/^((?=[0-9A-Z]*\d)[0-9A-Z]{5}|PGRST\d{3}):\s*(.*)$/s)
  // an error object field from a log or an auth response. the second branch skips backslashes, so nothing backtracks
  const field = (name: string) =>
    query
      .match(new RegExp(String.raw`\b${name}['"]?\s*:\s*(['"])((?:\\.|(?!\1)[^\\])*)\1`))?.[2]
      ?.replace(/\\(.)/g, '$1')
  const code = field('(?:error_)?code') ?? lineCode?.[1]
  const message = field('(?:message|msg)') ?? lineCode?.[2] ?? line
  return code ? `${code} or ${message}` : message || query
}

const topScore = (rows: { score: number }[] | null): number => rows?.[0]?.score ?? 0

/** Searches the text of a pasted error, then without the user's quoted names when that finds a better match. */
const searchKb = async ({ query, limit }: { query: string; limit: number }) => {
  const run = (text: string) =>
    supabase().rpc('search_kb', { query_text: text, match_limit: limit })
  const text = toSearchText(query)
  const first = await run(text)
  // postgres quotes the table and column names of the user, and they stop a strict match
  const withoutNames = text.replace(/\s*"[^"\s]*"/g, '').trim()
  // strict matches score 3000 and more. fewer than 3 other words is a person's search, so its quotes stay
  if (
    first.error ||
    topScore(first.data) >= 3000 ||
    withoutNames === text ||
    withoutNames.split(/\s+/).length < 3
  )
    return first
  const retry = await run(withoutNames)
  if (retry.error) console.warn('Error running the kb search retry:', retry.error)
  return !retry.error && topScore(retry.data) > topScore(first.data) ? retry : first
}

export function OPTIONS() {
  return new Response(null, { headers: corsHeaders })
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')?.trim()
    const limit = Number(searchParams.get('limit')) || 10
    const includeContent = searchParams.get('content') === 'true'
    if (!query)
      return Response.json({ error: 'Missing q parameter' }, { status: 400, headers: corsHeaders })

    const { data, error } = await searchKb({ query, limit })
    if (error) {
      console.error('Error running kb search:', error)
      Sentry.captureException(new Error(error.message), {
        tags: { route: 'kb-search' },
        extra: { query, limit, error },
      })
      // the function can be frozen as soon as it responds, so send the event first
      await Sentry.flush(2000)
      return Response.json(
        { error: 'There was an error processing your request' },
        { status: 500, headers: corsHeaders }
      )
    }

    let results: KbSearchResult[] = data.map((row) => ({
      title: row.page_title,
      // slugs keep the case of the content file, same as the pages and their markdown exports
      href: `https://supabase.com/${row.slug}`,
      heading: row.heading,
      headingLevel: row.heading_level,
      headingPath: row.heading_path,
      excerpt: row.excerpt,
      score: row.score,
    }))

    if (includeContent) {
      results = await Promise.all(
        results.map(async (result) => ({ ...result, content: await fetchContent(result.href) }))
      )
    }

    return Response.json(results, {
      headers: {
        ...corsHeaders,
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=300',
      },
    })
  } catch (error) {
    console.error('Error handling kb search request:', error)
    Sentry.captureException(error, { tags: { route: 'kb-search' } })
    await Sentry.flush(2000)
    return Response.json(
      { error: 'There was an error processing your request' },
      { status: 500, headers: corsHeaders }
    )
  }
}
