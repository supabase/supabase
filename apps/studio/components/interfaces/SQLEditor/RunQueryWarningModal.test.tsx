import { describe, expect, it, vi } from 'vitest'

import { RunQueryWarningModal } from './RunQueryWarningModal'
import { translatePage } from '@/tests/lib/browser-translation'
import { customRender } from '@/tests/lib/custom-render'

describe('RunQueryWarningModal on a translated page', () => {
  it('changes its description when the issues change without a DOM error', () => {
    const props = { visible: true, onCancel: vi.fn(), onConfirm: vi.fn() }
    const { rerender, getByRole } = customRender(
      <RunQueryWarningModal {...props} potentialIssues={{ hasUpdateWithoutWhere: true }} />
    )
    translatePage()

    rerender(
      <RunQueryWarningModal
        {...props}
        potentialIssues={{ createTablesMissingRLS: [{ tableName: 'todos' }] }}
      />
    )
    expect(getByRole('alertdialog')).toHaveTextContent('without enabling Row Level Security')
    translatePage()

    // The parent clears the issues as the dialog closes, while it is still on screen.
    rerender(<RunQueryWarningModal {...props} potentialIssues={undefined} />)
    expect(getByRole('alertdialog')).toHaveTextContent('Are you sure you want to run this query?')
  })
})
