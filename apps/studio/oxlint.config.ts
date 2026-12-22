import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type OxlintConfig, type OxlintOverride } from 'oxlint'
import { createReactConfig } from 'oxlint-config-supabase/react'
import ultraciteAntiSlop from 'ultracite/oxlint/anti-slop'
import ultraciteCore from 'ultracite/oxlint/core'
import ultraciteReact from 'ultracite/oxlint/react'
import ultraciteShadcn from 'ultracite/oxlint/shadcn'
import ultraciteTanstack from 'ultracite/oxlint/tanstack'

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

const supabaseStudioConfig = createReactConfig({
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
            patterns: TOOL_MODULE_RESTRICTED_IMPORT_PATTERNS,
          },
        ],
      },
    },
    // API route modules are eagerly imported by the TanStack server at boot, so
    // module-scope side effects there are especially dangerous. This block also
    // re-includes the analytics selectors because flat config replaces (not
    // merges) a rule's options for overlapping files.
    {
      files: ['routes/**/*.ts', 'routes/**/*.tsx'],
      rules: {
        'supabase/no-restricted-syntax': [
          'error',
          ...ANALYTICS_SQL_RESTRICTED_SYNTAX,
          NO_MODULE_SCOPE_CREATE_CLIENT,
        ],
      },
    },
  ],
})

// Supabase registers shadcn once. Studio's components/ui contains composites, so
// the preset's exemption for primitive implementations doesn't apply here.
const ultraciteShadcnRules = { rules: ultraciteShadcn.rules }

