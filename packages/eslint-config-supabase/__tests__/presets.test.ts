import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const { ESLint } = require('eslint')
const nextConfig = require('../next')
const reactConfig = require('../react')

function createLinter(overrideConfig: unknown[]) {
  return new ESLint({
    overrideConfigFile: true,
    overrideConfig,
  })
}

function withoutNextRules(rules: Record<string, unknown> = {}) {
  return Object.fromEntries(
    Object.entries(rules).filter(([ruleId]) => !ruleId.startsWith('@next/next/'))
  )
}

describe('eslint-config-supabase presets', () => {
  it.each(['src/example.tsx', 'src/example.ts', 'src/example.mjs'])(
    'matches next preset non-Next rules, settings, linterOptions, and globals for %s',
    async (filePath) => {
      const nextLinter = createLinter(nextConfig)
      const reactLinter = createLinter(reactConfig)

      const [nextResolved, reactResolved] = await Promise.all([
        nextLinter.calculateConfigForFile(filePath),
        reactLinter.calculateConfigForFile(filePath),
      ])

      const reactRuleIds = Object.keys(reactResolved.rules ?? {})
      expect(reactRuleIds.filter((id) => id.startsWith('@next/next/'))).toEqual([])
      expect(Object.keys(reactResolved.plugins ?? {})).not.toContain('@next/next')

      expect(reactResolved.rules).toEqual(withoutNextRules(nextResolved.rules))
      expect(reactResolved.settings).toEqual(nextResolved.settings)
      expect(reactResolved.linterOptions).toEqual(nextResolved.linterOptions)
      expect(reactResolved.languageOptions?.globals).toEqual(nextResolved.languageOptions?.globals)
    }
  )

  it('omits Next Babel parser, Next ignores, and keeps React Compiler hook rules off in react preset', async () => {
    const reactLinter = createLinter(reactConfig)
    const [tsxResolved, mjsResolved] = await Promise.all([
      reactLinter.calculateConfigForFile('src/example.tsx'),
      reactLinter.calculateConfigForFile('src/example.mjs'),
    ])

    expect(tsxResolved.languageOptions?.parserOptions?.babelOptions).toBeUndefined()
    expect(mjsResolved.languageOptions?.parserOptions?.babelOptions).toBeUndefined()
    const mjsParserName =
      mjsResolved.languageOptions?.parser?.meta?.name ??
      mjsResolved.languageOptions?.parser?.name ??
      ''
    expect(mjsParserName).not.toContain('eslint-config-next')

    expect(reactResolvedIgnores(reactConfig)).not.toContain('.next')
    expect(reactResolvedIgnores(reactConfig)).not.toContain('.next/**')
    expect(reactResolvedIgnores(reactConfig)).not.toContain('.contentlayer')

    const hookRules = Object.entries(tsxResolved.rules ?? {}).filter(([id]) =>
      id.startsWith('react-hooks/')
    )
    expect(hookRules.length).toBeGreaterThan(2)
    for (const [ruleId, setting] of hookRules) {
      const severity = Array.isArray(setting) ? setting[0] : setting
      if (ruleId === 'react-hooks/rules-of-hooks') {
        expect(severity).toBe(2)
      } else if (ruleId === 'react-hooks/exhaustive-deps') {
        expect(severity).toBe(1)
      } else {
        expect(severity).toBe(0)
      }
    }
  })
})

function reactResolvedIgnores(config: Array<{ ignores?: string[] }>) {
  return config.flatMap((block) => block.ignores ?? [])
}
