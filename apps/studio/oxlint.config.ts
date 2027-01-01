import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'oxlint'
import { createReactConfig } from 'oxlint-config-supabase/react'

const require = createRequire(import.meta.url)
const studioDir = dirname(fileURLToPath(import.meta.url))

// Analytics SQL wire boundary — see the block below for context. Shared so the
// API/route block can re-include it (flat config replaces, not merges, a rule's
// options when blocks overlap, so the later block must carry these forward).
const ANALYTICS_SQL_RESTRICTED_SYNTAX = [
  {
    selector:
      "CallExpression[callee.name=/^(post|get)$/][arguments.0.value='/platform/projects/{ref}/analytics/endpoints/logs.all']",
    message:
      'Do not call the analytics logs.all endpoint directly. Route through executeAnalyticsSql in @/data/logs/execute-analytics-sql so the SafeLogSqlFragment brand is enforced at compile time.',
  },
  {
    selector:
      "CallExpression[callee.name=/^(post|get)$/][arguments.0.value='/platform/projects/{ref}/analytics/endpoints/logs.all.otel']",
    message:
      'Do not call the analytics logs.all.otel endpoint directly. Route through executeAnalyticsSql in @/data/logs/execute-analytics-sql so the SafeLogSqlFragment brand is enforced at compile time.',
  },
]

// Ban constructing a Supabase client at module scope in API route files. The
// TanStack server imports the entire route tree at boot (loadEntries), so a
// module-scope createClient with an env var that's unset in that environment
// (e.g. SUPABASE_URL on platform) throws on import and 500s every route — a
// runtime-only failure that's painful to catch. Construct it lazily inside the
// handler instead (see lib/api/self-hosted-admin.ts).
const NO_MODULE_SCOPE_CREATE_CLIENT = {
  selector:
    ":matches(Program, ExportNamedDeclaration) > VariableDeclaration > VariableDeclarator > CallExpression[callee.name='createClient']",
  message:
    'Do not construct a Supabase client at module scope in API route files — the TanStack server evaluates every route module at boot, so a missing env var (e.g. SUPABASE_URL on platform) crashes every route. Construct it lazily inside the handler (see lib/api/self-hosted-admin.ts).',
}

const BASE_RESTRICTED_IMPORT_PATTERNS = [
  {
    group: ['nuqs', 'nuqs/**'],
    message:
      'nuqs has been removed from Studio. Declare URL search params with TanStack Router validateSearch (using @/lib/search-params) and use createQueryHooks(from) for editable state or useSearch for reads.',
  },
]

const ROUTE_RESTRICTED_IMPORT_PATHS = [
  {
    name: 'common',
    importNames: ['useParams'],
    message:
      'Do not import useParams from `common` inside route modules. Use `Route.useParams()` for route params and `Route.useSearch()` for search params.',
  },
  {
    name: 'common/hooks',
    importNames: ['useParams'],
    message:
      'Do not import useParams from `common/hooks` inside route modules. Use `Route.useParams()` for route params and `Route.useSearch()` for search params.',
  },
  {
    name: 'common/hooks/useParams',
    message:
      'Do not import useParams from `common/hooks/useParams` inside route modules. Use `Route.useParams()` for route params and `Route.useSearch()` for search params.',
  },
]

const BASE_RESTRICTED_IMPORT_PATHS = [
  {
    name: 'components/ui/DataTable/DataTableColumn/DataTableColumnHeader',
    message: 'Use TanStackTableHeadSort from ui-patterns/Table instead.',
  },
]

// Existing bypasses of the typed fetch wrappers.
const FETCH_TYPE_BYPASS_EXCEPTIONS = [
  // `@ts-ignore` on a typed fetch call
  'data/__templates/resource-query.ts',
  'data/__templates/resource-update-mutation.ts',
  'data/log-drains/delete-log-drain-mutation.ts',
  // untyped `fetchGet` / `fetchPost`
  'lib/api/self-hosted/auth-senders.ts',
  'lib/api/self-hosted/generate-types.ts',
]

const APPROVAL_GATE_MESSAGE =
  'Promote untrusted SQL through the `gate` that approvalGatedToolFromContract passes to execute.'
const TOOL_MODULE_RESTRICTED_IMPORT_PATHS = [
  {
    name: '@supabase/pg-meta',
    importNames: ['acceptUntrustedSql'],
    message: APPROVAL_GATE_MESSAGE,
  },
  {
    name: '@/data/logs/safe-analytics-sql',
    importNames: ['acceptUntrustedLogsSql'],
    message: APPROVAL_GATE_MESSAGE,
  },
]
// The gate itself is also off limits: only `approvalGatedToolFromContract` may hand it out.
const TOOL_MODULE_RESTRICTED_IMPORT_PATTERNS = [
  {
    group: ['**/approval-gate', './approval-gate'],
    importNames: ['approvalGate'],
    message: APPROVAL_GATE_MESSAGE,
  },
]

