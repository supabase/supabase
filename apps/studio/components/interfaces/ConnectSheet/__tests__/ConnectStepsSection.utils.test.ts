import { describe, expect, test } from 'vitest'

import type { ConnectMode, ConnectState } from '../Connect.types'
import {
  getConnectCopyProperties,
  resolveContentPath,
  shouldFetchDataApiConfig,
  shouldShowDataApiDisabledWarning,
  shouldShowIpv4AddonNotice,
  shouldShowSelfHostedMcpNotice,
  shouldShowSessionPoolerNotice,
} from '../ConnectStepsSection.utils'

const ALL_MODES: ConnectMode[] = ['framework', 'direct', 'orm', 'mcp', 'server']
const MCP_WITH_DATABASE_TOOLS = {
  mode: 'mcp' as const,
  mcpFeatures: ['database'],
}

describe('getConnectCopyProperties', () => {
  test('describes an app framework snippet copy', () => {
    expect(
      getConnectCopyProperties({ mode: 'framework', framework: 'nextjs', library: 'supabasejs' })
    ).toEqual({
      connectionTab: 'App Frameworks',
      selectedItem: 'Next.js',
      connectionType: 'Framework snippet',
      lang: 'supabasejs',
      source: 'studio',
    })
  })

  test('describes a mobile framework snippet copy', () => {
    expect(
      getConnectCopyProperties({
        mode: 'framework',
        framework: 'flutter',
        library: 'supabaseflutter',
      })
    ).toMatchObject({ connectionTab: 'Mobile Frameworks', selectedItem: 'Flutter' })
  })

  test('describes an ORM snippet copy', () => {
    expect(getConnectCopyProperties({ mode: 'orm', orm: 'prisma' })).toEqual({
      connectionTab: 'ORMs',
      selectedItem: 'Prisma',
      source: 'studio',
    })
  })

  test('labels an install command copy in framework and ORM modes', () => {
    expect(
      getConnectCopyProperties(
        { mode: 'framework', framework: 'nextjs', library: 'supabasejs' },
        'Install command'
      )
    ).toMatchObject({ connectionTab: 'App Frameworks', connectionType: 'Install command' })
    expect(getConnectCopyProperties({ mode: 'orm', orm: 'drizzle' }, 'Install command')).toEqual({
      connectionTab: 'ORMs',
      selectedItem: 'Drizzle',
      connectionType: 'Install command',
      source: 'studio',
    })
  })

  test('describes an MCP command copy with the client label', () => {
    expect(getConnectCopyProperties({ mode: 'mcp', mcpClient: 'codex' }, 'Command Line')).toEqual({
      connectionTab: 'MCP',
      selectedItem: 'Codex',
      connectionType: 'Command Line',
      source: 'studio',
    })
  })

  test('returns undefined for untyped and install command copies in mcp mode', () => {
    expect(getConnectCopyProperties({ mode: 'mcp', mcpClient: 'codex' })).toBeUndefined()
    expect(
      getConnectCopyProperties({ mode: 'mcp', mcpClient: 'codex' }, 'Install command')
    ).toBeUndefined()
  })

  test('labels an install command copy in direct mode', () => {
    expect(getConnectCopyProperties({ mode: 'direct' }, 'Install command')).toEqual({
      connectionTab: 'Connection String',
      connectionType: 'Install command',
      lang: 'bash',
      source: 'studio',
    })
  })

  test('labels file snippet and connection parameter copies in direct mode', () => {
    const state: ConnectState = {
      mode: 'direct',
      connectionType: 'golang',
      connectionMethod: 'transaction',
    }
    expect(getConnectCopyProperties(state)).toEqual({
      connectionTab: 'Connection String',
      selectedItem: 'Golang',
      connectionType: 'File snippet',
      lang: 'go',
      connectionMethod: 'transaction_pooler',
      source: 'studio',
    })
    expect(getConnectCopyProperties({ mode: 'direct' }, 'Connection parameters')).toEqual({
      connectionTab: 'Connection String',
      selectedItem: 'URI',
      connectionType: 'Connection parameters',
      lang: 'bash',
      connectionMethod: 'direct',
      source: 'studio',
    })
  })

  test('labels a typed copy in server mode and ignores untyped copies', () => {
    expect(getConnectCopyProperties({ mode: 'server' }, 'Secret key')).toEqual({
      connectionTab: 'Server',
      connectionType: 'Secret key',
      source: 'studio',
    })
    expect(getConnectCopyProperties({ mode: 'server' })).toBeUndefined()
  })

  test('returns undefined for warehouse mode', () => {
    expect(getConnectCopyProperties({ mode: 'warehouse' })).toBeUndefined()
    expect(getConnectCopyProperties({ mode: 'warehouse' }, 'Install command')).toBeUndefined()
  })
})

describe('shouldFetchDataApiConfig', () => {
  test('returns true for framework mode', () => {
    expect(shouldFetchDataApiConfig({ mode: 'framework' })).toBe(true)
  })

  test.each(['direct', 'orm', 'server', 'mcp'] as const)('returns false for %s mode', (mode) => {
    expect(shouldFetchDataApiConfig({ mode })).toBe(false)
  })

  test('returns false for mcp even when database tools are selected', () => {
    expect(shouldFetchDataApiConfig(MCP_WITH_DATABASE_TOOLS)).toBe(false)
  })
})

