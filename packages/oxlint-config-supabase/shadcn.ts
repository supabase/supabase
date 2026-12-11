import { defineConfig } from 'oxlint'
import type { OxlintConfig } from 'oxlint'
import { shadcnPluginEntry } from 'oxlint-config-supabase/shared'
import type { SupabaseConfigOptions } from 'oxlint-config-supabase/shared'

export function createShadcnConfig(options: SupabaseConfigOptions = {}): OxlintConfig {
  const { extraIgnores = [], extraJsPlugins = [], extraRules = {}, overrides = [] } = options

  return defineConfig({
    plugins: [],
    categories: { correctness: 'off' },
    env: { browser: true, node: true, builtin: true },
    ignorePatterns: extraIgnores,
    jsPlugins: [shadcnPluginEntry, ...extraJsPlugins],
    settings: {
      shadcn: {
        componentImports: ['^ui(/|$)', '^ui-patterns(/|$)'],
      },
    },
    options: { reportUnusedDisableDirectives: 'warn' },
    rules: {
      'shadcn/no-unknown-classes': ['warn', { allow: ['not-prose'] }],
      // Transition lists name CSS properties, not design tokens.
      'shadcn/no-arbitrary-values': ['warn', { allow: ['layout', 'transition'] }],
      'shadcn/no-raw-colors': 'warn',
      ...extraRules,
    },
    overrides,
  })
}