const ultraciteRuleOverrides: OxlintConfig['rules'] = {
  // These warnings are capped by scripts/ratchet-rules.json while existing violations are fixed.
  'anti-slop/no-array-filter-map': 'warn',
  'anti-slop/no-chained-type-assertions': 'warn',
  'anti-slop/no-conditional-empty-object-spread': 'warn',
  'anti-slop/no-object-parameters': 'warn',
  'anti-slop/no-reduce-accumulator-copy': 'warn',
  'anti-slop/no-reflect-get': 'warn',
  'anti-slop/no-unknown-returns': 'warn',
  'anti-slop/no-unknown-type-aliases': 'warn',
  'array-callback-return': 'warn',
  'import/no-duplicates': 'warn',
  'no-async-promise-executor': 'warn',
  'no-constant-condition': 'warn',
  'no-fallthrough': 'warn',
  'no-promise-executor-return': 'warn',
  'no-unmodified-loop-condition': ['warn', { checkConditionalExpressions: true }],
  'no-unreachable': 'warn',
  'no-unsafe-optional-chaining': 'warn',
  'oxc/const-comparisons': 'warn',
  'oxc/no-accumulating-spread': 'warn',
  'preserve-caught-error': 'warn',
  'promise/no-multiple-resolved': 'warn',
  'react/button-has-type': 'warn',
  'react/jsx-no-constructed-context-values': 'warn',
  'react/no-object-type-as-default-prop': 'warn',
  'shadcn/no-inline-styles': 'warn',
  'typescript/no-non-null-asserted-optional-chain': 'warn',

  // Studio doesn't use React Compiler. The shared config disables the other compiler rules.
  'react/capitalized-calls': 'off',
  'react/exhaustive-effect-dependencies': 'off',
  'react/hooks': 'off',
  'react/invariant': 'off',
  'react/memo-dependencies': 'off',
  'react/rule-suppression': 'off',
  'react/syntax': 'off',
  'react/todo': 'off',
  'react/void-use-memo': 'off',

  // Preserve Studio's component naming, type guards, class overrides, and formatting conventions.
  'anti-slop/no-runtime-typeof': 'off',
  'anti-slop/no-shape-in-symbol-names': 'off',
  // Studio uses `unknown` at input-validation and error-classification boundaries.
  'anti-slop/no-unknown-parameters': 'off',
  'anti-slop/require-readable-spacing': 'off',
  'anti-slop/require-safety-comment-for-type-assertion': 'off',
  'arrow-body-style': 'off',
  curly: 'off',
  'func-style': 'off',
  'import/consistent-type-specifier-style': 'off',
  'react/jsx-handler-names': 'off',
  'shadcn/no-restyle': 'off',
  // Studio passes shared class constants like InlineLinkClassName, CVA variant helpers,
  // and TanStack Table columnDef.meta classes.
  'shadcn/require-static-classes': 'off',
  'typescript/array-type': 'off',
  'typescript/consistent-type-definitions': 'off',
  'typescript/consistent-type-imports': 'off',
  'unicorn/filename-case': 'off',

  // These have existing violations. Enable them incrementally with a ratchet baseline.
  'anti-slop/no-known-value-widening': 'off',
  'anti-slop/no-unsafe-dictionary-type': 'off',
  'class-methods-use-this': 'off',
  complexity: 'off',
  'default-case': 'off',
  'default-param-last': 'off',
  eqeqeq: 'off',
  'func-names': 'off',
  'guard-for-in': 'off',
  'import/no-cycle': 'off',
  'import/no-mutable-exports': 'off',
  'import/no-named-as-default': 'off',
  'import/no-named-as-default-member': 'off',
  'jsdoc/check-tag-names': 'off',
  'jsdoc/empty-tags': 'off',
  'jsdoc/no-defaults': 'off',
  'jsdoc/require-param-description': 'off',
  'jsdoc/require-returns-description': 'off',
  'jsdoc/require-throws-description': 'off',
  'jsdoc/require-throws-type': 'off',
  'jsx-a11y/anchor-ambiguous-text': 'off',
  'jsx-a11y/click-events-have-key-events': 'off',
  'jsx-a11y/media-has-caption': 'off',
  'jsx-a11y/mouse-events-have-key-events': 'off',
  'jsx-a11y/no-noninteractive-element-interactions': 'off',
  'jsx-a11y/no-noninteractive-tabindex': 'off',
  'jsx-a11y/no-static-element-interactions': 'off',
  'jsx-a11y/prefer-tag-over-role': 'off',
  'logical-assignment-operators': 'off',
  'max-classes-per-file': 'off',
  'no-alert': 'off',
  'no-array-constructor': 'off',
  'no-await-in-loop': 'off',
  'no-bitwise': 'off',
  'no-case-declarations': 'off',
  'no-div-regex': 'off',
  'no-else-return': 'off',
  'no-empty': 'off',
  'no-empty-function': 'off',
  'no-empty-pattern': 'off',
  'no-eq-null': 'off',
  'no-extra-boolean-cast': 'off',
  'no-inline-comments': 'off',
  'no-inner-declarations': 'off',
  'no-irregular-whitespace': 'off',
  'no-lone-blocks': 'off',
  'no-lonely-if': 'off',
  'no-loop-func': 'off',
  'no-nested-ternary': 'off',
  'no-param-reassign': 'off',
  'no-plusplus': 'off',
  'no-prototype-builtins': 'off',
  'no-redeclare': 'off',
  'no-script-url': 'off',
  'no-shadow': 'off',
  'no-unneeded-ternary': 'off',
  'no-unused-expressions': 'off',
  'no-unused-vars': 'off',
  'no-use-before-define': 'off',
  'no-useless-catch': 'off',
  'no-useless-computed-key': 'off',
  'no-useless-escape': 'off',
  'no-useless-rename': 'off',
  'no-useless-return': 'off',
  'no-var': 'off',
  'no-void': 'off',
  'no-warning-comments': 'off',
  'node/callback-return': 'off',
  'object-shorthand': 'off',
  'one-var': 'off',
  'operator-assignment': 'off',
  'oxc/branches-sharing-code': 'off',
  'oxc/no-barrel-file': 'off',
  'prefer-arrow-callback': 'off',
  'prefer-const': 'off',
  'prefer-destructuring': 'off',
  'prefer-exponentiation-operator': 'off',
  'prefer-named-capture-group': 'off',
  'prefer-object-has-own': 'off',
  'prefer-regex-literals': 'off',
  'prefer-template': 'off',
  'promise/always-return': 'off',
  'promise/avoid-new': 'off',
  'promise/catch-or-return': 'off',
  'promise/no-nesting': 'off',
  'promise/no-promise-in-callback': 'off',
  'promise/prefer-await-to-callbacks': 'off',
  'promise/prefer-catch': 'off',
  radix: 'off',
  'react/hook-use-state': 'off',
  'react/jsx-curly-brace-presence': 'off',
  'react/jsx-fragments': 'off',
  'react/jsx-no-useless-fragment': 'off',
  'react/jsx-pascal-case': 'off',
  'react/no-clone-element': 'off',
  'react/no-danger': 'off',
  'react/no-deriving-state-in-effects': 'off',
  'react/no-react-children': 'off',
  'react/self-closing-comp': 'off',
  'require-await': 'off',
  'require-unicode-regexp': 'off',
  'symbol-description': 'off',
  'typescript/ban-ts-comment': 'off',
  'typescript/ban-types': 'off',
  'typescript/method-signature-style': 'off',
  'typescript/no-dynamic-delete': 'off',
  'typescript/no-empty-interface': 'off',
  'typescript/no-empty-object-type': 'off',
  'typescript/no-import-type-side-effects': 'off',
  'typescript/no-inferrable-types': 'off',
  'typescript/no-invalid-void-type': 'off',
  'typescript/no-namespace': 'off',
  'typescript/no-non-null-assertion': 'off',
  'typescript/no-wrapper-object-types': 'off',
  'typescript/parameter-properties': 'off',
  'typescript/prefer-for-of': 'off',
  'typescript/prefer-function-type': 'off',
  'typescript/prefer-literal-enum-member': 'off',
  'typescript/prefer-ts-expect-error': 'off',
  'typescript/unified-signatures': 'off',
  'unicorn/catch-error-name': 'off',
  'unicorn/consistent-assert': 'off',
  'unicorn/consistent-existence-index-check': 'off',
  'unicorn/consistent-function-scoping': 'off',
  'unicorn/custom-error-definition': 'off',
  'unicorn/empty-brace-spaces': 'off',
  'unicorn/explicit-timer-delay': 'off',
  'unicorn/import-style': 'off',
  'unicorn/new-for-builtins': 'off',
  'unicorn/no-abusive-eslint-disable': 'off',
  'unicorn/no-array-fill-with-reference-type': 'off',
  'unicorn/no-array-for-each': 'off',
  'unicorn/no-array-reduce': 'off',
  'unicorn/no-array-reverse': 'off',
  'unicorn/no-array-sort': 'off',
  'unicorn/no-await-expression-member': 'off',
  'unicorn/no-instanceof-builtins': 'off',
  'unicorn/no-length-as-slice-end': 'off',
  'unicorn/no-lonely-if': 'off',
  'unicorn/no-negated-condition': 'off',
  'unicorn/no-new-array': 'off',
  'unicorn/no-object-as-default-parameter': 'off',
  'unicorn/no-single-promise-in-promise-methods': 'off',
  'unicorn/no-typeof-undefined': 'off',
  'unicorn/no-unnecessary-slice-end': 'off',
  'unicorn/no-unreadable-array-destructuring': 'off',
  'unicorn/no-useless-collection-argument': 'off',
  'unicorn/no-useless-fallback-in-spread': 'off',
  'unicorn/no-useless-promise-resolve-reject': 'off',
  'unicorn/no-useless-spread': 'off',
  'unicorn/no-useless-switch-case': 'off',
  'unicorn/no-useless-undefined': 'off',
  'unicorn/no-zero-fractions': 'off',
  'unicorn/numeric-separators-style': 'off',
  'unicorn/prefer-add-event-listener': 'off',
  'unicorn/prefer-array-find': 'off',
  'unicorn/prefer-array-flat': 'off',
  'unicorn/prefer-array-flat-map': 'off',
  'unicorn/prefer-array-index-of': 'off',
  'unicorn/prefer-array-some': 'off',
  'unicorn/prefer-at': 'off',
  'unicorn/prefer-code-point': 'off',
  'unicorn/prefer-date-now': 'off',
  'unicorn/prefer-default-parameters': 'off',
  'unicorn/prefer-dom-node-append': 'off',
  'unicorn/prefer-dom-node-dataset': 'off',
  'unicorn/prefer-dom-node-remove': 'off',
  'unicorn/prefer-export-from': 'off',
  'unicorn/prefer-import-meta-properties': 'off',
  'unicorn/prefer-includes': 'off',
  'unicorn/prefer-logical-operator-over-ternary': 'off',
  'unicorn/prefer-math-min-max': 'off',
  'unicorn/prefer-math-trunc': 'off',
  'unicorn/prefer-modern-dom-apis': 'off',
  'unicorn/prefer-module': 'off',
  'unicorn/prefer-native-coercion-functions': 'off',
  'unicorn/prefer-negative-index': 'off',
  'unicorn/prefer-node-protocol': 'off',
  'unicorn/prefer-number-coercion': 'off',
  'unicorn/prefer-number-properties': 'off',
  'unicorn/prefer-object-from-entries': 'off',
  'unicorn/prefer-optional-catch-binding': 'off',
  'unicorn/prefer-query-selector': 'off',
  'unicorn/prefer-regexp-test': 'off',
  'unicorn/prefer-response-static-json': 'off',
  'unicorn/prefer-set-has': 'off',
  'unicorn/prefer-single-call': 'off',
  'unicorn/prefer-spread': 'off',
  'unicorn/prefer-string-replace-all': 'off',
  'unicorn/prefer-string-slice': 'off',
  'unicorn/prefer-string-starts-ends-with': 'off',
  'unicorn/prefer-structured-clone': 'off',
  'unicorn/prefer-ternary': 'off',
  'unicorn/prefer-type-error': 'off',
  'unicorn/require-array-join-separator': 'off',
  'unicorn/require-number-to-fixed-digits-argument': 'off',
  'unicorn/switch-case-braces': 'off',
  'unicorn/text-encoding-identifier-case': 'off',
  'unicorn/throw-new-error': 'off',
  'vars-on-top': 'off',
}

const ultraciteFileOverrides: OxlintOverride[] = [
  {
    // Test doubles and intentionally invalid inputs exercise failure paths.
    files: ['**/*.test.{ts,tsx,js,jsx}', 'tests/vitestSetup.ts'],
    rules: {
      'anti-slop/no-module-mocking': 'off',
      'no-template-curly-in-string': 'off',
      'no-throw-literal': 'off',
      'promise/param-names': 'off',
      'typescript/prefer-as-const': 'off',
      'unicorn/error-message': 'off',
      'unicorn/relative-url-style': 'off',
    },
  },
  {
    // @react-pdf/renderer requires style objects and doesn't support Tailwind classes.
    files: ['components/interfaces/Explorer/NotebookPdf/**'],
    rules: { 'shadcn/no-inline-styles': 'off' },
  },
]

export default defineConfig({
  ...supabaseStudioConfig,
  extends: [
    ultraciteCore,
    ultraciteReact,
    ultraciteTanstack,
    ultraciteAntiSlop,
    ultraciteShadcnRules,
  ],
  rules: { ...ultraciteRuleOverrides, ...supabaseStudioConfig.rules },
  overrides: [...(supabaseStudioConfig.overrides ?? []), ...ultraciteFileOverrides],
})
