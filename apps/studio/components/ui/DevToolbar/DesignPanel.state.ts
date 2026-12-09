import { safeLocalStorage } from 'common'
import { proxy, subscribe } from 'valtio'
import { z } from 'zod'

import { DESIGN_TOKEN_GROUPS } from './DesignTab.constants'
import type { DesignTokenGroupId } from './DesignTab.types'

const STORAGE_KEY = 'dev-toolbar-design-panel'

export const DESIGN_PANEL_MIN_WIDTH = 300
export const DESIGN_PANEL_MIN_HEIGHT = 220
export const DESIGN_PANEL_HEADER_HEIGHT = 40

function isGroupId(id: string): id is DesignTokenGroupId {
  return DESIGN_TOKEN_GROUPS.some((group) => group.id === id)
}

const panelSchema = z.object({
  isOpen: z.boolean().catch(false),
  isCollapsed: z.boolean().catch(false),
  x: z.number().finite().catch(24),
  y: z.number().finite().catch(72),
  width: z.number().finite().min(DESIGN_PANEL_MIN_WIDTH).catch(380),
  height: z.number().finite().min(DESIGN_PANEL_MIN_HEIGHT).catch(560),
  openGroups: z
    .array(z.string())
    .transform((ids) => ids.filter(isGroupId))
    .catch((): DesignTokenGroupId[] => ['color-system']),
})

type DesignPanelState = z.infer<typeof panelSchema>

function loadPanelState(): DesignPanelState {
  let stored: unknown = {}
  try {
    stored = JSON.parse(safeLocalStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {}
  const result = panelSchema.safeParse(stored)
  return result.success ? result.data : panelSchema.parse({})
}

/** Visibility, placement and layout of the floating design panel, persisted across reloads. */
export const designPanelState = proxy<DesignPanelState>(loadPanelState())

subscribe(designPanelState, () => {
  safeLocalStorage.setItem(STORAGE_KEY, JSON.stringify(designPanelState))
})

export function setDesignPanelOpen(isOpen: boolean) {
  designPanelState.isOpen = isOpen
}

export function toggleDesignPanelCollapsed() {
  designPanelState.isCollapsed = !designPanelState.isCollapsed
}

export function moveDesignPanel(x: number, y: number) {
  designPanelState.x = x
  designPanelState.y = y
}

export function resizeDesignPanel(width: number, height: number) {
  designPanelState.width = Math.max(DESIGN_PANEL_MIN_WIDTH, width)
  designPanelState.height = Math.max(DESIGN_PANEL_MIN_HEIGHT, height)
}

export function setDesignGroupOpen(groupId: DesignTokenGroupId, isOpen: boolean) {
  const others = designPanelState.openGroups.filter((id) => id !== groupId)
  designPanelState.openGroups = isOpen ? [...others, groupId] : others
}
