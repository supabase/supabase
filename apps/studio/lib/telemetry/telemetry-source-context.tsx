import type { TelemetrySource } from 'common/telemetry-constants'
import { createContext, useContext, type ReactNode } from 'react'

const TelemetrySourceContext = createContext<TelemetrySource | undefined>(undefined)

export function TelemetrySourceProvider({
  source,
  children,
}: {
  source: TelemetrySource
  children: ReactNode
}) {
  return (
    <TelemetrySourceContext.Provider value={source}>{children}</TelemetrySourceContext.Provider>
  )
}

export function useTelemetrySource(): TelemetrySource | undefined {
  return useContext(TelemetrySourceContext)
}
