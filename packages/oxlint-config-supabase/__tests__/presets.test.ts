import { createRequire } from 'node:module'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { createNextConfig } from '../next'
import { createReactConfig } from '../react'
import { createShadcnConfig } from '../shadcn'
import { compilerRulesOff, noRestrictedExportsIgnorePatterns, pluginPath } from '../shared'

const require = createRequire(import.meta.url)

describe('oxlint-config-supabase presets', () => {
  it('keeps shared settings and options at the root', () => {
    const config = createReactConfig()

    expect(config.categories).toEqual({ correctness: 'off' })
    expect(config.env).toEqual({ browser: true, node: true, builtin: true })
    expect(config.options).toEqual({ reportUnusedDisableDirectives: 'warn' })
    expect(config.globals).toBeUndefined()
    expect(config.settings).toEqual({
      shadcn: { componentImports: ['^ui(/|$)', '^ui-patterns(/|$)'] },
    })
    expect(config.rules?.['shadcn/no-unknown-classes']).toEqual(['warn', { allow: ['not-prose'] }])
    expect(config.rules?.['shadcn/no-arbitrary-values']).toEqual([
      'warn',
      { allow: ['layout', 'transition'] },
    ])
    expect(config.rules?.['shadcn/no-raw-colors']).toBe('warn')
  })

  it('enables only the existing hook rules and keeps compiler rules off', () => {
    const config = createReactConfig()
    const hookRules = Object.entries(config.rules ?? {}).filter(([id]) => id.startsWith('react/'))

    expect(config.rules?.['react/rules-of-hooks']).toBe('error')
    expect(config.rules?.['react/exhaustive-deps']).toBe('warn')
    for (const [ruleId, setting] of Object.entries(compilerRulesOff)) {
      expect(setting).toBe('off')
      expect(config.rules?.[ruleId]).toBe('off')
    }
    expect(hookRules.filter(([, setting]) => setting === 'error').map(([id]) => id)).toContain(
      'react/rules-of-hooks'
    )
    expect(config.rules?.['react/require-render-return']).toBe('error')
    expect(config.rules?.['no-restricted-exports']).toEqual([
      'warn',
      { restrictDefaultExports: { direct: true } },
    ])
  })

  it('enforces unsafe React lifecycles natively without loading eslint-plugin-react', () => {
    const config = createReactConfig()
    const reactJsRules = Object.entries(config.rules ?? {}).filter(([id]) =>
      id.startsWith('react-js/')
    )

    expect(reactJsRules).toEqual([])
    expect(config.rules?.['react/no-unsafe']).toEqual(['error', { checkAliases: true }])
    for (const plugin of config.jsPlugins ?? []) {
      const specifier = typeof plugin === 'string' ? plugin : plugin.specifier
      expect(specifier).not.toContain('node_modules')
      const loaded = require(specifier)
      expect(loaded.rules).toBeTypeOf('object')
    }
  })

  it('adds only Next plugins, ignores, and rules to the React preset', () => {
    const react = createReactConfig()
    const next = createNextConfig()
    const withoutNextRules = Object.fromEntries(
      Object.entries(next.rules ?? {}).filter(([id]) => !id.startsWith('nextjs/'))
    )

    expect(withoutNextRules).toEqual(react.rules)
    expect(next.plugins).toEqual([...(react.plugins ?? []), 'nextjs'])
    expect(next.settings).toEqual(react.settings)
    expect(next.options).toEqual(react.options)
    expect(next.env).toEqual(react.env)
    expect(next.jsPlugins).toEqual(react.jsPlugins)
    expect(next.overrides).toEqual(react.overrides)
    expect(next.ignorePatterns).toEqual(
      expect.arrayContaining(['.next', '.next/**', '.contentlayer', 'out/**', 'build/**'])
    )
    expect(react.ignorePatterns).not.toEqual(expect.arrayContaining(['.next', '.contentlayer']))
    expect(next.rules?.['nextjs/no-html-link-for-pages']).toBe('off')
    expect(next.rules?.['nextjs/no-sync-scripts']).toBe('error')
  })

  it('turns off restricted exports through an override instead of ignoring the files', () => {
    const config = createReactConfig()
    const override = config.overrides?.find((entry) => entry.files.includes('pages/**/*.tsx'))

    expect(override?.rules?.['no-restricted-exports']).toBe('off')
    expect(override?.files).toEqual(noRestrictedExportsIgnorePatterns)
    for (const pattern of noRestrictedExportsIgnorePatterns) {
      expect(config.ignorePatterns).not.toContain(pattern)
    }
    expect(config.ignorePatterns).toEqual(
      expect.arrayContaining(['**/*.mts', '**/*.cts', 'dist', 'public'])
    )
  })

  it('supports consumer options in every factory', () => {
    const options = {
      extraIgnores: ['generated/**'],
      extraJsPlugins: [{ name: 'custom', specifier: '/tmp/custom-plugin.cjs' }],
      extraRules: { 'no-console': 'warn' as const },
      overrides: [{ files: ['scripts/**'], rules: { 'no-debugger': 'error' as const } }],
    }

    for (const createConfig of [createReactConfig, createNextConfig, createShadcnConfig]) {
      const config = createConfig(options)
      expect(config.ignorePatterns).toContain('generated/**')
      expect(config.jsPlugins).toContainEqual(options.extraJsPlugins[0])
      expect(config.rules?.['no-console']).toBe('warn')
      expect(config.overrides?.at(-1)).toEqual(options.overrides[0])
    }
  })

  it('keeps the shadcn-only preset scoped to shadcn rules', () => {
    const config = createShadcnConfig()

    expect(config.plugins).toEqual([])
    expect(Object.keys(config.rules ?? {})).toEqual([
      'shadcn/no-unknown-classes',
      'shadcn/no-arbitrary-values',
      'shadcn/no-raw-colors',
    ])
  })

  it('lets consumer rules override preset defaults', () => {
    for (const createConfig of [createReactConfig, createNextConfig, createShadcnConfig]) {
      const config = createConfig({ extraRules: { 'shadcn/no-raw-colors': 'off' } })
      expect(config.rules?.['shadcn/no-raw-colors']).toBe('off')
    }
  })

  it('resolves the local plugin and its rules', () => {
    const plugin = require(pluginPath)

    expect(path.isAbsolute(pluginPath)).toBe(true)
    expect(plugin.meta.name).toBe('supabase')
    expect(Object.keys(plugin.rules)).toEqual([
      'no-await-before-copy-to-clipboard',
      'require-explicit-tabindex',
      'no-restricted-syntax',
      'lucide-icon-imports',
      'no-re-export-all',
    ])
  })
})
