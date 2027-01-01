// Radix reserves '' for clearing the selection. Postgres allows any of our UI tokens as labels.
const prefix = 'enum:'

export function encodeEnumValue(value: string) {
  return prefix + value
}

export function decodeEnumValue(value: string) {
  return value.startsWith(prefix) ? value.slice(prefix.length) : null
}

export function getEnumOptions(labels: string[], clearLabel?: string) {
  // Quote the whole list on collision so a label containing quotes stays distinct too.
  const quoteLabels =
    (clearLabel !== undefined && labels.includes(clearLabel)) ||
    (labels.includes('') && labels.includes('Empty string'))
  return labels.map((label) => ({
    value: encodeEnumValue(label),
    label: quoteLabels ? JSON.stringify(label) : label === '' ? 'Empty string' : label,
  }))
}
