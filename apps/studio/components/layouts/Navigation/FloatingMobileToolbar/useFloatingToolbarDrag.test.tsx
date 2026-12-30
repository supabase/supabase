import { fireEvent, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { getToolbarStyle } from './FloatingMobileToolbar.utils'
import { useFloatingToolbarDrag } from './useFloatingToolbarDrag'

function Toolbar() {
  const ref = useRef<HTMLElement>(null)
  const drag = useFloatingToolbarDrag(ref)
  const style = getToolbarStyle({
    position: drag.position,
    navSize: { width: 200, height: 48 },
    isSheetOpen: false,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    isDragging: drag.dragStartRef.current !== null,
  })
  return (
    <nav
      ref={ref}
      style={style}
      onPointerDown={drag.handlePointerDown}
      onPointerMove={drag.handlePointerMove}
    />
  )
}

function renderToolbar(x: number, y: number) {
  vi.stubGlobal('innerWidth', 390)
  vi.stubGlobal('innerHeight', 844)
  const { rerender } = render(<Toolbar />)
  const nav = screen.getByRole('navigation')
  const rect = vi.spyOn(nav, 'getBoundingClientRect').mockReturnValue(new DOMRect(x, y, 200, 48))
  return { nav, rect, rerender }
}

describe('useFloatingToolbarDrag', () => {
  afterEach(() => {
    fireEvent.pointerCancel(window)
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps the drag origin fixed when the viewport shrinks mid-drag', () => {
    const { nav, rerender } = renderToolbar(180, 100)
    fireEvent.pointerDown(nav, { clientX: 200, clientY: 120 })
    fireEvent.pointerMove(window, { clientX: 170, clientY: 120 })
    expect(nav.style.transform).toBe('translate(150px, 100px)')

    vi.stubGlobal('innerWidth', 360)
    rerender(<Toolbar />)
    fireEvent.pointerMove(window, { clientX: 169, clientY: 120 })
    expect(nav.style.transform).toBe('translate(149px, 100px)')
  })

  it('starts the next drag at the visible position after a resize', () => {
    const { nav, rect, rerender } = renderToolbar(100, 600)
    fireEvent.pointerDown(nav, { clientX: 120, clientY: 620 })
    fireEvent.pointerMove(window, { clientX: 200, clientY: 760 })
    fireEvent.pointerUp(window)
    expect(nav.style.transform).toBe('translate(180px, 740px)')

    vi.stubGlobal('innerWidth', 360)
    vi.stubGlobal('innerHeight', 640)
    rerender(<Toolbar />)
    expect(nav.style.transform).toBe('translate(160px, 592px)')
    rect.mockReturnValue(new DOMRect(160, 592, 200, 48))

    fireEvent.pointerDown(nav, { clientX: 180, clientY: 612 })
    fireEvent.pointerMove(window, { clientX: 160, clientY: 592 })
    expect(nav.style.transform).toBe('translate(140px, 572px)')
  })
})
