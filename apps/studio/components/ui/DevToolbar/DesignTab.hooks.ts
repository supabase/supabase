import { useSyncExternalStore } from 'react'

import type { DesignTheme, DesignToken } from './DesignTab.types'

function subscribeToThemeAttribute(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  })
  return () => observer.disconnect()
}

function getDocumentTheme(): DesignTheme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

/**
 * Reads the theme from the DOM rather than next-themes state: next-themes writes the
 * attribute in an effect, so its state can lead the stylesheet that token values are
 * read from.
 */
export function useDocumentTheme() {
  return useSyncExternalStore(subscribeToThemeAttribute, getDocumentTheme, () => 'dark' as const)
}

function getComputedProperty(token: DesignToken) {
  if (token.target.type === 'var') return token.id
  // Rule targets on other selectors have no single element to read from; the
  // control falls back to the token's declared default.
  return token.target.selector === 'html' ? token.target.property : undefined
}

/**
 * Each token's effective value in the current theme, so tokens derived from an
 * overridden input (e.g. --primary after --hue moves) show what is on screen. Safe to
 * call during render: the override stylesheet is rewritten synchronously on every
 * change (see DesignTab.state.ts), so it is already current.
 */
export function readComputedTokenValues(tokens: DesignToken[]) {
  if (typeof document === 'undefined') return {}
  const computed = getComputedStyle(document.documentElement)
  const values: Record<string, string> = {}
  for (const token of tokens) {
    const property = getComputedProperty(token)
    if (property) {
      values[token.id] = computed.getPropertyValue(property).replace(/\s+/g, ' ').trim()
    }
  }
  return values
}

let colorCanvasContext: CanvasRenderingContext2D | null | undefined

/**
 * Best-effort conversion of any CSS color (oklch, relative colors, var()) to the hex
 * that <input type="color"> requires. Alpha is dropped.
 */
export function resolveColorToHex(color: string) {
  if (typeof document === 'undefined' || !color) return '#000000'

  const probe = document.createElement('span')
  probe.style.color = color
  probe.style.display = 'none'
  document.body.appendChild(probe)
  const resolved = getComputedStyle(probe).color
  probe.remove()

  if (colorCanvasContext === undefined) {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    colorCanvasContext = canvas.getContext('2d', { willReadFrequently: true })
  }
  const ctx = colorCanvasContext
  if (!ctx || !resolved) return '#000000'

  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = '#000000'
  ctx.fillStyle = resolved
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}
