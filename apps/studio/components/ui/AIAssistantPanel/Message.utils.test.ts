import { describe, expect, test } from 'vitest'

import { classifyAssistantLink, type StudioLocation } from './Message.utils'

const HOSTED: StudioLocation = { origin: 'https://supabase.com', basePath: '/dashboard' }
const SELF_HOSTED: StudioLocation = { origin: 'http://localhost:8000', basePath: '' }
const PREVIEW: StudioLocation = { origin: 'https://studio-preview.example', basePath: '/dashboard' }

const ENVIRONMENTS = [
  ['hosted', HOSTED],
  ['self-hosted', SELF_HOSTED],
  ['preview', PREVIEW],
] as const

describe('classifyAssistantLink on the hosted dashboard', () => {
  test.each([
    'https://supabase.com/dashboard/project/x/editor',
    '/project/x/editor',
    '/dashboard/project/x/editor',
  ])('opens %s as the same in-app route', (href) => {
    expect(classifyAssistantLink(href, HOSTED)).toEqual({
      kind: 'in-app',
      href: 'https://supabase.com/dashboard/project/x/editor',
    })
  })

  test.each([
    ['https://supabase.com/dashboard/logout', 'https://supabase.com/dashboard/logout'],
    ['/logout', 'https://supabase.com/dashboard/logout'],
    ['https://supabase.com/dashboard/api/x', 'https://supabase.com/dashboard/api/x'],
    [
      '/sign-in?returnTo=https://evil.example',
      'https://supabase.com/dashboard/sign-in?returnTo=https://evil.example',
    ],
    ['https://supabase.com/dashboard', 'https://supabase.com/dashboard'],
    ['/dashboard', 'https://supabase.com/dashboard/'],
    ['/projectx/y', 'https://supabase.com/dashboard/projectx/y'],
    [
      '/project/x/editor?schema=public#h',
      'https://supabase.com/dashboard/project/x/editor?schema=public#h',
    ],
  ])('opens %s in-app as %s', (href, expected) => {
    expect(classifyAssistantLink(href, HOSTED)).toEqual({ kind: 'in-app', href: expected })
  })

  test.each([
    ['https://supabase.com/docs/guides/auth', 'https://supabase.com/docs/guides/auth'],
    ['https://supabase.com/dashboardx', 'https://supabase.com/dashboardx'],
    ['https://supabase.com', 'https://supabase.com/'],
  ])('opens %s in a new tab', (href, expected) => {
    expect(classifyAssistantLink(href, HOSTED)).toEqual({ kind: 'trusted', href: expected })
  })
})

describe('classifyAssistantLink on a self-hosted Studio', () => {
  test.each([
    [
      'http://localhost:8000/project/default/editor',
      'http://localhost:8000/project/default/editor',
    ],
    ['/project/default/editor', 'http://localhost:8000/project/default/editor'],
    ['http://localhost:8000/logout', 'http://localhost:8000/logout'],
    ['/dashboard/project/x', 'http://localhost:8000/dashboard/project/x'],
  ])('opens %s in-app', (href, expected) => {
    expect(classifyAssistantLink(href, SELF_HOSTED)).toEqual({ kind: 'in-app', href: expected })
  })

  test.each([
    'https://supabase.com/dashboard/project/_/sql/new',
    'https://supabase.com/dashboard/logout',
    'https://supabase.com/dashboard',
    'https://supabase.com/docs/x',
  ])('opens %s in a new tab instead of in-app', (href) => {
    expect(classifyAssistantLink(href, SELF_HOSTED)).toEqual({ kind: 'trusted', href })
  })

  test.each([
    'http://localhost:9999/project/default',
    'https://localhost:8000/project/default',
    'http://127.0.0.1:8000/project/default',
  ])('requires confirmation for %s on another origin', (href) => {
    expect(classifyAssistantLink(href, SELF_HOSTED)).toEqual({ kind: 'external' })
  })
})

describe('classifyAssistantLink on a preview deployment', () => {
  test('opens its own dashboard links in-app', () => {
    expect(
      classifyAssistantLink('https://studio-preview.example/dashboard/project/x', PREVIEW)
    ).toEqual({ kind: 'in-app', href: 'https://studio-preview.example/dashboard/project/x' })
  })

  test('requires confirmation for its own origin outside the base path', () => {
    expect(classifyAssistantLink('https://studio-preview.example/other', PREVIEW)).toEqual({
      kind: 'external',
    })
  })

  test('opens hosted dashboard links in a new tab', () => {
    expect(classifyAssistantLink('https://supabase.com/dashboard/project/x', PREVIEW)).toEqual({
      kind: 'trusted',
      href: 'https://supabase.com/dashboard/project/x',
    })
  })
})

describe.each(ENVIRONMENTS)('classifyAssistantLink in every environment (%s)', (_, studio) => {
  test.each([
    '//evil.example/project/x',
    '/\\evil.example/project/x',
    '/\t/evil.example/project/x',
    '/\n/evil.example/project/x',
    ' //evil.example/project/x',
    'https://supabase.com.evil.example/project/x',
    'https://supabase.com@evil.example/project/x',
    'https://user:pw@supabase.com/docs',
    'https://user@supabase.com/dashboard/project/x',
    'http://supabase.com/docs',
    'https://sub.supabase.com/x',
    'https://supabase.co/x',
    'https://supabase.com:8443/docs',
    'https://supabase.com./x',
    'https://supabase.com\t.evil.example/x',
    'https://supabase.com\n.evil.example/x',
    'https://supabase.com .evil.example/x',
    'https://evil.example\\@supabase.com/docs',
    'https://evil.example/https://supabase.com/docs',
    'project/x',
    '#h',
    '?a=b',
    '',
    'not a url',
    'javascript:alert(1)',
    'data:text/html,x',
    'mailto:a@b.c',
  ])('requires confirmation for %j', (href) => {
    expect(classifyAssistantLink(href, studio)).toEqual({ kind: 'external' })
  })

  // In-app navigation drops the origin and base path, which would leave a protocol-relative URL.
  test.each([
    `${studio.origin}${studio.basePath}//evil.example/x`,
    `${studio.origin}${studio.basePath}/\\evil.example/x`,
    `${studio.origin}${studio.basePath}/.//evil.example/x`,
    `${studio.basePath}//evil.example/x`,
    `${studio.basePath}/\\evil.example/x`,
    '/.//evil.example/x',
    '/./\\evil.example/x',
    '/project/..//evil.example/x',
  ])('requires confirmation for %j, whose route path starts with //', (href) => {
    expect(classifyAssistantLink(href, studio)).toEqual({ kind: 'external' })
  })

  test('treats a mixed-case Supabase host as trusted with the normalized URL', () => {
    expect(classifyAssistantLink('https://SUPABASE.com/docs', studio)).toEqual({
      kind: 'trusted',
      href: 'https://supabase.com/docs',
    })
  })

  test('follows the host the URL parser resolves for backslash forms', () => {
    // WHATWG parsing reads the backslash as a path separator, so the host is supabase.com
    // and the normalized href is what gets rendered.
    expect(classifyAssistantLink('https://supabase.com\\@evil.example', studio)).toEqual({
      kind: 'trusted',
      href: 'https://supabase.com/@evil.example',
    })
  })
})
