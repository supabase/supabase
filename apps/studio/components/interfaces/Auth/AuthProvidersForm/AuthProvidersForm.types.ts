import type { FeatureKey } from '@/data/entitlements/entitlements-query'

export interface Enum {
  label: string
  value: string
  icon: string
}

export interface Provider {
  $schema: string
  type: 'object'
  title: string
  link: string
  properties: {
    [x: string]: {
      title: string
      type:
        | 'boolean'
        | 'string'
        | 'multiline-string'
        | 'select'
        | 'number'
        | 'datetime'
        | 'comma-separated-list'
      enum: Enum[]
      show: {
        key: string
        matches: string
      }
      description?: string
      descriptionOptional?: string
      units?: string
      isSecret?: boolean
      entitlementKey?: FeatureKey
      link?: string
    }
  }
  validationSchema: any // todo: use Yup type
  misc: {
    iconKey: 'gitlab-icon'
    hasLightIcon: boolean
    requiresRedirect: true
    helper: string
    alert: {
      title: string
      description: string
    }
  }
}
