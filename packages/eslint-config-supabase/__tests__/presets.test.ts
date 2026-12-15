import { createRequire, Module } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const { ESLint } = require('eslint')
const reactConfig = require('../react')

// In sparse-checkout CI (e.g. ESLint Config Tests), no Next.js app is checked out so `next` is not
// installed. `eslint-config-next/dist/parser.js` eagerly requires Next's bundled Babel parser even
// when we only call `ESLint#calculateConfigForFile` (which never parses code). Stub only that
// parser import when `next` is absent so the real `eslint-config-next` rules, plugins, settings,
// and globals are still tested end-to-end.
function loadNextConfig() {
  const internalModule = Module as typeof Module & {
    _load: (request: string, parent: NodeModule | null, isMain: boolean) => unknown
  }
  const originalLoad = internalModule._load
  internalModule._load = function patchedLoad(request, parent, isMain) {
    if (request === 'next/dist/compiled/babel/eslint-parser') {
      try {
        return originalLoad.call(this, request, parent, isMain)
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === 'MODULE_NOT_FOUND') {
          return { parse: () => ({}), parseForESLint: () => ({}) }
        }
        throw err
      }
    }
    return originalLoad.call(this, request, parent, isMain)
  }
  try {
    return require('../next')
  } finally {
    internalModule._load = originalLoad
  }
}

const nextConfig = loadNextConfig()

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
