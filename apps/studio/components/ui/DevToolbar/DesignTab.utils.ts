import { z } from 'zod'

import type { DesignOverrides, DesignTheme, DesignToken } from './DesignTab.types'

export function createEmptyOverrides(): DesignOverrides {
  return { global: {}, dark: {}, light: {} }
}

const overridesSchema = z.object({
  global: z.record(z.string(), z.string()).catch(() => ({})),
  dark: z.record(z.string(), z.string()).catch(() => ({})),
  light: z.record(z.string(), z.string()).catch(() => ({})),
})

export function parseStoredOverrides(raw: string | null): DesignOverrides {
  if (!raw) return createEmptyOverrides()
  try {
    const result = overridesSchema.safeParse(JSON.parse(raw))
    return result.success ? result.data : createEmptyOverrides()
  } catch {
    return createEmptyOverrides()
  }
}

/**
 * Values are written verbatim into a stylesheet, so anything that could close the
 * declaration or the rule (or the <style> element) is rejected.
 */
export function isSafeCssValue(value: string) {
  return value.trim().length > 0 && !/[{};<>]/.test(value)
}

export function getOverrideBucket(token: DesignToken, theme: DesignTheme) {
  return token.scope === 'global' ? 'global' : theme
}

export function countAllOverrides(overrides: DesignOverrides) {
  return (
    Object.keys(overrides.global).length +
    Object.keys(overrides.dark).length +
    Object.keys(overrides.light).length
  )
}

export function countOverrides(
  overrides: DesignOverrides,
  tokens: DesignToken[],
  theme: DesignTheme
) {
  return tokens.filter((token) => token.id in overrides[getOverrideBucket(token, theme)]).length
}

const NUMBER_PATTERN = /^\s*(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)\s*(px|rem|em)?\s*$/i

/** Parses a computed literal such as `0.25rem`. Returns undefined for calc() or a unit mismatch. */
export function parseNumberValue(raw: string, unit: string): number | undefined {
  const match = NUMBER_PATTERN.exec(raw)
  if (!match) return undefined
  const parsedUnit = (match[2] ?? '').toLowerCase()
  if (parsedUnit !== unit) return undefined
  const value = Number(match[1])
  return Number.isFinite(value) ? value : undefined
}

export function formatNumberValue(value: number, unit: string) {
  // Round away float noise from slider steps such as 0.1 + 0.2.
  return `${Number(value.toFixed(4))}${unit}`
}

type SelectorMode = 'live' | 'export'

const THEME_SELECTORS: Record<SelectorMode, Record<'global' | DesignTheme, string>> = {
  // Doubled / attribute-qualified :root outranks the single-selector theme rules
  // (`:root`, `[data-theme='dark']`, `.dark`) regardless of stylesheet order.
  live: {
    global: ':root:root',
    dark: ":root[data-theme='dark']",
    light: ":root[data-theme='light']",
  },
  export: {
    global: ':root',
    dark: "[data-theme='dark'],\n.dark",
    light: "[data-theme='light'],\n.light",
  },
}

function getSelector(token: DesignToken, bucket: 'global' | DesignTheme, mode: SelectorMode) {
  const root = THEME_SELECTORS[mode][bucket]
  if (token.target.type === 'var') return root
  const { selector } = token.target
  if (mode === 'export') return selector
  return selector === 'html' ? root : `${root} :is(${selector})`
}

/**
 * Serializes overrides into CSS. `live` output is injected into the page and must win
 * over the app stylesheet; `export` output uses the selectors of the source theme files
 * so it can be pasted into them.
 */
export function buildOverridesCss(
  overrides: DesignOverrides,
  tokens: DesignToken[],
  mode: SelectorMode = 'live'
) {
  const rules = new Map<string, string[]>()

  for (const bucket of ['global', 'dark', 'light'] as const) {
    for (const token of tokens) {
      if ((token.scope === 'global') !== (bucket === 'global')) continue
      const value = overrides[bucket][token.id]
      if (value === undefined || !isSafeCssValue(value)) continue

      const selector = getSelector(token, bucket, mode)
      const property = token.target.type === 'var' ? token.id : token.target.property
      const declarations = rules.get(selector) ?? []
      declarations.push(`  ${property}: ${value.trim()};`)
      rules.set(selector, declarations)
    }
  }

  return Array.from(rules, ([selector, declarations]) =>
    [`${selector} {`, ...declarations, '}'].join('\n')
  ).join('\n\n')
}
