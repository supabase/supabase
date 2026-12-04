import { clientToolFromContract } from './tool-from-contract'
import type { ToolFactory } from './types'
import { actContract, queryContract, snapshotContract } from './ui-agent'

// The browser runs these on the page's agent bridge, so the server declares them without `execute`.
export const createSnapshotTool: ToolFactory<typeof snapshotContract> = (ctx) =>
  clientToolFromContract(snapshotContract, ctx)

export const createActTool: ToolFactory<typeof actContract> = (ctx) =>
  clientToolFromContract(actContract, ctx)

export const createQueryTool: ToolFactory<typeof queryContract> = (ctx) =>
  clientToolFromContract(queryContract, ctx)
