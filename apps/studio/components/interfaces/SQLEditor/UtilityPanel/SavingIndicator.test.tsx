import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import SavingIndicator from './SavingIndicator'
import { SqlEditorSaveCoordinatorProvider } from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState } from '@/state/sql-editor/sql-editor-state'
import { customRender } from '@/tests/lib/custom-render'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { resetSqlEditorStores, seedSnippet } from '@/tests/lib/sql-editor-test-utils'

const indicator = (id: string) => (
  <SqlEditorSaveCoordinatorProvider>
    <SavingIndicator id={id} />
  </SqlEditorSaveCoordinatorProvider>
)

describe('SavingIndicator', () => {
  beforeEach(() => {
    resetSqlEditorStores()
    seedSnippet({ id: 'a' })
    seedSnippet({ id: 'b' })
    sqlEditorState.snippets.a.snippet.status = 'saving'
  })

  it('shows the error on the active snippet after another snippet saves', async () => {
    const user = userEvent.setup()
    sqlEditorState.snippets.b.snippet.status = 'save_failed'
    const { rerender } = customRender(indicator('a'), {
      profileContext: createMockProfileContext(),
    })

    await act(async () => {
      sqlEditorState.snippets.a.snippet.status = 'saved'
    })
    rerender(indicator('b'))

    await user.tab()
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus()
    await user.tab()
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Failed to save changes')
  })

  it('does not announce a save when switching to an already saved snippet', () => {
    sqlEditorState.snippets.b.snippet.status = 'saved'
    const { rerender } = customRender(indicator('a'), {
      profileContext: createMockProfileContext(),
    })

    rerender(indicator('b'))

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('clears the confirmation when switching between saved snippets', async () => {
    const user = userEvent.setup()
    sqlEditorState.snippets.b.snippet.status = 'saved'
    const { rerender } = customRender(indicator('a'), {
      profileContext: createMockProfileContext(),
    })

    await act(async () => {
      sqlEditorState.snippets.a.snippet.status = 'saved'
    })
    await user.tab()
    expect(await screen.findByRole('tooltip')).toHaveTextContent('All changes saved')

    rerender(indicator('b'))
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
