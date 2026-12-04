import { beforeEach, describe, expect, it, vi } from 'vitest'

import { posthogClient } from './posthog-client'
import { sendTelemetryEvent } from './telemetry'
import type { TelemetryEvent } from './telemetry-constants'
import { buildTelemetryEventRequest, setTelemetryFeatureFlags } from './telemetry-event'

const { consent, platform, post } = vi.hoisted(() => ({
  consent: { value: true },
  platform: { value: undefined as string | undefined },
  post: vi.fn(() => Promise.resolve()),
}))

vi.mock('./consent-state', () => ({
  hasConsented: () => consent.value,
  useConsentState: () => ({ hasAccepted: consent.value }),
}))
vi.mock('./telemetry-utils', () => ({
  getSharedTelemetryData: () => ({ page_title: 'Page', session_id: 'cookie-session' }),
  getTelemetryCookieOptions: () => ({}),
  getTelemetryPlatform: () => platform.value,
}))
vi.mock('./fetchWrappers', () => ({ post }))
vi.mock('./auth', () => ({ useUser: () => null }))

const API_URL = 'https://api.example.com'

beforeEach(() => {
  consent.value = true
  platform.value = undefined
  setTelemetryFeatureFlags({})
  post.mockClear()
})

describe('buildTelemetryEventRequest', () => {
  it('returns null without consent', () => {
    consent.value = false
    expect(
      buildTelemetryEventRequest(API_URL, {
        action: 'explorer_banner_exposed',
        groups: { project: 'p', organization: 'o' },
      })
    ).toBeNull()
  })

  it('sets the Explorer page title for explorer_ events only', () => {
    const explorer = buildTelemetryEventRequest(API_URL, {
      action: 'explorer_banner_exposed',
      groups: { project: 'p', organization: 'o' },
    })
    const other = buildTelemetryEventRequest(API_URL, {
      action: 'kb_search_submitted',
      properties: { queryLength: 3, queryWordCount: 1, resultCount: 1, hasResults: true },
    })
    expect(explorer?.body.page_title).toBe('Explorer')
    expect(other?.body.page_title).toBe('Page')
  })

  it('drops an Unknown project, and all groups when the organization is Unknown too', () => {
    const projectOnly = buildTelemetryEventRequest(API_URL, {
      action: 'explorer_banner_exposed',
      groups: { project: 'Unknown', organization: 'o' },
    })
    const both = buildTelemetryEventRequest(API_URL, {
      action: 'explorer_banner_exposed',
      groups: { project: 'Unknown', organization: 'Unknown' },
    })
    expect(projectOnly?.body.groups).toEqual({ organization: 'o' })
    expect(both?.body).not.toHaveProperty('groups')
  })

  it('targets the platform endpoint and sets keepalive by action', () => {
    const click = buildTelemetryEventRequest(API_URL, {
      action: 'kb_search_result_clicked',
      properties: { resultPath: '/kb/a', resultPosition: 1, resultCount: 1 },
    })
    const submit = buildTelemetryEventRequest(API_URL, {
      action: 'kb_search_submitted',
      properties: { queryLength: 3, queryWordCount: 1, resultCount: 1, hasResults: true },
    })
    expect(click?.url).toBe('https://api.example.com/platform/telemetry/event')
    expect(click?.keepalive).toBe(true)
    expect(submit?.keepalive).toBe(false)
  })

  it("adds the app's platform to custom_properties only once it is set", () => {
    const event = {
      action: 'kb_search_submitted',
      properties: { queryLength: 3, queryWordCount: 1, resultCount: 1, hasResults: true },
    } as const
    const unset = buildTelemetryEventRequest(API_URL, event)
    platform.value = 'kb'
    const set = buildTelemetryEventRequest(API_URL, event)

    expect(unset?.body.custom_properties).toStrictEqual(event.properties)
    expect(set?.body.custom_properties).toStrictEqual({ ...event.properties, platform: 'kb' })
  })

  it('stamps each PostHog flag as $feature/<key>, with the caller winning on the same key', () => {
    const properties = {
      query: 'abc',
      queryLength: 3,
      queryWordCount: 1,
      resultCount: 1,
      hasResults: true,
    }
    setTelemetryFeatureFlags({ flagA: 'test', flagB: false })

    const stamped = buildTelemetryEventRequest(API_URL, {
      action: 'kb_search_submitted',
      properties,
    })
    const overridden = buildTelemetryEventRequest(API_URL, {
      action: 'kb_search_submitted',
      properties: { ...properties, '$feature/flagA': 'control' },
    } as TelemetryEvent)

    expect(stamped?.body.custom_properties).toStrictEqual({
      '$feature/flagA': 'test',
      '$feature/flagB': false,
      ...properties,
    })
    expect(overridden?.body.custom_properties).toMatchObject({
      '$feature/flagA': 'control',
      '$feature/flagB': false,
    })
  })

  it('merges shared properties as defaults without overwriting defined event properties or letting undefined clear them', () => {
    const sharedProperties = {
      feature_area: 'Settings' as const,
      resource_type: 'key' as const,
      source: 'other' as const,
    }

    const withEventSource = buildTelemetryEventRequest(
      API_URL,
      {
        action: 'api_key_created',
        properties: { keyType: 'publishable', source: 'create_dialog' },
        groups: { project: 'p', organization: 'o' },
      },
      '/project/[ref]/settings/api-keys',
      sharedProperties
    )
    const withUndefinedEventSource = buildTelemetryEventRequest(
      API_URL,
      {
        action: 'dashboard_error_created',
        properties: { source: undefined, errorCategory: 'api' },
        groups: { project: 'p', organization: 'o' },
      },
      '/project/[ref]/settings/api-keys',
      sharedProperties
    )

    expect(withEventSource?.body.custom_properties).toStrictEqual({
      feature_area: 'Settings',
      resource_type: 'key',
      keyType: 'publishable',
      source: 'create_dialog',
    })
    expect(withUndefinedEventSource?.body.custom_properties).toStrictEqual({
      feature_area: 'Settings',
      resource_type: 'key',
      source: 'other',
      errorCategory: 'api',
    })
  })

  it('sends the live PostHog session id, and the cookie one until PostHog has loaded', () => {
    const event = {
      action: 'kb_search_submitted',
      properties: {
        query: 'abc',
        queryLength: 3,
        queryWordCount: 1,
        resultCount: 1,
        hasResults: true,
      },
    } as const
    const refreshSessionId = vi.spyOn(posthogClient, 'refreshSessionId')

    refreshSessionId.mockReturnValueOnce('live-session')
    const loaded = buildTelemetryEventRequest(API_URL, event)
    refreshSessionId.mockReturnValueOnce(undefined)
    const notLoaded = buildTelemetryEventRequest(API_URL, event)

    expect(loaded?.body).toHaveProperty('session_id', 'live-session')
    expect(notLoaded?.body).toHaveProperty('session_id', 'cookie-session')
  })

  it('builds the same endpoint whether the API URL has a trailing slash or /platform', () => {
    const event = {
      action: 'kb_search_submitted',
      properties: { queryLength: 3, queryWordCount: 1, resultCount: 1, hasResults: true },
    } as const
    for (const apiUrl of [
      'https://api.example.com/',
      'https://api.example.com/platform',
      'https://api.example.com/platform/',
      'https://api.example.com//',
      'https://api.example.com/platform//',
    ]) {
      expect(buildTelemetryEventRequest(apiUrl, event)?.url).toBe(
        'https://api.example.com/platform/telemetry/event'
      )
    }
  })
})

describe('sendTelemetryEvent', () => {
  it('posts the built request with the v2 header and keepalive', async () => {
    await sendTelemetryEvent(API_URL, {
      action: 'kb_search_result_clicked',
      properties: { resultPath: '/kb/a', resultPosition: 2, resultCount: 3 },
    })
    expect(post).toHaveBeenCalledWith(
      'https://api.example.com/platform/telemetry/event',
      expect.objectContaining({
        action: 'kb_search_result_clicked',
        custom_properties: { resultPath: '/kb/a', resultPosition: 2, resultCount: 3 },
      }),
      { headers: { Version: '2' }, keepalive: true }
    )
  })

  it('posts nothing without consent', async () => {
    consent.value = false
    await sendTelemetryEvent(API_URL, {
      action: 'kb_search_submitted',
      properties: { queryLength: 3, queryWordCount: 1, resultCount: 1, hasResults: true },
    })
    expect(post).not.toHaveBeenCalled()
  })
})
