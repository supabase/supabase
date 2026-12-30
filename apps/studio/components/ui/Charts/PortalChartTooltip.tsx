import { useIsomorphicLayoutEffect } from 'common'
import { ComponentProps, RefObject, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { TooltipProps } from 'recharts'
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent'
import { ChartTooltipContent, cn } from 'ui'

const TOOLTIP_OFFSET = 16
const VIEWPORT_MARGIN = 8

type PortalChartTooltipProps = Omit<ComponentProps<typeof ChartTooltipContent>, 'content'> &
  Pick<TooltipProps<ValueType, NameType>, 'active' | 'coordinate' | 'payload'> & {
    chartRef: RefObject<HTMLElement | null>
    animateMovement?: boolean
  }

export const PortalChartTooltip = ({
  chartRef,
  animateMovement = false,
  className,
  children,
  ...props
}: PortalChartTooltipProps) => {
  const { active, coordinate, payload } = props
  const innerRef = useRef<HTMLDivElement>(null)
  const x = coordinate?.x
  const y = coordinate?.y

  useIsomorphicLayoutEffect(() => {
    const el = innerRef.current
    const chart = chartRef.current
    if (!active || !el || !chart || x == null || y == null) return

    const place = (event?: Event) => {
      const rect = chart.getBoundingClientRect()
      const anchorX = rect.left + x
      const anchorY = rect.top + y
      // Offscreen synced charts must not pile up at the viewport edges.
      if (anchorY < 0 || anchorY > window.innerHeight || !rect.width) {
        el.style.visibility = 'hidden'
        return
      }
      const { width, height } = el.getBoundingClientRect()
      const right = anchorX + TOOLTIP_OFFSET
      const left = anchorX - width - TOOLTIP_OFFSET
      const fitsRight = right + width <= window.innerWidth - VIEWPORT_MARGIN
      const preferLeft = right + width > rect.right && x > rect.width / 2
      const target = fitsRight && (!preferLeft || left < VIEWPORT_MARGIN) ? right : left
      const targetX = Math.max(
        VIEWPORT_MARGIN,
        Math.min(target, window.innerWidth - width - VIEWPORT_MARGIN)
      )
      const top = Math.max(
        VIEWPORT_MARGIN,
        Math.min(anchorY - height / 2, window.innerHeight - height - VIEWPORT_MARGIN)
      )
      // Match Recharts on hover, but snap into place on entry, scroll and resize.
      el.style.transition =
        animateMovement && !event && el.style.visibility === 'visible'
          ? 'transform 400ms ease'
          : 'none'
      el.style.left = `${rect.left}px`
      el.style.top = `${rect.top}px`
      el.style.transform = `translate(${targetX - rect.left}px, ${top - rect.top}px)`
      el.style.visibility = 'visible'
    }

    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [active, x, y, payload, chartRef, animateMovement])

  if (!active || x == null || y == null || typeof document === 'undefined') return null

  return createPortal(
    <div
      role="tooltip"
      className="motion-reduce:transition-none!"
      ref={innerRef}
      style={{
        position: 'fixed',
        visibility: 'hidden',
        zIndex: 50,
        pointerEvents: 'none',
      }}
    >
      {children ?? <ChartTooltipContent className={cn('max-w-xs', className)} {...props} />}
    </div>,
    document.body
  )
}