describe('shouldShowDataApiDisabledWarning', () => {
  test.each(ALL_MODES)('returns false while pending for %s mode', (mode) => {
    expect(
      shouldShowDataApiDisabledWarning({
        mode,
        isDataApiEnabled: false,
        isPending: true,
        isError: false,
      })
    ).toBe(false)
  })

  test('returns false when config query errored', () => {
    expect(
      shouldShowDataApiDisabledWarning({
        mode: 'framework',
        isDataApiEnabled: false,
        isPending: false,
        isError: true,
      })
    ).toBe(false)
  })

  test('returns true for framework when Data API is disabled', () => {
    expect(
      shouldShowDataApiDisabledWarning({
        mode: 'framework',
        isDataApiEnabled: false,
        isPending: false,
        isError: false,
      })
    ).toBe(true)
  })

  test.each(['direct', 'orm', 'server', 'mcp'] as const)(
    'returns false for %s when Data API is disabled',
    (mode) => {
      expect(
        shouldShowDataApiDisabledWarning({
          mode,
          isDataApiEnabled: false,
          isPending: false,
          isError: false,
        })
      ).toBe(false)
    }
  )

  test('returns false for mcp with database tools selected when Data API is disabled', () => {
    expect(
      shouldShowDataApiDisabledWarning({
        ...MCP_WITH_DATABASE_TOOLS,
        isDataApiEnabled: false,
        isPending: false,
        isError: false,
      })
    ).toBe(false)
  })

  test('returns false when framework mode has Data API enabled', () => {
    expect(
      shouldShowDataApiDisabledWarning({
        mode: 'framework',
        isDataApiEnabled: true,
        isPending: false,
        isError: false,
      })
    ).toBe(false)
  })
})

describe('resolveContentPath', () => {
  test('replaces multiple placeholders with state values', () => {
    const state: ConnectState = {
      mode: 'framework',
      framework: 'nextjs',
      frameworkVariant: 'app',
      library: 'supabasejs',
    }
    expect(resolveContentPath('{{framework}}/{{frameworkVariant}}/{{library}}', state)).toBe(
      'nextjs/app/supabasejs'
    )
  })

  test('filters out segments that resolve to an empty/missing state value', () => {
    const state: ConnectState = { mode: 'framework', framework: 'nextjs' }
    expect(resolveContentPath('{{framework}}/{{frameworkVariant}}', state)).toBe('nextjs')
  })

  test('returns the template unchanged when it has no placeholders', () => {
    const state: ConnectState = { mode: 'direct' }
    expect(resolveContentPath('steps/install', state)).toBe('steps/install')
  })
})

describe('shouldShowIpv4AddonNotice', () => {
  const BASE: Parameters<typeof shouldShowIpv4AddonNotice>[0] = {
    isPlatform: true,
    isAws: true,
    isIpv4Enabled: true,
    mode: 'direct',
    connectionMethod: 'direct',
    useSharedPooler: false,
    hasDedicatedPooler: true,
    hasIpv4Addon: false,
    isHighAvailability: false,
  }

  test('returns true for a direct connection with no IPv4 addon', () => {
    expect(shouldShowIpv4AddonNotice(BASE)).toBe(true)
  })

  test('returns true for the transaction pooler when not using the shared pooler', () => {
    expect(
      shouldShowIpv4AddonNotice({
        ...BASE,
        connectionMethod: 'transaction',
        useSharedPooler: false,
      })
    ).toBe(true)
  })

  test.each<[string, Partial<typeof BASE>]>([
    [
      'the transaction pooler via the shared pooler (already IPv4)',
      { connectionMethod: 'transaction', useSharedPooler: true },
    ],
    [
      'the transaction pooler when there is no dedicated pooler (shared pooler is IPv4)',
      { connectionMethod: 'transaction', hasDedicatedPooler: false },
    ],
    ['the session pooler (has its own notice)', { connectionMethod: 'session' }],
    ['the IPv4 addon is already enabled', { hasIpv4Addon: true }],
    ['not in direct mode', { mode: 'framework' }],
    ['self-hosted (not platform)', { isPlatform: false }],
    ['not on AWS (e.g. Multigres/Fly)', { isAws: false }],
    ['the IPv4 add-on is not enabled for the project', { isIpv4Enabled: false }],
    ['high-availability projects', { isHighAvailability: true }],
  ])('returns false for %s', (_label, overrides) => {
    expect(shouldShowIpv4AddonNotice({ ...BASE, ...overrides })).toBe(false)
  })
})

describe('shouldShowSessionPoolerNotice', () => {
  const BASE: Parameters<typeof shouldShowSessionPoolerNotice>[0] = {
    isPlatform: true,
    mode: 'direct',
    connectionMethod: 'session',
  }

  test('returns true for the session pooler on platform in direct mode', () => {
    expect(shouldShowSessionPoolerNotice(BASE)).toBe(true)
  })

  test.each<[string, Partial<typeof BASE>]>([
    ['self-hosted (not platform)', { isPlatform: false }],
    ['not in direct mode', { mode: 'framework' }],
    ['a non-session connection method', { connectionMethod: 'transaction' }],
  ])('returns false for %s', (_label, overrides) => {
    expect(shouldShowSessionPoolerNotice({ ...BASE, ...overrides })).toBe(false)
  })
})

describe('shouldShowSelfHostedMcpNotice', () => {
  test('returns true for mcp mode when self-hosted', () => {
    expect(shouldShowSelfHostedMcpNotice({ isSelfHosted: true, mode: 'mcp' })).toBe(true)
  })

  test('returns false for mcp mode on platform', () => {
    expect(shouldShowSelfHostedMcpNotice({ isSelfHosted: false, mode: 'mcp' })).toBe(false)
  })

  test('returns false when self-hosted but not in mcp mode', () => {
    expect(shouldShowSelfHostedMcpNotice({ isSelfHosted: true, mode: 'direct' })).toBe(false)
  })
})
