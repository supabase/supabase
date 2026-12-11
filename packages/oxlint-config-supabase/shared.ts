import { fileURLToPath } from 'node:url'
import { defineConfig } from 'oxlint'
import type { ExternalPluginEntry, OxlintConfig, OxlintOverride } from 'oxlint'

export interface SupabaseConfigOptions {
  extraIgnores?: string[]
  extraJsPlugins?: ExternalPluginEntry[]
  extraRules?: OxlintConfig['rules']
  overrides?: OxlintOverride[]
}

export const PLUGIN_FILES = ['**/*.{js,jsx,mjs,ts,tsx,mts,cts}']

export const pluginPath = fileURLToPath(new URL('./plugin.cjs', import.meta.url))
export const shadcnPluginEntry: ExternalPluginEntry = {
  name: 'shadcn',
  specifier: fileURLToPath(new URL('./plugins/shadcn.cjs', import.meta.url)),
}

// Re-exported through package-local `.cjs` entrypoints so consumer configs never leak resolved
// `node_modules/.pnpm/...` paths (which keeps Knip clean without per-app ignore lists).
const sharedJsPlugins: ExternalPluginEntry[] = [
  { name: 'supabase', specifier: pluginPath },
  shadcnPluginEntry,
  {
    name: '@tanstack/query',
    specifier: fileURLToPath(new URL('./plugins/tanstack-query.cjs', import.meta.url)),
  },
  {
    name: 'turbo',
    specifier: fileURLToPath(new URL('./plugins/turbo.cjs', import.meta.url)),
  },
]

export const compilerRulesOff: NonNullable<OxlintConfig['rules']> = {
  'react/static-components': 'off',
  'react/use-memo': 'off',
  'react/preserve-manual-memoization': 'off',
  'react/incompatible-library': 'off',
  'react/immutability': 'off',
  'react/globals': 'off',
  'react/refs': 'off',
  'react/set-state-in-effect': 'off',
  'react/error-boundaries': 'off',
  'react/purity': 'off',
  'react/set-state-in-render': 'off',
  'react/unsupported-syntax': 'off',
}

export const noRestrictedExportsIgnorePatterns = [
  'pages/**/*.ts',
  'app/**/*.ts',
  'pages/**/*.tsx',
  'app/**/*.tsx',
  'components/interfaces/**/content/**/content.tsx',
  'vitest.config.ts',
  'postcss.config.js',
  'postcss.config.cjs',
  'velite.config.js',
  'oxlint.config.ts',
]

export function createSharedConfig(options: SupabaseConfigOptions = {}): OxlintConfig {
  const { extraIgnores = [], extraJsPlugins = [], extraRules = {}, overrides = [] } = options

  return defineConfig({
    plugins: ['typescript', 'react', 'import', 'jsx-a11y'],
    categories: { correctness: 'off' },
    env: { browser: true, node: true, builtin: true },
    ignorePatterns: ['dist', 'public', '**/*.mts', '**/*.cts', ...extraIgnores],
    jsPlugins: [...sharedJsPlugins, ...extraJsPlugins],
    settings: {
      shadcn: {
        componentImports: ['^ui(/|$)', '^ui-patterns(/|$)'],
      },
    },
    options: { reportUnusedDisableDirectives: 'warn' },
    rules: {
      'turbo/no-undeclared-env-vars': 'error',
      'shadcn/no-unknown-classes': ['warn', { allow: ['not-prose'] }],
      // Transition lists name CSS properties, not design tokens.
      'shadcn/no-arbitrary-values': ['warn', { allow: ['layout', 'transition'] }],
      'shadcn/no-raw-colors': 'warn',
      '@tanstack/query/exhaustive-deps': [
        'warn',
        // Grants and connection strings do not affect the returned data.
        { allowlist: { variables: ['grant', 'connectionString'] } },
      ],
      '@tanstack/query/no-rest-destructuring': 'warn',
      '@tanstack/query/stable-query-client': 'error',
      '@tanstack/query/no-unstable-deps': 'error',
      '@tanstack/query/infinite-query-property-order': 'error',
      '@tanstack/query/no-void-query-fn': 'error',
      '@tanstack/query/mutation-property-order': 'error',
      'no-restricted-exports': ['warn', { restrictDefaultExports: { direct: true } }],
      'import/no-anonymous-default-export': 'warn',
      'react/jsx-key': 'off',
      'no-restricted-imports': [
        'warn',
        {
          name: 'react-data-grid',
          message: 'Please use @tanstack/react-table instead.',
        },
        {
          name: 'react-contexify',
          message: 'Please use ContextMenu from the ui package instead.',
        },
      ],
      ...compilerRulesOff,
      ...extraRules,
    },
    overrides: [
      {
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
          'typescript/no-explicit-any': 'warn',
          'supabase/no-await-before-copy-to-clipboard': 'error',
          'supabase/require-explicit-tabindex': 'error',
        },
      },
      {
        files: noRestrictedExportsIgnorePatterns,
        rules: { 'no-restricted-exports': 'off' },
      },
      ...overrides,
    ],
  })
}
