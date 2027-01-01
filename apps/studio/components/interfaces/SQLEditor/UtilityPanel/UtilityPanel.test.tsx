import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import { UtilityPanel } from './UtilityPanel'
import { DatabaseSelectorStateContextProvider } from '@/state/database-selector'
import { sqlEditorSessionState } from '@/state/sql-editor/sql-editor-session-state'
import { clickDropdown } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { resetSqlEditorStores, setupSqlEditorMocks } from '@/tests/lib/sql-editor-test-utils'

const SNIPPET_ID = 'snippet-1'

const panel = (isExecuting: boolean) => (
  <DatabaseSelectorStateContextProvider>
    <UtilityPanel
      id={SNIPPET_ID}
      isExecuting={isExecuting}
      onDebug={() => {}}
      buildDebugPrompt={() => ''}
    />
  </DatabaseSelectorStateContextProvider>
)

describe('UtilityPanel', () => {
  beforeEach(() => {
    resetSqlEditorStores()
    setupSqlEditorMocks()
  })

  it('hides the previous export while the next query runs in the same snippet', async () => {
    const user = userEvent.setup()
    sqlEditorSessionState.addResult(SNIPPET_ID, [{ name: 'Alice' }])
    const { rerender } = customRender(panel(false))
    clickDropdown(screen.getByRole('button', { name: 'Export' }))
    expect(await screen.findByRole('menuitem', { name: /Copy as JSON/ })).toBeInTheDocument()

    rerender(panel(true))
    expect(screen.getByText('Running...')).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: /Copy as JSON/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument()

    const nextRows = [{ name: 'Bob' }, { name: 'Carla' }]
    act(() => {
      sqlEditorSessionState.addResult(SNIPPET_ID, nextRows)
    })
    rerender(panel(false))
    clickDropdown(screen.getByRole('button', { name: 'Export' }))
    await user.click(await screen.findByRole('menuitem', { name: /Copy as JSON/ }))
    await waitFor(async () =>
      expect(JSON.parse(await navigator.clipboard.readText())).toEqual(nextRows)
    )
  })

  it('only copies the new results with the JSON shortcut after the query finishes', async () => {
    const user = userEvent.setup()
    const shortcut = '{Control>}{Shift>}j{/Shift}{/Control}'
    sqlEditorSessionState.addResult(SNIPPET_ID, [{ name: 'Alice' }])
    const { rerender } = customRender(panel(false))
    await navigator.clipboard.writeText('unchanged')

    rerender(panel(true))
    await user.tab()
    await user.keyboard(shortcut)
    expect(await navigator.clipboard.readText()).toBe('unchanged')

    const nextRows = [{ name: 'Bob' }]
    act(() => {
      sqlEditorSessionState.addResult(SNIPPET_ID, nextRows)
    })
    rerender(panel(false))
    await user.keyboard(shortcut)
    await waitFor(async () =>
      expect(JSON.parse(await navigator.clipboard.readText())).toEqual(nextRows)
    )
  })
})
