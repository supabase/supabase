import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { PredictionCone, PredictionConeArea, PredictionConeSource } from './PredictionCone'

const FIRST_ROW = { left: 0, right: 200, top: 100, bottom: 132 }
const SECOND_ROW = { left: 0, right: 200, top: 132, bottom: 164 }
const SIDE_PANEL = { left: 224, right: 480, top: 92, bottom: 300 }
const PANEL_BELOW = { left: 0, right: 200, top: 400, bottom: 600 }

const renderCone = (panel = SIDE_PANEL) => {
  render(
    <PredictionCone>
      <ul>
        <PredictionConeSource>
          <li>First</li>
        </PredictionConeSource>
        <PredictionConeSource>
          <li>Second</li>
        </PredictionConeSource>
      </ul>
      <section aria-label="Panel">
        <PredictionConeArea />
      </section>
    </PredictionCone>
  )
  const first = screen.getByText('First')
  const second = screen.getByText('Second')
  vi.spyOn(first, 'getBoundingClientRect').mockReturnValue(FIRST_ROW as DOMRect)
  vi.spyOn(second, 'getBoundingClientRect').mockReturnValue(SECOND_ROW as DOMRect)
  vi.spyOn(screen.getByLabelText('Panel'), 'getBoundingClientRect').mockReturnValue(
    panel as DOMRect
  )
  const cone = document.querySelector<HTMLDivElement>('div.fixed.inset-0')!
  return { first, second, cone }
}

const rest = (row: HTMLElement, y: number) => {
  fireEvent.pointerEnter(row)
  fireEvent.pointerMove(row, { clientX: 40, clientY: y })
}

describe('PredictionCone', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('takes the pointer only after the pointer rests on the row for 100ms', () => {
    const { first, cone } = renderCone()

    rest(first, 116)
    act(() => vi.advanceTimersByTime(99))
    expect(cone.hidden).toBe(true)
    act(() => vi.advanceTimersByTime(1))

    expect(cone.hidden).toBe(false)
  })

  it('hides on a scroll, because the rows move under it', () => {
    const { first, cone } = renderCone()
    rest(first, 116)
    act(() => vi.advanceTimersByTime(100))

    fireEvent.scroll(window)

    expect(cone.hidden).toBe(true)
  })

  it('hides when the pointer stops in it for 300ms, so the row under the pointer takes over', () => {
    const { first, cone } = renderCone()
    rest(first, 116)
    act(() => vi.advanceTimersByTime(100))

    fireEvent.pointerMove(cone)
    act(() => vi.advanceTimersByTime(300))

    expect(cone.hidden).toBe(true)
  })

  it('gives no cone when the panel is not beside the row', () => {
    const { first, cone } = renderCone(PANEL_BELOW)

    rest(first, 116)
    act(() => vi.advanceTimersByTime(100))

    expect(cone.hidden).toBe(true)
  })

  it('starts the wait again on a new row', () => {
    const { first, second, cone } = renderCone()
    rest(first, 116)
    act(() => vi.advanceTimersByTime(100))

    rest(second, 148)
    act(() => vi.advanceTimersByTime(99))
    expect(cone.hidden).toBe(true)
    act(() => vi.advanceTimersByTime(1))

    expect(cone.hidden).toBe(false)
  })
})
