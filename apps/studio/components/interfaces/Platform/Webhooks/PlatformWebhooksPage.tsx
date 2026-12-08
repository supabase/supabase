import { useNavigate } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { EllipsisVerticalIcon, PencilIcon, RotateCwIcon, SendIcon, Trash2Icon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  copyToClipboard,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { Input } from 'ui-patterns/DataInputs/Input'
import { PageContainer } from 'ui-patterns/PageContainer'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import { DELIVERIES_PAGE_SIZE, PLATFORM_WEBHOOK_EVENT_TYPES } from './PlatformWebhooks.constants'
import type { WebhookEndpoint, WebhookScope } from './PlatformWebhooks.types'
import {
  filterWebhookEndpoints,
  generateSigningSecret,
  getTestWebhookEventType,
  getWebhookEndpointDisplayName,
} from './PlatformWebhooks.utils'
import { PlatformWebhooksDeliveryDetailsSheet } from './PlatformWebhooksDeliveryDetailsSheet'
import {
  DELIVERY_EVENT_TYPE_FILTER_VALUES,
  DELIVERY_RESPONSE_FILTER_VALUES,
  DELIVERY_STATUS_FILTER_VALUES,
  DELIVERY_TIME_RANGE_FILTER_VALUES,
  type DeliveryFilters,
} from './PlatformWebhooksDeliveryFilters.utils'
import { PlatformWebhooksEndpointDetails } from './PlatformWebhooksEndpointDetails'
import { PlatformWebhooksEndpointList } from './PlatformWebhooksEndpointList'
import {
  EndpointFormValues,
  PlatformWebhooksEndpointSheet,
  toEndpointPayload,
} from './PlatformWebhooksEndpointSheet'
import { PlatformWebhooksHeader } from './PlatformWebhooksHeader'
import {
  clearPendingSigningSecretReveal,
  findDeliveryToRetry,
  getPendingSigningSecretReveal,
  setPendingSigningSecretReveal,
  shouldHandleEndpointNotFound,
  shouldRedirectFromWebhooks,
} from './PlatformWebhooksPage.utils'
import { useAwaitingDelivery } from './useAwaitingDelivery'
import {
  useFeaturePreviewContext,
  useIsPlatformWebhooksEnabled,
} from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { InlineLink } from '@/components/ui/InlineLink'
import { Shortcut } from '@/components/ui/Shortcut'
import { useWebhookDeliveriesQuery } from '@/data/platform-webhooks/platform-webhook-deliveries-query'
import { useWebhookDeliveryQuery } from '@/data/platform-webhooks/platform-webhook-delivery-query'
import { useWebhookDeliveryRetryMutation } from '@/data/platform-webhooks/platform-webhook-delivery-retry-mutation'
import { useWebhookEndpointCreateMutation } from '@/data/platform-webhooks/platform-webhook-endpoint-create-mutation'
import { useWebhookEndpointDeleteMutation } from '@/data/platform-webhooks/platform-webhook-endpoint-delete-mutation'
import { useWebhookEndpointRegenerateSecretMutation } from '@/data/platform-webhooks/platform-webhook-endpoint-regenerate-secret-mutation'
import { useWebhookEndpointTestMutation } from '@/data/platform-webhooks/platform-webhook-endpoint-test-mutation'
import { useWebhookEndpointUpdateMutation } from '@/data/platform-webhooks/platform-webhook-endpoint-update-mutation'
import { useWebhookEndpointsQuery } from '@/data/platform-webhooks/platform-webhook-endpoints-query'
import type { WebhookScopeParams } from '@/data/platform-webhooks/platform-webhooks-fetchers'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useOptionalOrganizationSlug, useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { navigateToUrl } from '@/lib/navigation'
import { searchEnum, searchString, searchStringArray } from '@/lib/search-params'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const { useQueryState, useQueryStates } = createQueryHooks()

const PANEL_VALUES = ['create', 'edit'] as const
type PlatformWebhooksPanel = (typeof PANEL_VALUES)[number]

function deliveryFilterList<const T extends readonly [string, ...string[]]>(values: T) {
  const allowed = z.enum(values)
  return searchStringArray(undefined, { acceptLegacyCsv: true }).transform((items) =>
    items?.filter((item): item is T[number] => allowed.safeParse(item).success)
  )
}

export const platformWebhooksSearchSchema = z.object({
  deliveryId: searchString(),
  deliveryStatus: deliveryFilterList(DELIVERY_STATUS_FILTER_VALUES),
  deliveryResponse: searchEnum(DELIVERY_RESPONSE_FILTER_VALUES),
  deliveryTime: searchEnum(DELIVERY_TIME_RANGE_FILTER_VALUES),
  deliveryEvent: deliveryFilterList(DELIVERY_EVENT_TYPE_FILTER_VALUES),
  panel: searchEnum(PANEL_VALUES),
  search: searchString(),
})

function isPlatformWebhooksPanel(value: unknown): value is PlatformWebhooksPanel {
  return value === 'create' || value === 'edit'
}

interface PlatformWebhooksPageProps {
  scope: WebhookScope
  endpointId?: string
}

export const PlatformWebhooksPage = ({ scope, endpointId }: PlatformWebhooksPageProps) => {
  const navigate = useNavigate()
  const slug = useOptionalOrganizationSlug()
  const ref = useOptionalProjectRef()
  const { data: selectedOrganization } = useSelectedOrganizationQuery({
    enabled: scope === 'project',
  })
  const platformWebhooksEnabled = useIsPlatformWebhooksEnabled()
  const { isInitialized: isFeaturePreviewInitialized } = useFeaturePreviewContext()

  const isScopeReady = scope === 'organization' ? !!slug : !!ref
  const apiScope: WebhookScopeParams =
    scope === 'organization'
      ? { scope: 'organization', orgSlug: slug ?? '' }
      : { scope: 'project', projectRef: ref ?? '' }
  const queryEnabled = platformWebhooksEnabled && isScopeReady

  const { data: endpoints = [], isSuccess: isEndpointsLoaded } = useWebhookEndpointsQuery(
    { scope: apiScope },
    { enabled: queryEnabled }
  )
  const createEndpointMutation = useWebhookEndpointCreateMutation()
  const updateEndpointMutation = useWebhookEndpointUpdateMutation()
  const deleteEndpointMutation = useWebhookEndpointDeleteMutation()
  const regenerateSecretMutation = useWebhookEndpointRegenerateSecretMutation()
  const testEndpointMutation = useWebhookEndpointTestMutation()
  const retryDeliveryMutation = useWebhookDeliveryRetryMutation()

  const [deliveryId = null, setDeliveryId] = useQueryState('deliveryId')
  const [rawPanel, setPanel] = useQueryState('panel')
  const panel = isPlatformWebhooksPanel(rawPanel) ? rawPanel : null
  const [search = '', setSearch] = useQueryState('search')
  const [deliveryQuery, setDeliveryFilters] = useQueryStates([
    'deliveryStatus',
    'deliveryResponse',
    'deliveryTime',
    'deliveryEvent',
  ])
  const deliveryFilters = useMemo<DeliveryFilters>(
    () => ({
      status: deliveryQuery.deliveryStatus ?? [],
      response: deliveryQuery.deliveryResponse ?? 'all',
      timeRange: deliveryQuery.deliveryTime ?? 'all',
      eventType: deliveryQuery.deliveryEvent ?? [],
    }),
    [deliveryQuery]
  )

  const [endpointIdPendingDelete, setEndpointIdPendingDelete] = useState<string | null>(null)
  const [signingSecretReveal, setSigningSecretReveal] = useState<{ signingSecret: string } | null>(
    null
  )
  const [showRegenerateSecretConfirm, setShowRegenerateSecretConfirm] = useState(false)
  const [showTestEventPicker, setShowTestEventPicker] = useState(false)
  const [testEventType, setTestEventType] = useState('')
  const [editEnabledOverride, setEditEnabledOverride] = useState<boolean | null>(null)
  const [deliveryDetailsTab, setDeliveryDetailsTab] = useState<'event' | 'response'>('event')
  const [pendingCreatedEndpointId, setPendingCreatedEndpointId] = useState<string | null>(null)
  const [isLive, setIsLive] = useState(false)
  const { isAwaitingDelivery, startAwaitingDelivery } = useAwaitingDelivery()

  const scopeLabel = scope === 'organization' ? 'Organization Webhooks' : 'Project Webhooks'
  const scopeDescription =
    scope === 'organization'
      ? 'Organization-level webhook endpoints and deliveries'
      : 'Webhook endpoints specific to this project'
  const fallbackHref =
    scope === 'organization' ? `/org/${slug}/general` : `/project/${ref}/settings/general`

  // A project-scoped endpoint only ever receives project events — subscribing it to an
  // organization event would be a dead option, since the backend never delivers one there.
  // This is memoized because the endpoint sheet resets its form whenever this array changes, so a
  // new array on every render would wipe the user's edits each time the page re-renders.
  const eventTypeOptions = useMemo(
    () =>
      scope === 'project'
        ? PLATFORM_WEBHOOK_EVENT_TYPES.filter((eventType) => eventType.startsWith('v1.project.'))
        : [...PLATFORM_WEBHOOK_EVENT_TYPES],
    [scope]
  )
  const webhooksHref =
    scope === 'organization' ? `/org/${slug}/webhooks` : `/project/${ref}/settings/webhooks`

  const selectedEndpoint = useMemo(
    () => endpoints.find((endpoint) => endpoint.id === endpointId) ?? null,
    [endpoints, endpointId]
  )
  // `cursors` lists the `after` cursor of every page we moved forward to, so page 1 is `[]` and the
  // last entry is the page on screen. It is stored with its endpoint, so after switching endpoints
  // we fall back to page 1 instead of sending another endpoint's cursors.
  const [deliveryPages, setDeliveryPages] = useState<{ endpointId: string; cursors: string[] }>({
    endpointId: '',
    cursors: [],
  })
  const pageCursors = deliveryPages.endpointId === selectedEndpoint?.id ? deliveryPages.cursors : []

  // One extra row is requested only to learn whether a next page exists. It is never shown.
  const {
    data: fetchedDeliveries,
    error: deliveriesError,
    isLoading: isLoadingDeliveries,
    isFetching: isFetchingDeliveries,
    refetch: refetchDeliveries,
  } = useWebhookDeliveriesQuery(
    {
      scope: apiScope,
      endpointId: selectedEndpoint?.id ?? '',
      size: DELIVERIES_PAGE_SIZE + 1,
      after: pageCursors.at(-1),
      filters: deliveryFilters,
    },
    { enabled: queryEnabled && !!selectedEndpoint, isLive, isAwaitingDelivery }
  )
  const deliveries = useMemo(
    () => (fetchedDeliveries ?? []).slice(0, DELIVERIES_PAGE_SIZE),
    [fetchedDeliveries]
  )
  const hasNextPage = (fetchedDeliveries?.length ?? 0) > DELIVERIES_PAGE_SIZE
  const hasPreviousPage = pageCursors.length > 0

  const handleNextPage = () => {
    const lastDeliveryId = deliveries.at(-1)?.id
    if (!selectedEndpoint || !lastDeliveryId) return

    setDeliveryPages({
      endpointId: selectedEndpoint.id,
      cursors: [...pageCursors, lastDeliveryId],
    })
  }

  const handlePreviousPage = () => {
    if (!selectedEndpoint) return

    setDeliveryPages({
      endpointId: selectedEndpoint.id,
      cursors: pageCursors.slice(0, -1),
    })
  }

  // A cursor points into the list that was on screen when it was taken, so after the filters change
  // it would point into a different list. Go back to page 1 instead of reusing it.
  const handleDeliveryFiltersChange = (filters: DeliveryFilters) => {
    void setDeliveryFilters({
      deliveryStatus: filters.status.length ? filters.status : undefined,
      deliveryResponse: filters.response === 'all' ? undefined : filters.response,
      deliveryTime: filters.timeRange === 'all' ? undefined : filters.timeRange,
      deliveryEvent: filters.eventType.length ? filters.eventType : undefined,
    })
    if (selectedEndpoint) setDeliveryPages({ endpointId: selectedEndpoint.id, cursors: [] })
  }

  const {
    data: selectedDelivery = null,
    isSuccess: isSelectedDeliveryLoaded,
    isError: isSelectedDeliveryError,
  } = useWebhookDeliveryQuery(
    { scope: apiScope, endpointId: selectedEndpoint?.id ?? '', id: deliveryId ?? '' },
    { enabled: queryEnabled && !!selectedEndpoint && !!deliveryId }
  )

  const isEndpointView = !!selectedEndpoint
  const selectedEndpointDisplayName = selectedEndpoint
    ? getWebhookEndpointDisplayName(selectedEndpoint)
    : ''
  const headerTitle = isEndpointView ? selectedEndpointDisplayName : scopeLabel
  const headerDescription = isEndpointView ? '' : scopeDescription

  const endpointPendingDelete = useMemo(
    () => endpoints.find((endpoint) => endpoint.id === endpointIdPendingDelete) ?? null,
    [endpoints, endpointIdPendingDelete]
  )
  const endpointPendingDeleteDisplayName = endpointPendingDelete
    ? getWebhookEndpointDisplayName(endpointPendingDelete)
    : ''
  const deleteEndpointDescription = endpointPendingDelete
    ? `Deleting “${endpointPendingDeleteDisplayName}” stops all deliveries to the URL below. This can’t be undone.`
    : 'This action cannot be undone.'

  const shouldRedirect = shouldRedirectFromWebhooks({
    areFlagsReady: isFeaturePreviewInitialized,
    isScopeReady,
    isEnabled: !!platformWebhooksEnabled,
  })

  useEffect(() => {
    if (shouldRedirect) {
      navigateToUrl(navigate, fallbackHref, { replace: true })
    }
  }, [fallbackHref, shouldRedirect, navigate])

  useEffect(() => {
    if (!isEndpointsLoaded) return

    if (
      shouldHandleEndpointNotFound({
        endpointId,
        hasSelectedEndpoint: !!selectedEndpoint,
        pendingCreatedEndpointId,
      })
    ) {
      toast('Endpoint not found')
      navigateToUrl(navigate, webhooksHref, { replace: true })
    }
  }, [
    endpointId,
    isEndpointsLoaded,
    pendingCreatedEndpointId,
    selectedEndpoint,
    navigate,
    webhooksHref,
  ])

  useEffect(() => {
    if (!pendingCreatedEndpointId) return
    if (
      endpointId !== pendingCreatedEndpointId ||
      selectedEndpoint?.id === pendingCreatedEndpointId
    ) {
      setPendingCreatedEndpointId(null)
    }
  }, [endpointId, pendingCreatedEndpointId, selectedEndpoint])

  useEffect(() => {
    if (signingSecretReveal || !endpointId) return
    const pendingReveal = getPendingSigningSecretReveal(scope, endpointId)
    if (!pendingReveal) return
    setSigningSecretReveal({ signingSecret: pendingReveal.signingSecret })
  }, [endpointId, scope, signingSecretReveal])

  const filteredEndpoints = useMemo(() => {
    return filterWebhookEndpoints(endpoints, search)
  }, [endpoints, search])

  const deliveryEventPayload = useMemo(() => {
    if (!selectedDelivery) return ''
    return JSON.stringify(
      {
        id: selectedDelivery.eventId,
        type: selectedDelivery.eventType,
        timestamp: selectedDelivery.attemptAt,
        payload: selectedDelivery.eventPayload,
      },
      null,
      2
    )
  }, [selectedDelivery])

  const deliveryResponsePayload = useMemo(() => {
    if (!selectedDelivery) return ''
    return JSON.stringify(
      {
        status: selectedDelivery.status,
        response_code: selectedDelivery.responseCode,
        response_headers: selectedDelivery.responseHeaders,
        response_body: selectedDelivery.responseBody,
      },
      null,
      2
    )
  }, [selectedDelivery])

  const handleDeleteEndpoint = async () => {
    if (!endpointPendingDelete) return
    try {
      await deleteEndpointMutation.mutateAsync({ scope: apiScope, id: endpointPendingDelete.id })
    } catch (error) {
      console.error('Failed to delete webhook endpoint', error)
      return
    }
    if (endpointPendingDelete.id === endpointId) {
      navigateToUrl(navigate, webhooksHref)
    }
    setEndpointIdPendingDelete(null)
    toast.success('Endpoint deleted')
  }

  const handleUpsertEndpoint = async (values: EndpointFormValues) => {
    if (panel === 'create') {
      const input = toEndpointPayload(values)
      let created: WebhookEndpoint
      try {
        created = await createEndpointMutation.mutateAsync({ scope: apiScope, input })
      } catch (error) {
        console.error('Failed to create webhook endpoint', error)
        return
      }
      // The server never echoes the secret back — we already know it, since the
      // user (or the "Generate" button) chose it client-side before submitting.
      setPendingCreatedEndpointId(created.id)
      setPendingSigningSecretReveal(scope, {
        endpointId: created.id,
        signingSecret: input.signingSecret,
      })
      navigateToUrl(navigate, `${webhooksHref}/${encodeURIComponent(created.id)}`)
      setSigningSecretReveal({ signingSecret: input.signingSecret })
      void setPanel(null)
      setEditEnabledOverride(null)
      toast.success('Endpoint created')
      return
    }

    if (panel === 'edit' && selectedEndpoint) {
      try {
        await updateEndpointMutation.mutateAsync({
          scope: apiScope,
          id: selectedEndpoint.id,
          input: toEndpointPayload(values),
        })
      } catch (error) {
        console.error('Failed to update webhook endpoint', error)
        return
      }
      void setPanel(null)
      setEditEnabledOverride(null)
      toast.success('Endpoint updated')
    }
  }

  const handleRegenerateSecret = async () => {
    if (!selectedEndpoint) return
    const nextSecret = generateSigningSecret()
    try {
      await regenerateSecretMutation.mutateAsync({
        scope: apiScope,
        id: selectedEndpoint.id,
        signingSecret: nextSecret,
      })
    } catch (error) {
      console.error('Failed to regenerate webhook signing secret', error)
      return
    }
    setSigningSecretReveal({ signingSecret: nextSecret })
    setShowRegenerateSecretConfirm(false)
    toast.success('Signing secret regenerated')
  }

  const handleSendTestEvent = async (eventType: string) => {
    if (!selectedEndpoint) return
    try {
      await testEndpointMutation.mutateAsync({
        scope: apiScope,
        id: selectedEndpoint.id,
        eventType,
      })
    } catch (error) {
      console.error('Failed to send webhook test event', error)
      return
    }
    // A new delivery is newer than every cursor, so it can only show up on the first page
    setDeliveryPages({ endpointId: selectedEndpoint.id, cursors: [] })
    startAwaitingDelivery()
    toast.success('Test event sent — check deliveries shortly')
  }

  const testEventTypeChoices = selectedEndpoint
    ? selectedEndpoint.eventTypes.includes('*')
      ? eventTypeOptions
      : selectedEndpoint.eventTypes
    : []

  const handleSendTestEventClick = () => {
    if (!selectedEndpoint) return
    if (testEventTypeChoices.length <= 1) {
      const eventType = getTestWebhookEventType(selectedEndpoint.eventTypes, eventTypeOptions)
      if (eventType) handleSendTestEvent(eventType)
      return
    }
    setTestEventType(testEventTypeChoices[0])
    setShowTestEventPicker(true)
  }

  const handleRetryDelivery = async (deliveryId: string) => {
    if (!selectedEndpoint) return
    const delivery = findDeliveryToRetry({
      deliveryId,
      selectedDelivery,
      pageDeliveries: deliveries,
    })
    if (!delivery || delivery.status === 'success') return

    try {
      await retryDeliveryMutation.mutateAsync({
        scope: apiScope,
        endpointId: selectedEndpoint.id,
        id: deliveryId,
      })
    } catch (error) {
      console.error('Failed to retry webhook delivery', error)
      return
    }
    startAwaitingDelivery()
    toast.success('Delivery queued for retry')
  }

  const handleCopy = (value: string, label: string) => {
    copyToClipboard(value)
    toast.success(`Copied ${label}`)
  }

  const isEndpointSheetOpen = panel === 'create' || (panel === 'edit' && !!selectedEndpoint)

  useShortcut(
    SHORTCUT_IDS.PLATFORM_WEBHOOKS_COPY_ENDPOINT_URL,
    () => selectedEndpoint && handleCopy(selectedEndpoint.url, 'endpoint URL'),
    { enabled: isEndpointView && !isEndpointSheetOpen }
  )

  useEffect(() => {
    if (!selectedEndpoint && !!deliveryId) {
      void setDeliveryId(null)
    }
  }, [deliveryId, selectedEndpoint, setDeliveryId])

  useEffect(() => {
    const deliveryUnavailable =
      (isSelectedDeliveryLoaded && !selectedDelivery) || isSelectedDeliveryError
    if (!!deliveryId && deliveryUnavailable) {
      void setDeliveryId(null)
    }
  }, [
    deliveryId,
    isSelectedDeliveryError,
    isSelectedDeliveryLoaded,
    selectedDelivery,
    setDeliveryId,
  ])

  if (!platformWebhooksEnabled) {
    return null
  }

  return (
    <>
      <PlatformWebhooksHeader
        hasSelectedEndpoint={!!selectedEndpoint}
        headerTitle={headerTitle}
        featureKey={LOCAL_STORAGE_KEYS.UI_PREVIEW_PLATFORM_WEBHOOKS}
        headerDescription={headerDescription}
        endpointStatus={
          selectedEndpoint ? (selectedEndpoint.enabled ? 'enabled' : 'disabled') : undefined
        }
        endpointActions={
          selectedEndpoint ? (
            <>
              <Shortcut
                id={SHORTCUT_IDS.PLATFORM_WEBHOOKS_EDIT_ENDPOINT}
                onTrigger={() => {
                  setEditEnabledOverride(null)
                  void setPanel('edit')
                }}
                options={{ enabled: !isEndpointSheetOpen }}
              >
                <Button
                  icon={<PencilIcon size={14} />}
                  onClick={() => {
                    setEditEnabledOverride(null)
                    void setPanel('edit')
                  }}
                >
                  Edit
                </Button>
              </Shortcut>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button icon={<EllipsisVerticalIcon />} className="w-7" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="bottom" className="w-48">
                  <DropdownMenuItem className="gap-x-2" onClick={handleSendTestEventClick}>
                    <SendIcon size={14} className="text-foreground-lighter" />
                    <span>Send test event</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-x-2"
                    onClick={() => setShowRegenerateSecretConfirm(true)}
                  >
                    <RotateCwIcon size={14} className="text-foreground-lighter" />
                    <span>Regenerate secret</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-x-2"
                    onClick={() => setEndpointIdPendingDelete(selectedEndpoint.id)}
                  >
                    <Trash2Icon size={14} className="text-foreground-lighter" />
                    <span>Delete endpoint</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : undefined
        }
        webhooksHref={webhooksHref}
        scopeLabel={scopeLabel}
      />

      <PageContainer size="default">
        <PageSection>
          <PageSectionContent>
            {!selectedEndpoint ? (
              <PlatformWebhooksEndpointList
                filteredEndpoints={filteredEndpoints}
                search={search}
                webhooksHref={webhooksHref}
                onCreateEndpoint={() => void setPanel('create')}
                onDeleteEndpoint={(id) => setEndpointIdPendingDelete(id)}
                onSearchChange={(nextSearch) => void setSearch(nextSearch || null)}
                onViewEndpoint={(id) => {
                  navigateToUrl(navigate, `${webhooksHref}/${encodeURIComponent(id)}`)
                  void setPanel(null)
                }}
              />
            ) : (
              <PlatformWebhooksEndpointDetails
                // A failed refresh keeps the loaded rows, so only report errors when there are none
                deliveriesError={fetchedDeliveries?.length ? null : deliveriesError}
                orgSlug={scope === 'organization' ? slug : undefined}
                projectRef={scope === 'project' ? ref : undefined}
                deliveries={deliveries}
                eventTypeOptions={eventTypeOptions}
                filters={deliveryFilters}
                onFiltersChange={handleDeliveryFiltersChange}
                hasNextPage={hasNextPage}
                hasPreviousPage={hasPreviousPage}
                pageNumber={pageCursors.length + 1}
                // The rows are kept when a refresh fails, so tell the user they may be out of date
                hasRefreshError={!!deliveriesError && !!fetchedDeliveries?.length}
                isLive={isLive}
                isLoadingDeliveries={isLoadingDeliveries}
                isRefetchingDeliveries={isFetchingDeliveries}
                onLiveChange={setIsLive}
                onRefetchDeliveries={refetchDeliveries}
                selectedEndpoint={selectedEndpoint}
                onCopyUrl={() => handleCopy(selectedEndpoint.url, 'endpoint URL')}
                onNextPage={handleNextPage}
                onPreviousPage={handlePreviousPage}
                onOpenDelivery={(id) => {
                  setDeliveryDetailsTab('event')
                  void setDeliveryId(id)
                }}
                onRetryDelivery={handleRetryDelivery}
              />
            )}
          </PageSectionContent>
        </PageSection>
      </PageContainer>

      <PlatformWebhooksDeliveryDetailsSheet
        deliveryDetailsTab={deliveryDetailsTab}
        deliveryEventPayload={deliveryEventPayload}
        deliveryResponsePayload={deliveryResponsePayload}
        open={!!selectedDelivery}
        selectedDelivery={selectedDelivery}
        onCopy={handleCopy}
        onOpenChange={(open) => !open && void setDeliveryId(null)}
        onRetryDelivery={handleRetryDelivery}
        onTabChange={setDeliveryDetailsTab}
      />

      <PlatformWebhooksEndpointSheet
        visible={isEndpointSheetOpen}
        mode={panel === 'create' ? 'create' : 'edit'}
        scope={scope}
        orgSlug={scope === 'project' ? selectedOrganization?.slug : undefined}
        endpoint={panel === 'edit' ? (selectedEndpoint ?? undefined) : undefined}
        enabledOverride={panel === 'edit' ? editEnabledOverride : null}
        eventTypes={eventTypeOptions}
        onClose={() => {
          void setPanel(null)
          setEditEnabledOverride(null)
        }}
        onSubmit={handleUpsertEndpoint}
      />

      <AlertDialog
        open={!!endpointPendingDelete}
        onOpenChange={(open) => !open && setEndpointIdPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete endpoint</AlertDialogTitle>
            <AlertDialogDescription>{deleteEndpointDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          {endpointPendingDelete && (
            <pre className="mx-5 -mt-1 mb-5 overflow-auto whitespace-nowrap rounded-md border border-muted bg-surface-200 px-4 py-3 font-mono text-xs tracking-tight text-foreground">
              {endpointPendingDelete.url}
            </pre>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={handleDeleteEndpoint}>
              Delete endpoint
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showTestEventPicker} onOpenChange={setShowTestEventPicker}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send test event</AlertDialogTitle>
            <AlertDialogDescription>
              Choose which subscribed event type to send as a test.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="px-5 pb-5">
            <Select value={testEventType} onValueChange={setTestEventType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {testEventTypeChoices.map((eventType) => (
                  <SelectItem key={eventType} value={eventType}>
                    {eventType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowTestEventPicker(false)
                handleSendTestEvent(testEventType)
              }}
            >
              Send
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showRegenerateSecretConfirm} onOpenChange={setShowRegenerateSecretConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Regenerate secret</AlertDialogTitle>
            <AlertDialogDescription>
              This will rotate the current signing secret used for webhook signature verification.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="warning" onClick={handleRegenerateSecret}>
              Regenerate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!signingSecretReveal}
        onOpenChange={(open) => {
          if (open) return
          setSigningSecretReveal(null)
          clearPendingSigningSecretReveal(scope)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Signing secret</AlertDialogTitle>
            <AlertDialogDescription>
              Use this secret to verify webhook signatures using the{' '}
              <InlineLink href="https://www.standardwebhooks.com/">Standard Webhooks</InlineLink>{' '}
              specification.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {/* Content */}
          <div className="space-y-4 mx-5 pb-5">
            <div className="space-y-1">
              <Label>Signing secret</Label>
              <Input
                copy
                readOnly
                value={signingSecretReveal?.signingSecret ?? ''}
                onChange={() => {}}
                onCopy={() => toast.success('Copied signing secret')}
              />
            </div>
            <div>
              <Admonition
                type="warning"
                title="This secret won’t be shown again"
                description="Copy and store it securely now. You will not be able to view or copy it again after closing this dialog."
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => {
                setSigningSecretReveal(null)
                clearPendingSigningSecretReveal(scope)
              }}
            >
              I’ve stored the secret
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
