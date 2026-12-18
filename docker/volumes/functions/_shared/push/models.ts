
/**
 * Multi-language mapping dictionary, keyed by 2-character language codes.
 */
export interface StringMap {
  /** Default English text message content. */
  en?: string
  [languageCode: string]: string | undefined
}


export type PushNotificationRequest = {
  name?: string
  idempotency_key?: string

  unique_identifier: string[]

  contents: StringMap
  headings?: StringMap
  subtitle?: StringMap
  data?: Record<string, unknown>
}