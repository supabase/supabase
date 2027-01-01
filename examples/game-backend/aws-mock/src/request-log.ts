// The last N requests and responses, for GET /_mock/requests (Mockoon's log view).

export interface LogEntry {
  time: string
  service: string
  operation: string
  status: number
  durationMs: number
  request: string
  response: string
}

const MAX_BODY = 4000

export class RequestLog {
  private readonly size: number
  private entries: LogEntry[] = []

  constructor(size: number) {
    this.size = size
  }

  add(entry: LogEntry): void {
    this.entries.push({ ...entry, request: truncate(entry.request), response: truncate(entry.response) })
    if (this.entries.length > this.size) this.entries.shift()
  }

  /** Newest first, optionally filtered by service and/or operation. */
  list(filter: { service?: string; operation?: string; limit?: number } = {}): LogEntry[] {
    return this.entries
      .filter((e) => (!filter.service || e.service === filter.service) && (!filter.operation || e.operation === filter.operation))
      .reverse()
      .slice(0, filter.limit ?? 50)
  }

  clear(): void {
    this.entries = []
  }
}

function truncate(text: string): string {
  return text.length > MAX_BODY ? `${text.slice(0, MAX_BODY)}... (${text.length} chars)` : text
}
