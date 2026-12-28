import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { redact, resultsDir } from './env.ts'

export type ResultRow = Record<string, string | number>

// One line per row and one cell per column, whatever the value holds.
const cell = (value: string | number | undefined) =>
  redact(String(value ?? ''))
    .replace(/\s+/g, ' ')
    .trim() || '-'

/**
 * Writes what a group saw as a table: a file of tab-separated values with a
 * header line, one row per case, in the results directory. Two such files,
 * from two runs, can be compared line by line. An existing file is replaced.
 *
 * Returns the path of the file, or `null` when no results directory is set
 * and nothing was written.
 */
export function writeResults(
  fileName: string,
  columns: readonly string[],
  rows: readonly ResultRow[]
): string | null {
  if (resultsDir === undefined) return null
  const lines = [
    columns.join('\t'),
    ...rows.map((row) => columns.map((c) => cell(row[c])).join('\t')),
  ]
  mkdirSync(resultsDir, { recursive: true })
  const path = join(resultsDir, fileName)
  writeFileSync(path, `${lines.join('\n')}\n`)
  return path
}
