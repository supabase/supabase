import { safeLocalStorage } from 'common'
import { toast } from 'sonner'
import { copyToClipboard } from 'ui'
import { proxy, subscribe } from 'valtio'

import {
  DESIGN_OVERRIDES_STORAGE_KEY,
  DESIGN_OVERRIDES_STYLE_ID,
  DESIGN_TOKENS,
} from './DesignTab.constants'
import type { DesignOverrides, DesignTheme, DesignToken } from './DesignTab.types'
import {
  buildOverridesCss,
  createEmptyOverrides,
  getOverrideBucket,
  parseStoredOverrides,
} from './DesignTab.utils'

export const designOverridesState = proxy<{ overrides: DesignOverrides }>({
  overrides: parseStoredOverrides(safeLocalStorage.getItem(DESIGN_OVERRIDES_STORAGE_KEY)),
})

let isApplied = false

function syncStylesheet() {
  if (typeof document === 'undefined') return
  const css = isApplied ? buildOverridesCss(designOverridesState.overrides, DESIGN_TOKENS) : ''
  let style = document.getElementById(DESIGN_OVERRIDES_STYLE_ID)

  if (!css) {
    style?.remove()
    return
  }
  if (!style) {
    style = document.createElement('style')
    style.id = DESIGN_OVERRIDES_STYLE_ID
  }
  style.textContent = css
  // (Re)appended last in <head> so it also follows styles injected after hydration.
  if (style !== document.head.lastElementChild) document.head.appendChild(style)
}

/**
 * Turns the injected override stylesheet on or off. While on, it is rewritten
 * synchronously on every change, so anything that reads computed styles during the
 * next render (such as the color pickers) already sees the new values.
 */
export function setDesignOverridesApplied(applied: boolean) {
  isApplied = applied
  syncStylesheet()
}

subscribe(
  designOverridesState,
  () => {
    syncStylesheet()
    safeLocalStorage.setItem(
      DESIGN_OVERRIDES_STORAGE_KEY,
      JSON.stringify(designOverridesState.overrides)
    )
  },
  true
)

export function setDesignOverride(token: DesignToken, theme: DesignTheme, value: string) {
  designOverridesState.overrides[getOverrideBucket(token, theme)][token.id] = value
}

export function resetDesignOverride(token: DesignToken, theme: DesignTheme) {
  delete designOverridesState.overrides[getOverrideBucket(token, theme)][token.id]
}

export function resetAllDesignOverrides() {
  designOverridesState.overrides = createEmptyOverrides()
}

/** Copies the overrides with the source theme selectors, ready to paste into the theme files. */
export function copyDesignOverridesAsCss() {
  copyToClipboard(buildOverridesCss(designOverridesState.overrides, DESIGN_TOKENS, 'export'), () =>
    toast.success('Copied design overrides as CSS')
  )
}
