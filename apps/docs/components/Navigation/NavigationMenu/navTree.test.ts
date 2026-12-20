import { describe, expect, it } from 'vitest'

import * as navItems from './NavigationMenu.constants'
import { buildNavTree, type NavTreeNode } from './navTree'

describe('buildNavTree', () => {
  const tree = buildNavTree('docs', navItems)

  it('uses the top nav as the first level', () => {
    expect(tree.name).toBe('docs')
    expect(tree.root.label).toBe('Supabase Docs')
    expect(tree.root.children.map((node) => node.label)).toEqual([
      'Start',
      'Products',
      'Develop and deploy',
      'Run and manage',
      'Self-hosting',
      'Reference',
      'Resources',
    ])
    expect(tree.root.children[0].route).toBe('/guides/getting-started')
  })

  it('expands a top nav entry that names a sidebar group into that group only', () => {
    expect(pathsTo(tree.root, '/guides/platform/ssl-enforcement')).toEqual([
      ['Run and manage', 'Network, SSL and domains'],
      ['Run and manage', 'Network, SSL and domains', 'SSL enforcement'],
    ])
  })

  it('is five levels deep, counting the top nav as level one', () => {
    expect(Math.max(...tree.root.children.map((node) => depth(node)))).toBe(5)
  })

  it('contains the source pages the evals start from', () => {
    const routes = [
      '/guides/getting-started/api-keys',
      '/guides/deployment/going-into-prod',
      '/guides/database/postgres/postgres-log-config',
      '/guides/deployment/branching/integrations',
      '/guides/platform/database-token-access',
      '/guides/local-development/testing/overview',
    ]

    expect(routes.filter((route) => pathsTo(tree.root, route).length === 0)).toEqual([])
  })
})

function depth(node: NavTreeNode): number {
  return 1 + Math.max(0, ...(node.children ?? []).map((child) => depth(child)))
}

function pathsTo(node: NavTreeNode, route: string, path: string[] = []): string[][] {
  const here = node.route === route ? [path] : []
  return [
    ...here,
    ...(node.children ?? []).flatMap((child) => pathsTo(child, route, [...path, child.label])),
  ]
}
