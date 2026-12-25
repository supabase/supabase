// Entry point: node src/server.ts
//
//   PORT             default 4566
//   HOST             default 127.0.0.1 (the Docker image sets 0.0.0.0)
//   AWS_MOCK_CONFIG  default ../resources.json
//   LOG_REQUESTS     default on; 0 to turn off the per-request line

import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createState } from './state.ts';

const port = Number(process.env.PORT ?? 4566)
const hostname = process.env.HOST ?? '127.0.0.1'
const configPath = process.env.AWS_MOCK_CONFIG ?? new URL('../resources.json', import.meta.url)

const state = createState(loadConfig(configPath))
const app = createApp(state, { logRequests: process.env.LOG_REQUESTS !== '0' })

const server = serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`aws-mock listening on http://${hostname}:${info.port}`)
  console.log(`  queues: ${[...state.queues.keys()].join(', ')}`)
  console.log(`  topics: ${[...state.topics.keys()].join(', ')}`)
  console.log(`  matchmaking configurations: ${state.config.gamelift.matchmakingConfigurations.map((c) => c.name).join(', ')}`)
  console.log(`  control API: http://${hostname}:${info.port}/_mock/state`)
})

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close()
    process.exit(0)
  })
}
