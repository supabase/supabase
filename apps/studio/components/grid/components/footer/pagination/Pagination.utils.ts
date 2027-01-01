const COUNT_UNITS = ['', 'K', 'M', 'B', 'T']
const UNIT_SIZE = 1_000

export const formatEstimatedCount = (value: number) => {
  if (value < UNIT_SIZE) return String(value)

  let unit = 1
  let rounded = (value / UNIT_SIZE).toFixed(1)

  // Rounding can push a count over the boundary, e.g. 999,950 becomes 1000.0K.
  while (Number(rounded) >= UNIT_SIZE && unit < COUNT_UNITS.length - 1) {
    unit += 1
    rounded = (value / UNIT_SIZE ** unit).toFixed(1)
  }

  return `${rounded}${COUNT_UNITS[unit]}`
}
