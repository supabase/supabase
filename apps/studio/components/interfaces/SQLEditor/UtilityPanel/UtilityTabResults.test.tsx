import { act } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { UtilityTabResults } from './UtilityTabResults'
import { sqlEditorSessionState } from '@/state/sql-editor/sql-editor-session-state'
import { translatePage } from '@/tests/lib/browser-translation'
import { customRender } from '@/tests/lib/custom-render'

const SNIPPET_ID = 'snippet-a'

const renderResults = () =>
  customRender(
    <UtilityTabResults
      id={SNIPPET_ID}
      onDebug={vi.fn()}
      buildDebugPrompt={() => 'debug this query'}
    />
  )

describe('UtilityTabResults on a translated page', () => {
  afterEach(() => {
    sqlEditorSessionState.results = {}
  })

  it('switches between the empty, no-rows and error states without a DOM error', async () => {
    const { container } = renderResults()
    expect(container).toHaveTextContent('Click Run to execute your query')

    translatePage(container)
    await act(async () => sqlEditorSessionState.addResult(SNIPPET_ID, []))
    expect(container).toHaveTextContent('Success. No rows returned')

    translatePage(container)
    await act(async () =>
      sqlEditorSessionState.addResultError(SNIPPET_ID, { message: 'syntax error' })
    )
    expect(container).toHaveTextContent('syntax error')

    translatePage(container)
    await act(async () => {
      sqlEditorSessionState.results = {}
    })
    expect(container).toHaveTextContent('Click Run to execute your query')
  })
})
