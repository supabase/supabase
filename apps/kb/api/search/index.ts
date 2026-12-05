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
function toSearchText(query: string): string {
  // a js stack frame or a postgres detail line. a search input removes line breaks, so this does not use them
  const trailer = query.search(
    /\s+(?:at\s+(?:async\s+|new\s+)?(?:\S+\s+\(\S+:\d+:\d+\)|\S+:\d+:\d+)|(?:DETAIL|HINT|CONTEXT|LINE \d+):)/
  )
  // the error class before the message, e.g. "Uncaught (in promise) AuthApiError:" or "ERROR:"
  const line = (trailer === -1 ? query : query.slice(0, trailer))
    .replace(/^(?:Uncaught (?:\(in promise\) )?)?(?:[\w.]*Error:\s*)+/i, '')
    .trim()
  // the fields of an error object pasted from a log: JSON, a logged JS object or a Python dict
  const message =
    query.match(/\bmessage['"]?\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/)?.[2]?.replace(/\\(.)/g, '$1') ??
    line
  const code = query.match(/\bcode['"]?\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/)?.[2]
  return code ? `${code} or ${message}` : message || query
}

function topScore(rows: { score: number }[] | null): number {
  return rows?.[0]?.score ?? 0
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

    const searchKb = (text: string) =>
      supabase().rpc('search_kb', { query_text: text, match_limit: limit })
    const text = toSearchText(query)
    const first = await searchKb(text)
    // postgres quotes the table and column names of the user, and they stop a strict match
    const withoutNames = text.replace(/\s*"[^"\s]*"/g, '').trim()
    // search_kb gives 2000 and more to strict and prefix matches only, so retry on looser matches
    const retry =
      !first.error && withoutNames !== text && topScore(first.data) < 2000
        ? await searchKb(withoutNames)
        : undefined
    const { data, error } =
      retry && !retry.error && topScore(retry.data) > topScore(first.data) ? retry : first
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
