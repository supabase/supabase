import type { HomeProjectCredentialCopiedEvent } from 'common/telemetry-constants'

import type { ConnectionStringPooler } from '@/components/interfaces/ConnectSheet/Connect.types'
import { toSafeConnectionString } from '@/components/interfaces/ConnectSheet/ConnectionString.utils'

export type ConnectionOption = {
  credentialType: Exclude<
    HomeProjectCredentialCopiedEvent['properties']['credentialType'],
    'project_url' | 'publishable_key'
  >
  label: string
  /** When to use this connection, in a few words */
  description: string
  uri: string
}

/** A database's connection strings, each in the form the Connect sheet copies */
export function getCopyableConnectionStrings(pooler: ConnectionStringPooler) {
  return {
    direct: toSafeConnectionString(pooler.direct ?? ''),
    sessionPooler: toSafeConnectionString(pooler.sessionShared),
    transactionPooler: toSafeConnectionString(pooler.transactionShared),
    dedicatedPooler: toSafeConnectionString(pooler.transactionDedicated ?? ''),
  }
}

/**
 * Orders a project's connection strings for copying, session pooler first
 * because it's the one people copy most from the Connect sheet. With a
 * dedicated pooler, the shared transaction pooler is offered as the IPv4
 * option, matching the Connect sheet's "Use IPv4 connection" switch. Each
 * distinct string appears once: projects without a pooler (local CLI, high
 * availability) resolve every option to the direct connection.
 */
export function getConnectionOptions(pooler?: ConnectionStringPooler): ConnectionOption[] {
  if (!pooler) return []

  // The IPv4 add-on makes direct and dedicated pooler connections reachable over IPv4
  const ipv6Note = pooler.ipv4SupportedForDedicatedPooler ? '' : ' IPv6 only.'
  const strings = getCopyableConnectionStrings(pooler)
  const hasDedicatedPooler = !!strings.dedicatedPooler

  const candidates: ConnectionOption[] = [
    {
      credentialType: 'session_pooler_connection_string',
      label: 'Session pooler',
      description: 'For persistent servers on IPv4 networks.',
      uri: strings.sessionPooler,
    },
    {
      credentialType: 'direct_connection_string',
      label: 'Direct connection',
      description: `For persistent servers and migrations.${ipv6Note}`,
      uri: strings.direct,
    },
    ...(hasDedicatedPooler
      ? [
          {
            credentialType: 'dedicated_pooler_connection_string' as const,
            label: 'Transaction pooler',
            description: `For serverless and edge functions, through your dedicated pooler.${ipv6Note}`,
            uri: strings.dedicatedPooler,
          },
          {
            credentialType: 'transaction_pooler_connection_string' as const,
            label: 'Transaction pooler (IPv4)',
            description: 'For serverless and edge functions on IPv4 networks.',
            uri: strings.transactionPooler,
          },
        ]
      : [
          {
            credentialType: 'transaction_pooler_connection_string' as const,
            label: 'Transaction pooler',
            description: 'For serverless and edge functions with many short-lived connections.',
            uri: strings.transactionPooler,
          },
        ]),
  ]

  const seen = new Set<string>()
  return candidates.filter(({ credentialType, uri }) => {
    if (!uri || seen.has(uri)) return false
    // Without a pooler every slot holds the direct string, which keeps its own name
    if (uri === strings.direct && credentialType !== 'direct_connection_string') return false
    seen.add(uri)
    return true
  })
}
