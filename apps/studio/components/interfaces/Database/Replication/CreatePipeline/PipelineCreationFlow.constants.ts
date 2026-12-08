import type { DestinationType } from '../DestinationPanel/DestinationPanel.types'

export const PIPELINE_CREATION_STEP_IDS = ['destination', 'connection', 'data', 'review'] as const
export type PipelineCreationStep = (typeof PIPELINE_CREATION_STEP_IDS)[number]

export const PIPELINE_CREATION_STEPS = [
  {
    id: 'destination' as const,
    label: 'Destination',
    title: 'Choose a destination',
    description: () => 'Where should this database be replicated?',
  },
  {
    id: 'connection' as const,
    label: 'Connection',
    title: 'Authorize the destination',
    description: (destination: DestinationType) =>
      `Name this pipeline and enter credentials for ${destination}.`,
  },
  {
    id: 'data' as const,
    label: 'Data',
    title: 'Choose what to replicate',
    description: () => 'Select a publication and which existing rows to copy during initial sync.',
  },
  {
    id: 'review' as const,
    label: 'Review',
    title: 'Review and create',
    description: () => 'Check these details, then start the pipeline.',
  },
] satisfies [{ id: PipelineCreationStep; [key: string]: unknown }, ...unknown[]]
