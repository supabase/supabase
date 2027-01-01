import type { AddressInfo } from 'node:net';
import { serve } from '@hono/node-server';
import { createApp } from '../src/app.ts';
import { loadConfig, type MockConfig, type Scenario } from '../src/config.ts';
import { createState, type MockState } from '../src/state.ts';

export interface RunningMock {
  url: string
  state: MockState
  clientConfig: {
    endpoint: string
    region: string
    credentials: { accessKeyId: string; secretAccessKey: string }
    maxAttempts: number
  }
  close: () => Promise<void>
}

/** Fast, deterministic defaults: short steps, every ticket completes, no relaxing. */
export const FAST: Partial<Scenario> = {
  outcomes: { COMPLETED: 100, TIMED_OUT: 0, FAILED: 0, CANCELLED: 0 },
  stepDelayMs: { min: 5, max: 10 },
  relaxAfterMs: 0,
}

/** Starts the mock on a free port with resources.json, the FAST scenario and any overrides. */
export async function startMock(scenario: Partial<Scenario> = {}, edit?: (config: MockConfig) => void): Promise<RunningMock> {
  const config = loadConfig(new URL('../resources.json', import.meta.url))
  config.scenario = { ...config.scenario, ...FAST, ...scenario }
  edit?.(config)
  const state = createState(config)
  const app = createApp(state)
  const server = await new Promise<ReturnType<typeof serve>>((resolve) => {
    const s = serve({ fetch: app.fetch, port: 0, hostname: '127.0.0.1' }, () => resolve(s))
  })
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  return {
    url,
    state,
    clientConfig: { endpoint: url, region: 'us-east-1', credentials: { accessKeyId: 'test', secretAccessKey: 'test' }, maxAttempts: 1 },
    close: async () => {
      state.engine.reset()
      server.close()
      ;(server as unknown as { closeAllConnections?: () => void }).closeAllConnections?.()
    },
  }
}

export async function waitFor<T>(check: () => Promise<T | undefined> | T | undefined, timeoutMs = 3000, what = 'condition'): Promise<T> {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    const value = await check()
    if (value !== undefined) return value
    if (Date.now() > deadline) throw new Error(`Timed out waiting for ${what}`)
    await new Promise((r) => setTimeout(r, 20))
  }
}
