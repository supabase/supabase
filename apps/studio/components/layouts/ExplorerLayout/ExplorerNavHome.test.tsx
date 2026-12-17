import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { ExplorerNavHome } from './ExplorerNavHome'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: 'default' }),
}))

vi.mock('./ExplorerProvider', () => ({
  useExplorerDeleteItem: () => ({ onSelectDelete: vi.fn() }),
}))

vi.mock('@/components/interfaces/Explorer/hooks', () => ({
  useCreateQuery: () => ({ createQuery: vi.fn() }),
}))

const mockContentCount = ({ snippets }: { snippets: number }) =>
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/content/count',
    response: ({ request }) => {
      const isSnippetCount = new URL(request.url).searchParams.get('type') === 'sql'
      return HttpResponse.json({ favorites: 0, private: isSnippetCount ? snippets : 0, shared: 0 })
    },
  })

describe('ExplorerNavHome', () => {
  // People with existing snippets must still be able to reach them after moving to Explorer
  it('lists Snippets for a project that already has some', async () => {
    mockContentCount({ snippets: 3 })
    customRender(<ExplorerNavHome onSelectSection={vi.fn()} />)

    expect(await screen.findByRole('button', { name: /Snippets/ })).toHaveTextContent('3')
  })

  // New work belongs in notebooks, so a project without snippets is never offered them
  it('leaves Snippets out for a project that has none', async () => {
    mockContentCount({ snippets: 0 })
    customRender(<ExplorerNavHome onSelectSection={vi.fn()} />)

    expect(await screen.findByRole('button', { name: /Notebooks.*0/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Snippets/ })).not.toBeInTheDocument()
  })
})
