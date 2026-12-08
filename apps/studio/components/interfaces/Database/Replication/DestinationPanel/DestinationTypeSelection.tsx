import { useSearch } from '@tanstack/react-router'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { PipelineDestinationSelection } from '../CreatePipeline/PipelineDestinationSelection'
import { DestinationLogo } from '../DestinationLogo'
import { useDestinationInformation } from '../useDestinationInformation'
import {
  useIsPipelinesBigQueryEnabled,
  useIsPipelinesClickHouseEnabled,
  useIsPipelinesDuckLakeEnabled,
  useIsPipelinesSnowflakeEnabled,
} from '../useIsPipelinesEnabled'
import { DestinationType } from './DestinationPanel.types'
import { usePipelineCreationPreview } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

interface DestinationTypeOption {
  value: DestinationType
  label: string
  description: string
  stage: 'Public Alpha' | null
  enabled: boolean
}

interface DestinationTypeGroup {
  label: NonNullable<DestinationTypeOption['stage']>
  options: DestinationTypeOption[]
}

interface DestinationTypeSelectionProps {
  /** The cluster of the destination being edited. `undefined` means the default cluster. */
  clusterId: string | undefined
}

export const DestinationTypeSelection = ({ clusterId }: DestinationTypeSelectionProps) => {
  const updateSearch = useUpdateSearch()
  const { isEnabled: isCreationPreviewEnabled } = usePipelineCreationPreview()
  const isBigQueryEnabled = useIsPipelinesBigQueryEnabled()
  const isDuckLakeEnabled = useIsPipelinesDuckLakeEnabled()
  const isSnowflakeEnabled = useIsPipelinesSnowflakeEnabled()
  const isClickHouseEnabled = useIsPipelinesClickHouseEnabled()

  const { urlDestinationType, edit } = useSearch({
    strict: false,
    structuralSharing: true,
    select: (search) => ({
      urlDestinationType:
        search.destinationType && search.destinationType !== 'Read Replica'
          ? search.destinationType
          : null,
      edit: typeof search.edit === 'number' ? search.edit : null,
    }),
  })
  const setDestinationType = (value: DestinationType) => {
    void updateSearch({ destinationType: value }, { replace: false })
  }
  const editMode = edit !== null

  const { type: existingDestinationType } = useDestinationInformation({ id: edit, clusterId })
  const destinationType =
    existingDestinationType === 'Unknown' ? null : (existingDestinationType ?? urlDestinationType)

  const isOptionVisible = (value: DestinationType, hasAccess: boolean) =>
    editMode ? destinationType === value : hasAccess

  const groups: DestinationTypeGroup[] = [
    {
      label: 'Public Alpha',
      options: [
        {
          value: 'BigQuery',
          label: 'BigQuery',
          description: 'Replicate changes to BigQuery for analytics and BI',
          stage: 'Public Alpha',
          enabled: isOptionVisible('BigQuery', isBigQueryEnabled),
        },
        {
          value: 'DuckLake',
          label: 'DuckLake',
          description: 'Replicate changes to DuckLake for open lakehouse storage',
          stage: 'Public Alpha',
          enabled: isOptionVisible('DuckLake', isDuckLakeEnabled),
        },
        {
          value: 'Snowflake',
          label: 'Snowflake',
          description: 'Replicate changes to Snowflake for cloud data warehousing',
          stage: 'Public Alpha',
          enabled: isOptionVisible('Snowflake', isSnowflakeEnabled),
        },
        {
          value: 'ClickHouse',
          label: 'ClickHouse',
          description: 'Replicate changes to ClickHouse for real-time analytics',
          stage: 'Public Alpha',
          enabled: isOptionVisible('ClickHouse', isClickHouseEnabled),
        },
      ],
    },
  ]

  const visibleGroups = groups
    .map((group) => ({ ...group, options: group.options.filter((option) => option.enabled) }))
    .filter((group) => group.options.length > 0)
  const options = visibleGroups.flatMap((group) => group.options)

  const selectedOption = options.find((option) => option.value === destinationType)

  const stageDescription = selectedOption?.stage
    ? `${selectedOption.value} support is in public alpha.`
    : null

  const typeDescription =
    !editMode || stageDescription ? (
      <span>
        {[!editMode && 'Destination type cannot be changed after creation.', stageDescription]
          .filter(Boolean)
          .join(' ')}
      </span>
    ) : undefined

  if (isCreationPreviewEnabled && !editMode) {
    const availableDestinations = options.map(({ value }) => value)
    return (
      <div className="p-5">
        <PipelineDestinationSelection
          availableDestinations={availableDestinations}
          value={destinationType ?? null}
          onChange={(value) => setDestinationType(value)}
          renderLogo={(type) => <DestinationLogo type={type} />}
        />
        <p className="mt-3 text-sm text-foreground-lighter">{typeDescription}</p>
      </div>
    )
  }

  return (
    <>
      <FormItemLayout
        isReactForm={false}
        layout="horizontal"
        className="p-5 [&>div]:gap-y-1 [&>div>span]:text-foreground-lighter"
        label="Type"
        description={typeDescription}
      >
        <Select
          disabled={editMode}
          value={destinationType ?? ''}
          onValueChange={(value) => setDestinationType(value as DestinationType)}
        >
          <SelectTrigger className="h-auto py-2">
            {selectedOption ? (
              <div className="flex items-center gap-x-3 text-left">
                <DestinationLogo type={selectedOption.value} />
                <span className="text-sm text-foreground">{selectedOption.label}</span>
              </div>
            ) : (
              <span className="text-foreground-lighter">Select a destination type</span>
            )}
          </SelectTrigger>
          <SelectContent align="end">
            {visibleGroups.map((group, index) => (
              <SelectGroup key={group.label}>
                {index > 0 && <SelectSeparator />}
                <SelectLabel>{group.label}</SelectLabel>
                {group.options.map((option) => (
                  <SelectItem key={option.value} value={option.value} className="py-2">
                    <div className="flex items-center gap-x-3">
                      <DestinationLogo type={option.value} />
                      <div className="flex flex-col gap-y-0.5">
                        <span className="text-foreground">{option.label}</span>
                        <span className="text-xs text-foreground-lighter">
                          {option.description}
                        </span>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </FormItemLayout>
    </>
  )
}
