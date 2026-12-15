import type { WebhookDeliveryStatus } from './PlatformWebhooks.types'

export const statusBadgeVariant: Record<
  WebhookDeliveryStatus,
  'default' | 'success' | 'destructive'
> = {
  pending: 'default',
  success: 'success',
  failure: 'destructive',
  skipped: 'default',
}

export const formatDeliveryStatus = (status: WebhookDeliveryStatus) =>
  `${status.charAt(0).toUpperCase()}${status.slice(1)}`
