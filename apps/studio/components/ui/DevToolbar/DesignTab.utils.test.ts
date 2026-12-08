import { describe, expect, it } from 'vitest'

import type { DesignToken } from './DesignTab.types'
import {
  buildOverridesCss,
  formatNumberValue,
  parseNumberValue,
  parseStoredOverrides,
} from './DesignTab.utils'

const number = { type: 'number', unit: '', min: 0, max: 1, step: 0.01, defaultValue: 0 } as const

const TOKENS: DesignToken[] = [
  {
    id: '--surface',
    group: 'color-system',
    scope: 'theme',
    label: 'Surface',
    target: { type: 'var' },
    control: number,
  },
  {
    id: '--spacing',
    group: 'spacing',
    scope: 'global',
    label: 'Spacing',
    target: { type: 'var' },
    control: number,
  },
  {
    id: 'root-font-size',
    group: 'typography',
    scope: 'global',
    label: 'Root font size',
    target: { type: 'rule', selector: 'html', property: 'font-size' },
    control: number,
  },
  {
    id: 'heading-letter-spacing',
    group: 'letter-spacing',
    scope: 'global',
    label: 'Heading letter spacing',
    target: { type: 'rule', selector: ':is(h1, h2)', property: 'letter-spacing' },
    control: number,
  },
]

describe('buildOverridesCss', () => {
  it('scopes live overrides above the theme selectors they replace', () => {
    const css = buildOverridesCss(
      {
        global: { '--spacing': '0.3rem', 'root-font-size': '15px' },
        dark: { '--surface': '0.2' },
        light: { '--surface': '0.98' },
      },
      TOKENS
    )

    expect(css).toBe(
      [
        ':root:root {',
        '  --spacing: 0.3rem;',
        '  font-size: 15px;',
        '}',
        '',
        ":root[data-theme='dark'] {",
        '  --surface: 0.2;',
        '}',
        '',
        ":root[data-theme='light'] {",
        '  --surface: 0.98;',
        '}',
      ].join('\n')
    )
  })

  it('wraps rule selectors so selector lists keep the root prefix on every branch', () => {
    const css = buildOverridesCss(
      { global: { 'heading-letter-spacing': '-0.01em' }, dark: {}, light: {} },
      TOKENS
    )
    expect(css).toContain(':root:root :is(:is(h1, h2)) {')
  })

  it('uses the source theme selectors for export', () => {
    const css = buildOverridesCss(
      { global: { 'root-font-size': '15px' }, dark: { '--surface': '0.2' }, light: {} },
      TOKENS,
      'export'
    )
    expect(css).toBe(
      [
        'html {',
        '  font-size: 15px;',
        '}',
        '',
        "[data-theme='dark'],",
        '.dark {',
        '  --surface: 0.2;',
        '}',
      ].join('\n')
    )
  })

  it('drops values that could break out of the declaration, and unknown or misfiled tokens', () => {
    const css = buildOverridesCss(
      {
        global: {
          '--spacing': '1px; } body { display: none',
          '--unknown': '1px',
          '--surface': '0.5',
        },
        dark: { '--surface': '</style><script>' },
        light: {},
      },
      TOKENS
    )
    expect(css).toBe('')
  })
})

describe('parseStoredOverrides', () => {
  it('falls back to empty overrides for malformed storage', () => {
    const empty = { global: {}, dark: {}, light: {} }
    expect(parseStoredOverrides(null)).toEqual(empty)
    expect(parseStoredOverrides('{not json')).toEqual(empty)
    expect(parseStoredOverrides('[]')).toEqual(empty)
  })

  it('keeps valid buckets when another bucket is corrupt', () => {
    expect(
      parseStoredOverrides('{"global":{"--spacing":"0.3rem"},"dark":{"--surface":1}}')
    ).toEqual({ global: { '--spacing': '0.3rem' }, dark: {}, light: {} })
  })
})

describe('parseNumberValue', () => {
  it('only accepts literals in the expected unit', () => {
    expect(parseNumberValue('0.25rem', 'rem')).toBe(0.25)
    expect(parseNumberValue('-.025em', 'em')).toBe(-0.025)
    expect(parseNumberValue('157.5', '')).toBe(157.5)
    expect(parseNumberValue('16px', 'rem')).toBeUndefined()
    expect(parseNumberValue('calc(1.25 / 0.875)', '')).toBeUndefined()
  })
})

describe('formatNumberValue', () => {
  it('rounds float noise from slider steps', () => {
    expect(formatNumberValue(0.1 + 0.2, 'rem')).toBe('0.3rem')
  })
})
