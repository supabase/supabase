export function isColumnMasked(
  columnKey: string,
  sensitiveDataColumns: ReadonlySet<string>,
  temporarilyRevealedColumns?: ReadonlySet<string>
): boolean {
  return sensitiveDataColumns.has(columnKey) && !temporarilyRevealedColumns?.has(columnKey)
}
