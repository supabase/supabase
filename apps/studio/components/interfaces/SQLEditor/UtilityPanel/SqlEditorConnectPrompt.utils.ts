import { TABLE_EVENT_ACTIONS } from 'common/telemetry-constants'

import { sqlEventParser } from '@/lib/sql-event-parser'

const PLAIN_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/
const UNCOUNTED_CREATION_FORMS = /CREATE\s+TEMP(?:ORARY)?\s+TABLE|\bINTO\b/gi

/**
 * Tables a run created that an app can reach through the Data API by default: `public` only,
 * and no temporary tables, which exist only in the session that created them.
 * `INTO` is removed before parsing because the parser reads `SELECT ... INTO` as a creation, and
 * that pattern also matches CTE inserts and string literals.
 * Names that are not plain identifiers are dropped because they end up inside a prompt for an
 * AI tool, where arbitrary quoted text would read as instructions.
 */
export function getCreatedPublicTables(sql: string): string[] {
  const tableNames = sqlEventParser
    .getTableEvents(sql.replace(UNCOUNTED_CREATION_FORMS, ''))
    .filter((event) => event.type === TABLE_EVENT_ACTIONS.TableCreated)
    .filter((event) => (event.schema ?? 'public').toLowerCase() === 'public')
    .flatMap((event) => event.tableName ?? [])
    .filter((tableName) => PLAIN_IDENTIFIER.test(tableName))

  return [...new Set(tableNames)]
}

type ConnectPromptDetails = {
  projectUrl: string
  publishableKey: string
  tables: readonly string[]
}

export function buildConnectPrompt({
  projectUrl,
  publishableKey,
  tables,
}: ConnectPromptDetails): string {
  const qualifiedTables = tables.map((table) => `\`public.${table}\``)
  const tableNameLiterals = tables.map((table) => `'${table.toLowerCase()}'`)

  return `Connect my app to my Supabase project and make it read from the database. Tell me your plan and wait for my go-ahead before you change my files or my database.

Project details (none of these are secrets):
- SUPABASE_URL: ${projectUrl}
- SUPABASE_PUBLISHABLE_KEY: ${publishableKey}
- Tables I just created: ${qualifiedTables.join(', ')}

Do this:
1. Before you connect anything, check Row Level Security on the tables above. If you can query my database yourself, run the SQL below. If you cannot, ask me to run it in the Supabase SQL Editor and paste the result.
   select tablename, rowsecurity from pg_tables where schemaname = 'public' and lower(tablename) in (${tableNameLiterals.join(', ')});
   If rowsecurity is false for a table, stop and tell me: without Row Level Security, anyone who has the publishable key may be able to read and change every row in it. Ask me who should have access, then show me SQL that enables Row Level Security and adds policies for only them. Continue once I have run it, or once I tell you the data is public.
2. Install the Supabase client library for my app's language and create a client with the URL and key above. Keep them in environment variables.
3. Add one query that reads from ${qualifiedTables[0]} and run it. Postgres lowercases unquoted names, so if the table is not found, try the name in lowercase.
4. An empty result is fine: the table is new. If the query returns a permission error, the table is missing a grant or a Row Level Security policy for the role my app uses. Ask me who should be able to read the table, then show me SQL that gives only them access. Do not disable Row Level Security or allow public reads unless I tell you the data is public.
5. Tell me what you changed and show me the query result.

Do not ask me for my database password or a secret key.`
}
