interface IsolatedPointDotProps {
  color: string
  // Injected by Recharts when it clones the `dot` element.
  cx?: number
  cy?: number
  index?: number
  points?: readonly { y: number | null }[]
}

/** Marks a point with gaps on both sides, which a line alone would leave invisible. */
export const IsolatedPointDot = ({ color, cx, cy, index = 0, points }: IsolatedPointDotProps) => {
  const isIsolated =
    points?.[index]?.y != null && points[index - 1]?.y == null && points[index + 1]?.y == null

  return isIsolated ? <circle cx={cx} cy={cy} r={1.5} fill={color} /> : null
}
