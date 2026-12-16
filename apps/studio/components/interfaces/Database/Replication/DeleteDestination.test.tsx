import { screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { DeleteDestination } from './DeleteDestination'
import { customRender } from '@/tests/lib/custom-render'

test('closes an open deletion confirmation when a move blocks deletion', () => {
  const setVisible = vi.fn()
  const onDelete = vi.fn()
  const renderDialog = (lifecycleState: 'ready' | 'moving') => (
    <DeleteDestination
      visible
      isLoading={false}
      name="Warehouse"
      lifecycleState={lifecycleState}
      setVisible={setVisible}
      onDelete={onDelete}
    />
  )
  const { rerender } = customRender(renderDialog('ready'))
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  rerender(renderDialog('moving'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(setVisible).toHaveBeenCalledWith(false)
  expect(onDelete).not.toHaveBeenCalled()
})
