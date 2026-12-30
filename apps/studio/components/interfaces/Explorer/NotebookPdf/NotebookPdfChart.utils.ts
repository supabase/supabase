export function buildLinearTicks(min: number, max: number): number[] {
  const intervals = 4
  const span = max - min

  return Array.from({ length: intervals + 1 }, (_, index) => {
    if (index === 0) return min
    if (index === intervals) return max

    // Decimal steps can leave a rounding error where the axis crosses zero.
    const tick = min + (span / intervals) * index
    return Math.abs(tick) <= Number.EPSILON * span ? 0 : tick
  })
}
