import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useParams } from 'common'
import { Loader2Icon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { RefObject, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, cn, DialogSectionSeparator, Form, SheetFooter, SheetSection } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import * as z from 'zod'

import { PipelineConnectionSection } from '../../CreatePipeline/PipelineConnectionSection'
import { PipelineDataSection } from '../../CreatePipeline/PipelineDataSection'
import { PipelineValidationAdmonition } from '../../CreatePipeline/PipelineValidationAdmonition'
import { usePipelineNavigationGuard } from '../../CreatePipeline/usePipelineNavigationGuard'
import {
  useIsPipelinesBigQueryEnabled,
  useIsPipelinesClickHouseEnabled,
  useIsPipelinesDuckLakeEnabled,
  useIsPipelinesSnowflakeEnabled,
} from '../../useIsPipelinesEnabled'
import { type DestinationType, type ExistingDestination } from '../DestinationPanel.types'
import { AdvancedSettings } from './AdvancedSettings'
import {
  BIGQUERY_SERVICE_ACCOUNT_JSON_MESSAGE,
  getBigQueryValidationIssues,
} from './BigQuery/BigQuery.utils'
import { BigQueryConnectionFields } from './BigQuery/ConnectionFields'
import { BigQueryFields } from './BigQuery/Fields'
import { TableOptions } from './BigQuery/TableOptions'
import { getClickHouseValidationIssues } from './ClickHouse/ClickHouse.utils'
import { ClickHouseFields } from './ClickHouse/Fields'
import {
  DestinationPanelFormSchema as FormSchema,
  type DestinationPanelSchemaType,
} from './DestinationForm.schema'
import {
  areValidationFailuresEqual,
  buildTableSyncCopyConfig,
  generateDefaultValues,
  pruneStaleSelectedTableIds,
  pruneStaleTableOptions,
} from './DestinationForm.utils'
import { DestinationNameInput } from './DestinationNameInput'
import { DuckLakeConnectionFields } from './DuckLake/ConnectionFields'
import { DUCKLAKE_MODE_SUPABASE } from './DuckLake/DuckLake.constants'
import { getDucklakeValidationIssues } from './DuckLake/DuckLake.utils'
import { DuckLakeFields } from './DuckLake/Fields'
import { NewPublicationPanel } from './NewPublicationPanel'
import { PipelineCostDialog } from './PipelineCostDialog'
import { PipelineRegionField } from './PipelineRegionField'
import {
  fieldsBySettingsSection,
  settingsFields,
  type SettingsSection,
} from './PipelineSettings.fields'
import { PipelineSettingsCard } from './PipelineSettingsCard'
import { PublicationSelection } from './PublicationSelection'
import { ReplicationFields } from './ReplicationFields'
import { SnowflakeConnectionFields } from './Snowflake/ConnectionFields'
import { SnowflakeFields } from './Snowflake/Fields'
import {
  getSnowflakeValidationIssues,
  SNOWFLAKE_PRIVATE_KEY_FORMAT_MESSAGE,
} from './Snowflake/Snowflake.utils'
import { TableCopySelection } from './TableCopySelection'
import { useDestinationForm } from './useDestinationForm'
import { ValidationFailuresSection } from './ValidationFailuresSection'
import { ValidationWarningsDialog } from './ValidationWarningsDialog'
import { usePipelineCreationPreview } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { AlertError } from '@/components/ui/AlertError'
import {
  type ReplicationDestinationByIdData,
  useReplicationDestinationByIdQuery,
} from '@/data/replication/destination-by-id-query'
import { replicationKeys } from '@/data/replication/keys'
import {
  type ReplicationPipelineByIdData,
  useReplicationPipelineByIdQuery,
} from '@/data/replication/pipeline-by-id-query'
import { useReplicationPublicationNamesQuery } from '@/data/replication/publication-names-query'
import { useReplicationPublicationQuery } from '@/data/replication/publication-query'
import { useReplicationSourceId } from '@/data/replication/sources-query'
import { useLatest } from '@/hooks/misc/useLatest'
import { useIsOrioleDb, useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import type { StudioError } from '@/lib/errors/studio-errors'

const SettingsNavigationGuard = ({
  isDirty,
  isSaving,
}: {
  isDirty: boolean
  isSaving: boolean
}) => {
  const { modalProps } = usePipelineNavigationGuard(isDirty, () => isSaving)
  return <DiscardChangesConfirmationDialog {...modalProps} />
}

interface DestinationFormProps {
  selectedType: DestinationType
  /** The cluster this destination belongs to. `undefined` means the default cluster. */
  clusterId: string | undefined
  visible: boolean
  layout?: 'sheet' | 'settings'
  existingDestination?: ExistingDestination
  typeSelection?: ReactNode
  checkIsDirtyRef?: RefObject<() => boolean>
  onClose: () => void
  onCancel?: () => void
  databaseRegion?: string
  isPreparingRegion?: boolean
  isDatabaseRegionBlocked?: boolean
  regionPreparationFailure?: { error: StudioError; onRetry: () => void }
  onStartCreationValidation?: (clusterId: string | undefined) => boolean
}

export const DestinationForm = ({
  selectedType,
  clusterId,
  visible,
  layout = 'sheet',
  existingDestination,
  typeSelection,
  checkIsDirtyRef,
  onClose,
  onCancel = onClose,
  databaseRegion,
  isPreparingRegion = false,
  isDatabaseRegionBlocked = false,
  regionPreparationFailure,
  onStartCreationValidation,
}: DestinationFormProps) => {
  const formId = useId()
  const isSettings = layout === 'settings'
  const queryClient = useQueryClient()
  const [settingsSave, setSettingsSave] = useState<{
    section: SettingsSection
    restarts: boolean
  } | null>(null)
  const { ref: projectRef } = useParams()
  const isOrioleDb = useIsOrioleDb({ enabled: selectedType === 'DuckLake' })
  const {
    isPending: isProjectPending,
    isSuccess: isProjectSuccess,
    isFetched: isProjectFetched,
    isFetching: isProjectFetching,
    error: projectError,
    refetch: refetchProject,
  } = useSelectedProjectQuery({ enabled: selectedType === 'DuckLake' })
  const isDuckLakeProjectBlocked =
    selectedType === 'DuckLake' && (!isProjectSuccess || isOrioleDb !== false)

  const isBigQueryEnabled = useIsPipelinesBigQueryEnabled()
  const isDuckLakeEnabled = useIsPipelinesDuckLakeEnabled()
  const isSnowflakeEnabled = useIsPipelinesSnowflakeEnabled()
  const isClickHouseEnabled = useIsPipelinesClickHouseEnabled()
  const [showValidationWarningsDialog, setShowValidationWarningsDialog] = useState(false)
  const [showCostDialog, setShowCostDialog] = useState(false)
  const [publicationPanelVisible, setPublicationPanelVisible] = useState(false)
  const [pendingFormValues, setPendingFormValues] = useState<z.infer<typeof FormSchema> | null>(
    null
  )

  const validationSectionRef = useRef<HTMLDivElement>(null)

  const isEditing = !!existingDestination
  const { isEnabled: isCreationPreviewEnabled } = usePipelineCreationPreview()
  const shouldShowConnectionSection = isCreationPreviewEnabled && !isEditing

  const sourceId = useReplicationSourceId({ projectRef, clusterId })

  const { data: publicationNames = [], isSuccess: isSuccessPublicationNames } =
    useReplicationPublicationNamesQuery({ projectRef, clusterId, sourceId })

  const {
    data: destinationData,
    isError: isErrorDestination,
    isSuccess: isSuccessDestination,
  } = useReplicationDestinationByIdQuery({
    projectRef,
    clusterId,
    destinationId: existingDestination?.destinationId,
  })

  const {
    data: pipelineData,
    isError: isErrorPipeline,
    isSuccess: isSuccessPipeline,
  } = useReplicationPipelineByIdQuery({
    projectRef,
    clusterId,
    pipelineId: existingDestination?.pipelineId,
  })
  const isErrorExistingConfig = isEditing && (isErrorDestination || isErrorPipeline)
  const isExistingConfigReady = !isEditing || (isSuccessDestination && isSuccessPipeline)

  const {
    isValidating,
    validateConfiguration,
    isSaving,
    submitPipeline,
    hasRunValidation,
    destinationValidationFailures,
    pipelineValidationFailures,
    resetValidation,
  } = useDestinationForm({ selectedType, clusterId })

  const defaultValues = useMemo(
    () =>
      generateDefaultValues({
        destinationData,
        pipelineData,
        editMode: isEditing,
      }),
    [destinationData, pipelineData, isEditing]
  )
  const validationSchema = FormSchema.superRefine((data, ctx) => {
    const addRequiredFieldError = (path: string, message: string) => {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message,
        path: [path],
      })
    }

    if (
      (data.tableSyncCopyMode === 'include_tables' || data.tableSyncCopyMode === 'skip_tables') &&
      data.tableSyncCopyTableIds.length === 0
    ) {
      addRequiredFieldError('tableSyncCopyTableIds', 'Select at least one table')
    }

    if (selectedType === 'BigQuery') {
      getBigQueryValidationIssues(data, {
        secretsOptional: isEditing,
        validateJson: false,
      }).forEach(({ path, message }) => {
        addRequiredFieldError(path, message)
      })
    } else if (selectedType === 'DuckLake') {
      getDucklakeValidationIssues(data, { secretsOptional: isEditing, isOrioleDb }).forEach(
        ({ path, message }) => {
          addRequiredFieldError(path, message)
        }
      )
    } else if (selectedType === 'Snowflake') {
      getSnowflakeValidationIssues(data, {
        secretsOptional: isEditing,
        validatePrivateKeyFormat: false,
      }).forEach(({ path, message }) => {
        addRequiredFieldError(path, message)
      })
    } else if (selectedType === 'ClickHouse') {
      getClickHouseValidationIssues(data).forEach(({ path, message }) => {
        addRequiredFieldError(path, message)
      })
    }
  })
  const form = useForm<DestinationPanelSchemaType>({
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    resolver: zodResolver(validationSchema),
    defaultValues,
  })

  // Always destructure formState values otherwise they won't be updated
  // See https://react-hook-form.com/docs/useform/formstate
  const { dirtyFields, isDirty } = form.formState

  const ducklakeMode = useWatch({ control: form.control, name: 'ducklakeMode' })
  const isManagedDuckLake = selectedType === 'DuckLake' && ducklakeMode === DUCKLAKE_MODE_SUPABASE
  const publicationName = useWatch({ control: form.control, name: 'publicationName' })
  const { data: selectedPublication, isSuccess: isSuccessPublication } =
    useReplicationPublicationQuery({ projectRef, clusterId, sourceId, publicationName })

  const hasPublicationChange = publicationName !== defaultValues.publicationName
  const savedPublicationQuery = useReplicationPublicationQuery(
    { projectRef, clusterId, sourceId, publicationName: defaultValues.publicationName },
    { enabled: isSettings && hasPublicationChange }
  )

  const isSelectedPublicationMissing =
    isSuccessPublicationNames &&
    !!publicationName &&
    !publicationNames.some(({ name }) => name === publicationName)

  const allValidationFailures = [...destinationValidationFailures, ...pipelineValidationFailures]
  const hasValidationFailures = allValidationFailures.some((f) => f.failure_type === 'critical')
  const validationWarnings = allValidationFailures.filter((f) => f.failure_type === 'warning')

  const pendingTableSyncCopy = useMemo(
    () =>
      pendingFormValues === null
        ? undefined
        : buildTableSyncCopyConfig({
            mode: pendingFormValues.tableSyncCopyMode,
            selectedTableIds: pendingFormValues.tableSyncCopyTableIds,
          }),
    [pendingFormValues]
  )
  const pendingPublicationTables =
    selectedPublication && selectedPublication.name === pendingFormValues?.publicationName
      ? selectedPublication.tables
      : []

  const isDatabaseRegionBlockedRef = useLatest(isDatabaseRegionBlocked)
  const isFormBlocked =
    isSaving ||
    (isManagedDuckLake && isDuckLakeProjectBlocked) ||
    isPreparingRegion ||
    isDatabaseRegionBlocked ||
    !!regionPreparationFailure ||
    !isExistingConfigReady ||
    !isSuccessPublicationNames

  const isSubmitDisabled =
    isFormBlocked || (!!publicationName && !isSuccessPublication) || isSelectedPublicationMissing

  const resetSettingsSection = (
    section: SettingsSection,
    savedValues: DestinationPanelSchemaType = defaultValues,
    didReplacePublication = false
  ) => {
    const sectionFields = new Set<keyof DestinationPanelSchemaType>(
      fieldsBySettingsSection[section]
    )
    if (didReplacePublication) sectionFields.add('tableOptions')
    const draft = form.getValues()
    // Rebase the other cards on the saved response without clearing their drafts or errors.
    const fieldsToKeep = settingsFields.filter(
      (field) => dirtyFields[field] && !sectionFields.has(field)
    )
    form.reset(savedValues, { keepErrors: true })
    form.clearErrors([...sectionFields])
    for (const field of fieldsToKeep) {
      form.setValue(field, draft[field], { shouldDirty: true })
    }
  }

  const saveSettingsSection = async (section: SettingsSection) => {
    if (settingsSave !== null || isFormBlocked || !existingDestination) return

    const fields = fieldsBySettingsSection[section]
    const replacesPublication = section === 'publication' && hasPublicationChange
    const values = { ...defaultValues }
    for (const field of fields) {
      Object.assign(values, { [field]: form.getValues(field) })
    }

    if (replacesPublication) values.tableOptions = []

    const result = validationSchema.safeParse(values)
    if (!result.success) {
      for (const issue of result.error.issues) {
        form.setError(issue.path.join('.') as Parameters<typeof form.setError>[0], {
          message: issue.message,
          type: 'validate',
        })
      }
      return
    }

    setSettingsSave({ section, restarts: existingDestination.enabled })
    try {
      await onSubmit(
        result.data,
        () => {
          const savedDestination = queryClient.getQueryData<ReplicationDestinationByIdData>(
            replicationKeys.destinationById(
              projectRef,
              existingDestination.destinationId,
              clusterId
            )
          )
          const savedPipeline = queryClient.getQueryData<ReplicationPipelineByIdData>(
            replicationKeys.pipelineById(projectRef, existingDestination.pipelineId, clusterId)
          )
          resetSettingsSection(
            section,
            generateDefaultValues({
              destinationData: savedDestination,
              pipelineData: savedPipeline,
              editMode: true,
            }),
            replacesPublication
          )
        },
        section
      )
    } finally {
      setSettingsSave(null)
    }
  }

  const settingsActions = (section: SettingsSection) => {
    const hasChanges = fieldsBySettingsSection[section].some((field) => dirtyFields[field])
    const needsSavedPublication = section !== 'publication' && hasPublicationChange
    const canReadPublication = needsSavedPublication
      ? savedPublicationQuery.isSuccess
      : isSuccessPublication && !isSelectedPublicationMissing
    const isTableLayoutBlocked = section === 'tableLayout' && hasPublicationChange
    const isSavingCard = settingsSave?.section === section
    const restarts = isSavingCard ? settingsSave.restarts : existingDestination?.enabled

    return (
      <>
        <Button
          type="button"
          disabled={!hasChanges || settingsSave !== null || isTableLayoutBlocked}
          onClick={() => resetSettingsSection(section)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={
            !hasChanges ||
            !canReadPublication ||
            isFormBlocked ||
            isTableLayoutBlocked ||
            settingsSave !== null
          }
          loading={isSavingCard}
          onClick={() => void saveSettingsSection(section)}
        >
          {restarts ? 'Save and restart pipeline' : 'Save changes'}
        </Button>
      </>
    )
  }

  const getSubmitButtonText = () => {
    if (isEditing) {
      if (existingDestination?.enabled) return 'Apply and restart pipeline'
      return 'Apply changes'
    } else {
      if (hasRunValidation && validationWarnings.length > 0 && !hasValidationFailures) {
        return 'Start pipeline anyway'
      }

      return 'Start pipeline'
    }
  }

  const getSavingMessage = () => {
    if (isValidating) return 'Validating destination configuration...'
    if (!isEditing) return 'Creating pipeline...'
    if (existingDestination?.enabled) return 'Updating destination and restarting pipeline...'
    return 'Updating destination...'
  }

  // Stages the form values and opens the cost-estimation dialog, which is the final gate before
  // a pipeline is created and started.
  const openCostDialog = (data: z.infer<typeof FormSchema>) => {
    setPendingFormValues(data)
    setShowCostDialog(true)
  }

  const onSubmit = async (
    rawData: DestinationPanelSchemaType,
    afterSave = () => form.reset(defaultValues),
    section?: SettingsSection
  ) => {
    if (isPreparingRegion || isDatabaseRegionBlocked || regionPreparationFailure) return
    if (rawData.ducklakeMode === DUCKLAKE_MODE_SUPABASE && isDuckLakeProjectBlocked) return

    const useDraftPublication = rawData.publicationName === publicationName
    const publication = useDraftPublication ? selectedPublication : savedPublicationQuery.data
    const isPublicationReady = useDraftPublication
      ? isSuccessPublication
      : savedPublicationQuery.isSuccess
    if (!publication || !isPublicationReady) {
      toast.error('Publication tables are unavailable. Refresh and try again.')
      return
    }

    // A separate card save keeps the saved table policies unless the card owns them.
    const data = { ...rawData }
    if (section === undefined || section === 'publication') {
      data.tableSyncCopyTableIds = pruneStaleSelectedTableIds({
        mode: rawData.tableSyncCopyMode,
        selectedTableIds: rawData.tableSyncCopyTableIds,
        publication,
        publicationName: rawData.publicationName,
      })
    }
    if (
      section === undefined ||
      section === 'tableLayout' ||
      (section === 'publication' && hasPublicationChange)
    ) {
      data.tableOptions = pruneStaleTableOptions({
        tableOptions: rawData.tableOptions,
        publication,
        publicationName: rawData.publicationName,
      })
    }

    if (
      (data.tableSyncCopyMode === 'include_tables' || data.tableSyncCopyMode === 'skip_tables') &&
      data.tableSyncCopyTableIds.length === 0
    ) {
      form.setError('tableSyncCopyTableIds', { message: 'Select at least one table' })
      return
    }

    if (selectedType === 'BigQuery') {
      const jsonIssue = getBigQueryValidationIssues(data, { secretsOptional: isEditing }).find(
        (issue) => issue.message === BIGQUERY_SERVICE_ACCOUNT_JSON_MESSAGE
      )
      if (jsonIssue) {
        form.setError(jsonIssue.path, { message: jsonIssue.message })
        return
      }
    }

    if (selectedType === 'Snowflake') {
      const privateKeyIssue = getSnowflakeValidationIssues(data, {
        secretsOptional: isEditing,
      }).find((issue) => issue.message === SNOWFLAKE_PRIVATE_KEY_FORMAT_MESSAGE)
      if (privateKeyIssue) {
        form.setError(privateKeyIssue.path, { message: privateKeyIssue.message })
        return
      }
    }

    // Pipeline prerequisite validation models a new pipeline and cannot
    // account for resources already owned by an existing pipeline. Edits keep
    // the established direct-update flow after pruning stale table ids.
    if (isEditing) {
      await submitPipeline({
        data,
        existingDestination,
        existingBatch: pipelineData?.config.batch,
        onSuccess: afterSave,
        onClose,
      })
      return
    }

    if (onStartCreationValidation && !onStartCreationValidation(clusterId)) return

    const previousValidationFailures = allValidationFailures
    const previousWarnings = previousValidationFailures.filter((f) => f.failure_type === 'warning')
    const previousFailuresAreOnlyWarnings =
      hasRunValidation &&
      previousValidationFailures.length > 0 &&
      previousValidationFailures.every((f) => f.failure_type === 'warning')

    const validationResult = await validateConfiguration({
      data,
      onValidationFail: () => {
        setTimeout(() => {
          validationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 100)
      },
    })
    if (isDatabaseRegionBlockedRef.current) return
    if (!validationResult.canContinue) {
      // Critical failures shown inline — stop so user can fix them
      return
    }

    const hasWarnings = validationResult.warnings.length > 0
    const warningsUnchanged =
      previousFailuresAreOnlyWarnings &&
      areValidationFailuresEqual(previousWarnings, validationResult.warnings)

    // Open the warnings confirmation when there are warnings (and they're unchanged on resubmit),
    // otherwise go straight to the cost dialog. New/changed warnings are shown inline so the user
    // can review and submit again.
    if (hasWarnings) {
      if (warningsUnchanged) {
        setPendingFormValues(data)
        setShowValidationWarningsDialog(true)
      }
      return
    }

    openCostDialog(data)
  }

  // Confirming create warnings advances to the cost dialog.
  const handleValidationWarningsConfirm = () => {
    if (isDatabaseRegionBlocked || !pendingFormValues) return
    setShowValidationWarningsDialog(false)
    openCostDialog(pendingFormValues)
  }

  const handleCostConfirm = async () => {
    if (isDatabaseRegionBlocked || !pendingFormValues) return

    const values = pendingFormValues
    setShowCostDialog(false)

    // Project details may have failed to refresh while validation or confirmation was open.
    if (values.ducklakeMode === DUCKLAKE_MODE_SUPABASE && isDuckLakeProjectBlocked) return

    await submitPipeline({
      data: values,
      existingDestination,
      existingBatch: pipelineData?.config.batch,
      onSuccess: () => form.reset(defaultValues),
      onClose,
    })
  }

  useEffect(() => {
    if (!checkIsDirtyRef) return

    checkIsDirtyRef.current = () => isDirty
    return () => {
      checkIsDirtyRef.current = () => false
    }
  }, [checkIsDirtyRef, isDirty])

  useEffect(() => {
    // Reset when closed (including after discard) so reopening does not restore
    // discarded values, and when open but pristine so async defaults can apply.
    if (!visible || !isDirty) {
      form.reset(defaultValues)
      resetValidation()
    }
  }, [visible, defaultValues, form, isDirty, resetValidation])

  const destinationFieldClassName = isSettings ? 'p-0' : undefined
  const destinationFields = (
    <>
      {selectedType === 'BigQuery' && isBigQueryEnabled && (
        <BigQueryFields form={form} editMode={isEditing} className={destinationFieldClassName} />
      )}
      {selectedType === 'DuckLake' && isDuckLakeEnabled && (
        <>
          <p
            role="status"
            className={cn(
              'text-sm text-foreground-light empty:sr-only',
              !isSettings && 'px-5 pt-5'
            )}
          >
            {isManagedDuckLake && isProjectPending && !isProjectFetched
              ? 'Checking project compatibility...'
              : ''}
          </p>
          {/* Keep this mounted during retries: AlertError's telemetry also observes the project. */}
          {isManagedDuckLake &&
            isProjectFetched &&
            (!isProjectSuccess || isOrioleDb === undefined) && (
              <AlertError
                className={isSettings ? undefined : 'mx-5 mt-5'}
                subject="Failed to load project"
                showInstructions={false}
                hideContactSupport
                error={projectError ?? { message: 'The project database version is unavailable.' }}
                projectRef={projectRef}
                additionalActions={
                  <Button
                    type="button"
                    loading={isProjectFetching}
                    onClick={() => refetchProject()}
                  >
                    Retry
                  </Button>
                }
              />
            )}
          <DuckLakeFields form={form} editMode={isEditing} className={destinationFieldClassName} />
        </>
      )}
      {selectedType === 'Snowflake' && isSnowflakeEnabled && (
        <SnowflakeFields form={form} editMode={isEditing} className={destinationFieldClassName} />
      )}
      {selectedType === 'ClickHouse' && isClickHouseEnabled && (
        <ClickHouseFields form={form} editMode={isEditing} className={destinationFieldClassName} />
      )}
    </>
  )

  const regionProps = {
    clusterId,
    databaseRegion,
    isPreparing: isPreparingRegion,
    isEditing,
    isFieldHidden: isDatabaseRegionBlocked,
    error: regionPreparationFailure?.error,
    onRetry: regionPreparationFailure?.onRetry,
    isRetrying: isPreparingRegion,
  }

  const FieldsContainer = isSettings ? 'div' : SheetSection
  const publicationFields = (
    <>
      <PublicationSelection
        form={form}
        clusterId={clusterId}
        onSelectNewPublication={() => setPublicationPanelVisible(true)}
        resetTableLayoutOnChange={!isSettings}
      />
      <TableCopySelection form={form} isEditing={isEditing} clusterId={clusterId} />
    </>
  )

  const actions = (
    <>
      <AnimatePresence mode="wait">
        {isValidating || isSaving ? (
          <motion.div
            className="flex items-center gap-x-2"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <Loader2Icon className="animate-spin" size={14} />
            <p className="text-foreground-light text-sm">{getSavingMessage()}</p>
          </motion.div>
        ) : (
          <div />
        )}
      </AnimatePresence>
      <div className="flex items-center gap-x-2">
        <Button type="button" disabled={isSaving} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant="primary"
          disabled={isSubmitDisabled}
          loading={isSaving}
          form={formId}
          type="submit"
        >
          {getSubmitButtonText()}
        </Button>
      </div>
    </>
  )

  return (
    <>
      <FieldsContainer className={isSettings ? undefined : 'grow overflow-auto px-0 py-0'}>
        {typeSelection}
        <Form {...form}>
          <form
            id={formId}
            onSubmit={
              isSettings
                ? (event) => event.preventDefault()
                : form.handleSubmit((data) => onSubmit(data))
            }
          >
            <fieldset
              disabled={
                !isExistingConfigReady ||
                isPreparingRegion ||
                isDatabaseRegionBlocked ||
                settingsSave !== null
              }
              className="contents"
            >
              {shouldShowConnectionSection && (
                <>
                  <PipelineConnectionSection type={selectedType} form={form} region={regionProps}>
                    {destinationFields}
                  </PipelineConnectionSection>
                  <DialogSectionSeparator />
                </>
              )}
              {isSettings && (
                <>
                  {isErrorExistingConfig && (
                    <Admonition type="warning" title="Failed to load saved settings">
                      Refresh the page before making changes.
                    </Admonition>
                  )}
                  <PipelineSettingsCard title="General" footer={settingsActions('general')}>
                    <DestinationNameInput
                      form={form}
                      destinationType={selectedType}
                      autoFocus={false}
                    />
                  </PipelineSettingsCard>
                  <PipelineSettingsCard title="Publication" footer={settingsActions('publication')}>
                    {publicationFields}
                  </PipelineSettingsCard>
                  {selectedType === 'BigQuery' && (
                    <PipelineSettingsCard
                      title="BigQuery table layout"
                      footer={settingsActions('tableLayout')}
                    >
                      {hasPublicationChange ? (
                        <p className="text-sm text-foreground-light">
                          Save or cancel the publication change before editing table layout.
                        </p>
                      ) : (
                        <TableOptions control={form.control} clusterId={clusterId} />
                      )}
                    </PipelineSettingsCard>
                  )}
                  <PipelineSettingsCard title="Performance" footer={settingsActions('performance')}>
                    <ReplicationFields control={form.control} group="performance" />
                  </PipelineSettingsCard>
                  <PipelineSettingsCard title="Recovery" footer={settingsActions('recovery')}>
                    <ReplicationFields control={form.control} group="recovery" />
                  </PipelineSettingsCard>
                  <PipelineSettingsCard title="Connection" footer={settingsActions('connection')}>
                    {destinationFields}
                    {selectedType === 'BigQuery' && (
                      <BigQueryConnectionFields control={form.control} />
                    )}
                    {selectedType === 'DuckLake' && (
                      <DuckLakeConnectionFields control={form.control} />
                    )}
                    {selectedType === 'Snowflake' && (
                      <SnowflakeConnectionFields control={form.control} />
                    )}
                  </PipelineSettingsCard>
                </>
              )}
              {!isSettings && shouldShowConnectionSection && (
                <PipelineDataSection
                  clusterId={clusterId}
                  type={selectedType}
                  form={form}
                  onSelectNewPublication={() => setPublicationPanelVisible(true)}
                />
              )}
              {!isSettings && !shouldShowConnectionSection && (
                <>
                  <div className="p-5 flex flex-col gap-y-6">
                    {isErrorExistingConfig && (
                      <Admonition type="warning">
                        <p className="leading-normal!">
                          The existing destination or pipeline settings could not be loaded. Refresh
                          before applying changes.
                        </p>
                      </Admonition>
                    )}
                    <p className="text-sm font-medium text-foreground">Destination details</p>

                    <div className="flex flex-col gap-y-4">
                      <DestinationNameInput form={form} destinationType={selectedType} />
                      {publicationFields}
                      <PipelineRegionField {...regionProps} />
                    </div>
                  </div>

                  <DialogSectionSeparator />
                  {destinationFields}

                  <DialogSectionSeparator />

                  <AdvancedSettings
                    type={selectedType}
                    form={form}
                    group="all"
                    clusterId={clusterId}
                  />
                </>
              )}

              {!isEditing && hasRunValidation && !isValidating && (
                <>
                  <DialogSectionSeparator />

                  <div ref={validationSectionRef}>
                    {shouldShowConnectionSection ? (
                      <PipelineValidationAdmonition
                        failures={allValidationFailures}
                        hint="Check credentials and Advanced settings above. Some issues may require changes to the project’s database settings."
                      />
                    ) : (
                      <ValidationFailuresSection
                        destinationFailures={destinationValidationFailures}
                        pipelineFailures={pipelineValidationFailures}
                      />
                    )}
                  </div>
                </>
              )}
            </fieldset>
          </form>
        </Form>
      </FieldsContainer>

      {isSettings ? (
        <SettingsNavigationGuard isDirty={isDirty} isSaving={settingsSave !== null} />
      ) : (
        <SheetFooter className="justify-between!">{actions}</SheetFooter>
      )}

      <NewPublicationPanel
        visible={publicationPanelVisible && !isDatabaseRegionBlocked}
        clusterId={clusterId}
        onClose={(newPublication?: string) => {
          if (newPublication) {
            form.setValue('tableSyncCopyMode', 'include_all_tables', {
              shouldDirty: true,
              shouldValidate: true,
            })
            form.setValue('tableSyncCopyTableIds', [], {
              shouldDirty: true,
              shouldValidate: true,
            })
            if (!isSettings) {
              form.setValue('tableOptions', [], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            form.setValue('publicationName', newPublication, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          setPublicationPanelVisible(false)
        }}
      />

      <ValidationWarningsDialog
        open={showValidationWarningsDialog && !isDatabaseRegionBlocked}
        onOpenChange={setShowValidationWarningsDialog}
        isLoading={isSaving}
        warningCount={validationWarnings.length}
        onConfirm={handleValidationWarningsConfirm}
      />

      <PipelineCostDialog
        open={showCostDialog && !isDatabaseRegionBlocked}
        clusterId={clusterId}
        isConfirming={isSaving}
        publicationName={pendingFormValues?.publicationName}
        publicationTables={pendingPublicationTables}
        tableSyncCopy={pendingTableSyncCopy}
        onOpenChange={setShowCostDialog}
        onConfirm={handleCostConfirm}
      />
    </>
  )
}