export default defineConfig(
  createReactConfig({
    extraIgnores: ['.next', 'next-env.d.ts', '.output', '.vercel'],
    extraJsPlugins: [
      { name: 'valtio', specifier: resolve(studioDir, 'scripts/oxlint-rules/valtio.cjs') },
      {
        name: 'react-hook-form',
        specifier: resolve(studioDir, 'scripts/oxlint-rules/react-hook-form.cjs'),
      },
      {
        name: 'react-google-translate',
        specifier: require.resolve('eslint-plugin-react-google-translate'),
      },
      { name: 'fga', specifier: resolve(studioDir, 'scripts/oxlint-rules/fga.cjs') },
    ],
    extraRules: {
      'supabase/lucide-icon-imports': 'error',
    },
    overrides: [
      {
        files: ['components/ui/PartnerIcon.tsx'],
        rules: { 'shadcn/no-raw-colors': 'off' },
      },
      {
        files: ['**/*.{js,jsx,mjs,ts,tsx,mts,cts}'],
        rules: {
          'react/no-unescaped-entities': 'off',
          'react/display-name': 'warn',
          'react/no-unstable-nested-components': 'warn',
          'react/jsx-key': 'error',
          'import/no-anonymous-default-export': 'error',
          'no-restricted-imports': [
            'error',
            {
              paths: BASE_RESTRICTED_IMPORT_PATHS,
              patterns: BASE_RESTRICTED_IMPORT_PATTERNS,
            },
          ],
          'supabase/no-re-export-all': 'error',
          'jsx-a11y/alt-text': 'warn',
          'jsx-a11y/role-has-required-aria-props': 'error',
          'jsx-a11y/aria-props': 'error',
          'jsx-a11y/aria-proptypes': 'error',
          'jsx-a11y/role-supports-aria-props': 'error',
          'jsx-a11y/anchor-has-content': 'error',
          'jsx-a11y/control-has-associated-label': [
            'warn',
            { controlComponents: ['Button', 'Switch'] },
          ],
          'jsx-a11y/label-has-associated-control': [
            'warn',
            { labelComponents: ['Label'], controlComponents: ['Input', 'Switch'] },
          ],
          'jsx-a11y/aria-role': 'error',
          'jsx-a11y/no-redundant-roles': 'error',
          'jsx-a11y/no-aria-hidden-on-focusable': 'error',
          'jsx-a11y/tabindex-no-positive': 'error',
          'jsx-a11y/anchor-is-valid': 'warn',
          'jsx-a11y/heading-has-content': 'error',
          'jsx-a11y/no-distracting-elements': 'error',
          'valtio/state-snapshot-rule': 'error',
          'valtio/avoid-this-in-proxy': 'error',
          'react-hook-form/destructuring-formstate': 'error',
          'react-hook-form/no-access-control': 'error',
          'react-hook-form/no-nested-object-setvalue': 'error',
          'react-hook-form/no-use-watch': 'error',
          'react-google-translate/no-conditional-text-nodes-with-siblings': 'error',
          'react-google-translate/no-return-text-nodes': 'error',
        },
      },
      {
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
          'fga/no-unguarded-migrating': 'warn',
          'fga/unguarded-by-design-reason': 'error',
          'fga/no-fetch-type-bypass': 'error',
        },
      },
      {
        files: ['**/*.test.ts', '**/*.test.tsx', ...FETCH_TYPE_BYPASS_EXCEPTIONS],
        rules: { 'fga/no-fetch-type-bypass': 'off' },
      },
      // Analytics SQL wire boundary: every call to a SQL-bearing analytics
      // endpoint (`logs.all` / `logs.all.otel`) must go through
      // `executeAnalyticsSql` so the `SafeLogSqlFragment` brand is enforced at the
      // type level. See .agents/skills/safe-sql-execution/SKILL.md.
      {
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
          'supabase/no-restricted-syntax': ['error', ...ANALYTICS_SQL_RESTRICTED_SYNTAX],
        },
      },
      {
        files: ['data/logs/execute-analytics-sql.ts'],
        rules: { 'supabase/no-restricted-syntax': 'off' },
      },
      {
        files: ['lib/ai/tools/*.server.ts'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              paths: [...BASE_RESTRICTED_IMPORT_PATHS, ...TOOL_MODULE_RESTRICTED_IMPORT_PATHS],
              patterns: [
                ...BASE_RESTRICTED_IMPORT_PATTERNS,
                ...TOOL_MODULE_RESTRICTED_IMPORT_PATTERNS,
              ],
            },
          ],
        },
      },
      // API route modules are eagerly imported by the TanStack server at boot, so
      // module-scope side effects there are especially dangerous. This block also
      // re-includes the base import restrictions and analytics selectors because
      // flat config replaces (not merges) a rule's options for overlapping files.
      {
        files: ['routes/**/*.ts', 'routes/**/*.tsx'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              paths: [...BASE_RESTRICTED_IMPORT_PATHS, ...ROUTE_RESTRICTED_IMPORT_PATHS],
              patterns: BASE_RESTRICTED_IMPORT_PATTERNS,
            },
          ],
          'supabase/no-restricted-syntax': [
            'error',
            ...ANALYTICS_SQL_RESTRICTED_SYNTAX,
            NO_MODULE_SCOPE_CREATE_CLIENT,
          ],
        },
      },
    ],
  })
)
