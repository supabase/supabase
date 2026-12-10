import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { createNextConfig } from '../next'
import { createReactConfig } from '../react'
import { createShadcnConfig } from '../shadcn'
import { noRestrictedExportsIgnorePatterns } from '../shared'

const require = createRequire(import.meta.url)

describe('oxlint-config-supabase presets', () => {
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

  it('turns off restricted exports through an override instead of ignoring the files', () => {
    const config = createReactConfig()
    const override = config.overrides?.find((entry) => entry.files.includes('pages/**/*.tsx'))

    expect(override?.rules?.['no-restricted-exports']).toBe('off')
    for (const pattern of noRestrictedExportsIgnorePatterns) {
      expect(config.ignorePatterns).not.toContain(pattern)
    }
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
})
