import { act, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { UtilityTabResults } from './UtilityTabResults'
import { DatabaseSelectorStateContextProvider } from '@/state/database-selector'
import { sqlEditorSessionState } from '@/state/sql-editor/sql-editor-session-state'
import { customRender } from '@/tests/lib/custom-render'
import { simulateBrowserTranslation } from '@/tests/lib/simulate-browser-translation'
import { resetSqlEditorStores, setupSqlEditorMocks } from '@/tests/lib/sql-editor-test-utils'

const SNIPPET_ID = 'snippet-1'

const RESULT_STATES = {
  'no result': () => {},
  'no rows': () => sqlEditorSessionState.addResult(SNIPPET_ID, [], 100),
  'a syntax error': () =>
    sqlEditorSessionState.addResultError(
      SNIPPET_ID,
      {
        message: 'syntax error at or near "x"',
        formattedError: 'ERROR: 42601: syntax error at or near "x"\nLINE 1: x\n        ^',
      },
      100
    ),
  'an error message': () =>
    sqlEditorSessionState.addResultError(SNIPPET_ID, {
      message: 'relation "foo" does not exist',
    }),
  'a timeout': () =>
    sqlEditorSessionState.addResultError(
      SNIPPET_ID,
      { message: 'canceling statement due to statement timeout' },
      100
    ),
}

type ResultState = keyof typeof RESULT_STATES

const EXPECTED_TEXT: Record<ResultState, string> = {
  'no result': 'to execute your query',
  'no rows': 'Success. No rows returned',
  'a syntax error': 'syntax error at or near "x"',
  'an error message': 'relation "foo" does not exist',
  'a timeout': 'SQL query ran into an upstream timeout',
}

const renderResults = () =>
  customRender(
    <DatabaseSelectorStateContextProvider>
      <UtilityTabResults id={SNIPPET_ID} onDebug={() => {}} buildDebugPrompt={() => ''} />
    </DatabaseSelectorStateContextProvider>
  )

describe('UtilityTabResults with browser translation', () => {
  let stopTranslation: (() => void) | undefined

  beforeEach(() => {
    resetSqlEditorStores()
    setupSqlEditorMocks()
    stopTranslation = simulateBrowserTranslation()
  })

  afterEach(() => stopTranslation?.())

  // Switching snippets moves the panel straight from one state to another without the
  // "Running..." state in between.
  it.each<[ResultState, ResultState]>([
    ['no result', 'no rows'],
    ['a syntax error', 'a timeout'],
    ['an error message', 'a timeout'],
    ['a timeout', 'a syntax error'],
  ])('switches from %s to %s without crashing', async (from, to) => {
    RESULT_STATES[from]()
    renderResults()
    await waitFor(() => expect(document.body.textContent).toContain(EXPECTED_TEXT[from]))

    act(() => {
      delete sqlEditorSessionState.results[SNIPPET_ID]
      RESULT_STATES[to]()
    })

    // A crash unmounts the panel, so the next state never shows
    await waitFor(() => expect(document.body.textContent).toContain(EXPECTED_TEXT[to]))
  })
})
