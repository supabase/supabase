import type {
  components as apiV1Components,
  operations as apiV1Operations,
  paths as apiV1Paths,
} from './types/api-v1'
import type {
  components as apiV2Components,
  operations as apiV2Operations,
  paths as apiV2Paths,
} from './types/api-v2'
import type {
  components as platformComponents,
  operations as platformOperations,
  paths as platformPaths,
} from './types/platform'

export type { webhooks, $defs } from './types/api-v2'

export interface paths extends apiV2Paths, apiV1Paths, platformPaths {}
export interface operations extends apiV2Operations, apiV1Operations, platformOperations {}

// An empty component map is emitted as never. Intersecting it directly would erase
// the entries declared by the other specifications.
type MergeMaps<A, B> = [A] extends [never] ? B : [B] extends [never] ? A : A & B
type ComponentMap<K extends keyof apiV2Components> = MergeMaps<
  MergeMaps<apiV2Components[K], apiV1Components[K]>,
  platformComponents[K]
>

export interface components {
  readonly schemas: ComponentMap<'schemas'>
  readonly responses: ComponentMap<'responses'>
  readonly parameters: ComponentMap<'parameters'>
  readonly requestBodies: ComponentMap<'requestBodies'>
  readonly headers: ComponentMap<'headers'>
  readonly pathItems: ComponentMap<'pathItems'>
}

export type { platformComponents, apiV1Components, apiV2Components }

export { fgaRequirements } from './types/fga-requirements'
export type { FgaRequirements, FgaGuardedEndpoint } from './types/fga-requirements'
