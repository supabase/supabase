import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog'

describe('DialogTitle', () => {
  it('keeps the base font size when a caller passes a text size class', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle className="text-xs">Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>
    )

    const title = screen.getByRole('heading', { name: 'Title' })
    expect(title.className.split(' ').at(-1)).toBe('[font-size:var(--text-base)]!')
  })
})
