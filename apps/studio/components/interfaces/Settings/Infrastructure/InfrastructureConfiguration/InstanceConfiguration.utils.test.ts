import { Edge, Node } from '@xyflow/react'
import { describe, expect, it } from 'vitest'

import { NODE_CARD_WIDTH, NODE_HEIGHT_FALLBACKS } from './InstanceConfiguration.constants'
import {
  addRegionNodes,
  formatSeconds,
  generateNodesAndEdges,
  getDagreGraphLayout,
} from './InstanceConfiguration.utils'
import type { Database } from '@/data/read-replicas/replicas-query'

it('keeps interleaved replicas inside their own region boxes without reordering the input', () => {
  const primary: Database = {
    identifier: 'primary',
    region: 'us-east-1',
    cloud_provider: 'AWS',
    status: 'ACTIVE_HEALTHY',
    inserted_at: '2024-01-01T00:00:00Z',
    connectionString: null,
    connection_string_read_only: null,
    db_host: 'localhost',
    db_name: 'postgres',
    db_port: 5432,
    db_user: 'postgres',
    restUrl: '',
    size: null,
  }
  const replicas = [
    { ...primary, identifier: 'a1', region: 'eu-west-1' },
    { ...primary, identifier: 'b1', region: 'us-east-1' },
    { ...primary, identifier: 'a2', region: 'eu-west-1' },
  ]

  const graph = generateNodesAndEdges({ primary, replicas, loadBalancers: [] })
  const layout = getDagreGraphLayout(graph.nodes, graph.edges)
  const { nodes } = addRegionNodes(layout.nodes, layout.edges)

  expect(replicas.map((db) => db.identifier)).toEqual(['a1', 'b1', 'a2'])
  const byPosition = nodes
    .filter((node) => node.type === 'READ_REPLICA')
    .sort((a, b) => a.position.x - b.position.x)
  expect(byPosition.map((node) => node.id)).toEqual(['a1', 'a2', 'b1'])

  const region = nodes.find((node) => node.id === 'WEST_EU')!
  const right = region.position.x + region.width!
  const [a1, a2, b1] = byPosition
  expect(a1.position.x).toBeGreaterThanOrEqual(region.position.x)
  expect(a2.position.x + NODE_CARD_WIDTH).toBeLessThanOrEqual(right)
  expect(b1.position.x).toBeGreaterThan(right)
})

const makeNodes = (): Node[] => [
  { id: 'primary', position: { x: 0, y: 0 }, data: {}, type: 'PRIMARY' },
  { id: 'replica', position: { x: 0, y: 0 }, data: {}, type: 'READ_REPLICA' },
]

const edges: Edge[] = [{ id: 'primary-replica', source: 'primary', target: 'replica' }]

// Vertical gap between a node's bottom edge and the next rank's top edge.
const getRankGap = (nodes: Node[]) =>
  nodes[1].position.y - (nodes[0].position.y + NODE_HEIGHT_FALLBACKS.PRIMARY)

describe('getDagreGraphLayout', () => {
  it('separates ranks by the default ranksep', () => {
    const { nodes } = getDagreGraphLayout(makeNodes(), edges)
    expect(getRankGap(nodes)).toBe(60)
  })

  it('separates ranks by a custom ranksep', () => {
    const { nodes } = getDagreGraphLayout(makeNodes(), edges, { ranksep: 96 })
    expect(getRankGap(nodes)).toBe(96)
  })
})

describe('formatSeconds', () => {
  it.each([
    [0, '0s'],
    [0.5, '0s'],
    [60, '1m'],
    [3605, '1h 5s'],
    [3661.9, '1h 1m 1s'],
  ])('formats a replica setup estimate of %s seconds as %s', (seconds, expected) => {
    expect(formatSeconds(seconds)).toBe(expected)
  })
})
