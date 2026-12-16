import {
  DestinationPanelFormSchema,
  type DestinationPanelSchemaType,
} from './DestinationForm.schema'

type SettingsField = keyof DestinationPanelSchemaType
export const settingsFields = Object.keys(DestinationPanelFormSchema.shape) as SettingsField[]

const general = ['name'] satisfies SettingsField[]
const publication = [
  'publicationName',
  'tableSyncCopyMode',
  'tableSyncCopyTableIds',
] satisfies SettingsField[]
const tableLayout = ['tableOptions'] satisfies SettingsField[]
const performance = [
  'maxFillMs',
  'maxTableSyncWorkers',
  'maxCopyConnectionsPerTable',
] satisfies SettingsField[]
const recovery = ['invalidatedSlotBehavior'] satisfies SettingsField[]
const sharedFields = new Set<SettingsField>([
  ...general,
  ...publication,
  ...tableLayout,
  ...performance,
  ...recovery,
])

export const fieldsBySettingsSection = {
  general,
  publication,
  tableLayout,
  performance,
  recovery,
  connection: settingsFields.filter((field) => !sharedFields.has(field)),
} satisfies Record<string, SettingsField[]>

export type SettingsSection = keyof typeof fieldsBySettingsSection
