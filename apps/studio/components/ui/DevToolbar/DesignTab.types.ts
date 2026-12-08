export type DesignTheme = 'dark' | 'light'

export type DesignTokenGroupId =
  | 'color-system'
  | 'status-colors'
  | 'semantic-colors'
  | 'typography'
  | 'type-scale'
  | 'letter-spacing'
  | 'spacing'
  | 'radius'
  | 'effects'

export interface DesignTokenGroup {
  id: DesignTokenGroupId
  label: string
  description: string
}

export type DesignTokenTarget =
  | { type: 'var' }
  | { type: 'rule'; selector: string; property: string }

export type DesignTokenControl =
  | {
      type: 'number'
      unit: '' | 'px' | 'rem' | 'em'
      min: number
      max: number
      step: number
      defaultValue: number
    }
  | { type: 'color' }
  | { type: 'text'; presets: string[] }

export interface DesignToken {
  id: string
  group: DesignTokenGroupId
  /** `theme` tokens are stored and applied separately for dark and light. */
  scope: 'global' | 'theme'
  label: string
  description?: string
  target: DesignTokenTarget
  control: DesignTokenControl
}

export interface DesignOverrides {
  global: Record<string, string>
  dark: Record<string, string>
  light: Record<string, string>
}
