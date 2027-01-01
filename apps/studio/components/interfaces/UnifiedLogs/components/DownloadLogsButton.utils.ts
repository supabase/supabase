import Papa from 'papaparse'

export function formatLogsAsCSV(rows: readonly Record<string, unknown>[]) {
  const columns = new Set<string>()
  const data = rows.map((row) => {
    const formatted: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(row)) {
      columns.add(key)
      formatted[key] = typeof value === 'object' ? JSON.stringify(value) : value
    }
    return formatted
  })

  return Papa.unparse(data, { columns: [...columns] })
}
