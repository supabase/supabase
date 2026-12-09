import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { parseAsStringEnum, useQueryState } from 'nuqs'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button, Form, Separator } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { DestinationLogo } from '../DestinationLogo'
import { BigQueryFields } from '../DestinationPanel/DestinationForm/BigQuery/Fields'
import { ClickHouseFields } from '../DestinationPanel/DestinationForm/ClickHouse/Fields'
import type { DestinationPanelSchemaType } from '../DestinationPanel/DestinationForm/DestinationForm.schema'
import { generateDefaultValues } from '../DestinationPanel/DestinationForm/DestinationForm.utils'
import { DuckLakeFields } from '../DestinationPanel/DestinationForm/DuckLake/Fields'
import { NewPublicationPanel } from '../DestinationPanel/DestinationForm/NewPublicationPanel'
import { PipelineRegionField } from '../DestinationPanel/DestinationForm/PipelineRegionField'
import { SnowflakeFields } from '../DestinationPanel/DestinationForm/Snowflake/Fields'
import { DESTINATION_DOCS_PATHS } from '../DestinationPanel/DestinationPanel.constants'
import type { DestinationType } from '../DestinationPanel/DestinationPanel.types'
import { usePreferredPipelineClusterId } from '../usePreferredPipelineClusterId'
import { PipelineConnectionSection } from './PipelineConnectionSection'
import { PIPELINE_CREATION_STEPS as steps } from './PipelineCreationFlow.constants'
import { PipelineCreationHeader } from './PipelineCreationHeader'
import { PipelineCreationSkeleton } from './PipelineCreationSkeleton'
import { PipelineDataReview } from './PipelineDataReview'
import { PipelineDataSection } from './PipelineDataSection'
import { PipelineDestinationReview } from './PipelineDestinationReview'
import { PipelineDestinationSelection } from './PipelineDestinationSelection'
import { PipelineReviewCosts } from './PipelineReviewCosts'
import {
  PipelineValidationAdmonition,
  SANDWICHED_ADMONITION_CLASS,
} from './PipelineValidationAdmonition'
import { useEnsurePipelineRegionSource } from './useEnsurePipelineRegionSource'
import { usePipelineConnectionValidation } from './usePipelineConnectionValidation'
import { usePipelineCreationSubmission } from './usePipelineCreationSubmission'
import { usePipelineDataValidation } from './usePipelineDataValidation'
import { usePipelineNavigationGuard } from './usePipelineNavigationGuard'
import { usePipelineReviewCosts } from './usePipelineReviewCosts'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { AlertError } from '@/components/ui/AlertError'
import { DocsButton } from '@/components/ui/DocsButton'
import { SteppedFlow, SteppedFlowHeader } from '@/components/ui/SteppedFlow/SteppedFlow'
import { useReplicationSourceId } from '@/data/replication/sources-query'
import { useLatest } from '@/hooks/misc/useLatest'
import { DOCS_URL } from '@/lib/constants'
import { navigateToUrl } from '@/lib/navigation'

const getDocsUrl = (step: string, destination: DestinationType) => {
  if (step === 'connection') return `${DOCS_URL}${DESTINATION_DOCS_PATHS[destination]}`
  if (step === 'data')
    return `${DOCS_URL}/guides/database/replication/pipelines#choosing-which-tables-to-copy`
  return undefined
}

const stepParser = parseAsStringEnum(steps.map(({ id }) => id))
  .withDefault('destination')
  .withOptions({ history: 'push', shallow: true, clearOnDefault: true })

type PipelineCreationFlowProps = {
  availableDestinations: DestinationType[]
  onClose: () => void
}

export const PipelineCreationFlow = ({
  availableDestinations,
  onClose,
}: PipelineCreationFlowProps) => {
  const preferred = usePreferredPipelineClusterId()
  const [placement, setPlacement] = useState<{
    clusterId: string | undefined
    databaseRegion: string | undefined
  }>()
  const clusterId = placement ? placement.clusterId : preferred.clusterId
  const databaseRegion = placement ? placement.databaseRegion : preferred.databaseRegion
  const isRegionReady = preferred.isReady
  const isRegionReadyRef = useLatest(isRegionReady)
  const canUseRegion = () => isRegionReadyRef.current
  const navigate = useNavigate()
  const [step, setStep] = useQueryState('step', stepParser)
  const hasInitializedStepRef = useRef(false)

  const [type, setType] = useState<DestinationType>(availableDestinations[0] ?? 'BigQuery')
  const [isPublicationPanelVisible, setIsPublicationPanelVisible] = useState(false)
  const form = useForm<DestinationPanelSchemaType>({
    defaultValues: generateDefaultValues({ editMode: false }),
    shouldUnregister: false,
  })
  const initialTypeRef = useRef(type)
  const { isDirty } = form.formState
  const { requestNavigation, completeNavigation, modalProps } = usePipelineNavigationGuard(
    isDirty || type !== initialTypeRef.current,
    () => isSubmitting
  )
  const handleClose = () => {
    if (!isSubmitting) requestNavigation(onClose)
  }
  const { ref: projectRef } = useParams()
  const { validateConnection, resetValidation, isValidating, isConnectionVerified, failures } =
    usePipelineConnectionValidation({ projectRef, clusterId, type, form })
  const sourceId = useReplicationSourceId({
    projectRef: isRegionReady ? projectRef : undefined,
    clusterId,
  })
  const {
    ensureRegionSource,
    isCreatingSource,
    isRetryingRegion,
    error: regionError,
  } = useEnsurePipelineRegionSource(projectRef)
  const {
    validateData,
    isValidatingData,
    isDataVerified,
    dataError,
    hasPublicationLoadError,
    publication,
  } = usePipelineDataValidation({ projectRef, clusterId, sourceId, type, form })
  const {
    handleSubmit,
    isSubmitting,
    destinationValidationFailures,
    pipelineValidationFailures,
    submitLabel,
  } = usePipelineCreationSubmission({
    type,
    clusterId,
    form,
    validateData,
    canUseRegion,
    onCreated: () => completeNavigation(onClose),
  })
  const submissionFailures = [...destinationValidationFailures, ...pipelineValidationFailures]
  const hasCriticalFailures = submissionFailures.some(
    ({ failure_type }) => failure_type === 'critical'
  )
  const hasWarnings = submissionFailures.some(({ failure_type }) => failure_type === 'warning')
  let validationMessage = 'Review the warnings above before starting the pipeline.'
  if (hasCriticalFailures) {
    validationMessage = hasWarnings
      ? 'Fix the above issues and review warnings before starting the pipeline.'
      : 'Fix the above issues before starting the pipeline.'
  }
  const isBusy = isValidating || isValidatingData || isSubmitting || isCreatingSource
  const accessibleStep = (() => {
    if (isSubmitting) return step
    if ((step === 'data' || step === 'review') && !isConnectionVerified) return 'connection'
    if (step === 'review' && !isDataVerified) return 'data'
    return step
  })()
  const costs = usePipelineReviewCosts({
    control: form.control,
    clusterId,
    publication,
    enabled: accessibleStep === 'review',
  })
  const handleNext = async () => {
    if (!canUseRegion()) return
    if (accessibleStep === 'connection') {
      if (!placement) setPlacement({ clusterId, databaseRegion })
      if (!(await ensureRegionSource(clusterId)) || !canUseRegion()) return
      if (!isConnectionVerified && !(await validateConnection())) return
    }
    if (accessibleStep === 'data' && !(await validateData())) return
    const next = steps[steps.findIndex(({ id }) => id === accessibleStep) + 1]
    if (next) void setStep(next.id)
  }
  const currentStep = steps.find((item) => item.id === accessibleStep) ?? steps[0]
  const docsUrl = getDocsUrl(accessibleStep, type)
  const canSelectDestination = availableDestinations.includes(type)

  useEffect(() => {
    if (!hasInitializedStepRef.current) {
      hasInitializedStepRef.current = true
      void setStep('destination', { history: 'replace' })
      return
    }
    if (step !== accessibleStep) void setStep(accessibleStep, { history: 'replace' })
  }, [step, accessibleStep, setStep])

  const header = (
    <PipelineCreationHeader
      onClose={handleClose}
      onNavigate={(href) => {
        if (!isSubmitting) requestNavigation(() => void navigateToUrl(navigate, href))
      }}
    />
  )

  let statusMessage = 'Pipeline creation ready'
  if (preferred.hasDatabaseRegionLookupFailed) statusMessage = 'Couldn’t load your database region.'
  else if (!isRegionReady) statusMessage = 'Loading pipeline creation…'
  else if (isCreatingSource) statusMessage = 'Preparing pipeline region'
  else if (regionError) statusMessage = 'Failed to prepare pipeline region.'
  const status = (
    <p role="status" aria-label="Pipeline setup status" className="sr-only">
      {statusMessage}
    </p>
  )

  if (!isRegionReady) {
    return (
      <div className="flex min-h-screen flex-col bg-dash-sidebar">
        {header}
        <main className="flex-1">
          {status}
          {preferred.hasDatabaseRegionLookupFailed ? (
            <div className="mx-auto w-full max-w-[760px] px-6 py-8">
              <AlertError
                error={preferred.databaseRegionError}
                subject="Couldn’t load your database region"
                showInstructions={false}
                hideContactSupport
                projectRef={projectRef}
                additionalActions={
                  <Button
                    loading={preferred.isFetchingDatabaseRegion}
                    onClick={() => void preferred.retryDatabaseRegion()}
                  >
                    Retry
                  </Button>
                }
              />
            </div>
          ) : (
            <PipelineCreationSkeleton />
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-dash-sidebar">
      {header}
      <main className="flex-1">
        {status}
        <Form {...form}>
          <fieldset disabled={isSubmitting} className="contents">
            <SteppedFlow
              steps={steps}
              currentStep={accessibleStep}
              onStepChange={setStep}
              onNext={handleNext}
              nextLoading={isBusy}
              navigationDisabled={isBusy}
              nextLabel="Continue"
              nextDisabled={
                (accessibleStep === 'destination' && !canSelectDestination) ||
                (accessibleStep === 'connection' && regionError !== null)
              }
              onCancel={handleClose}
              finalAction={{
                label: submitLabel,
                onClick: handleSubmit,
                loading: isSubmitting,
                disabled: costs.isInitialCostEstimateLoading,
              }}
            >
              <SteppedFlowHeader
                title={currentStep.title}
                description={currentStep.description(type)}
                actions={docsUrl && <DocsButton href={docsUrl} />}
              />
              {accessibleStep === 'destination' && (
                <div className="p-5">
                  <PipelineDestinationSelection
                    availableDestinations={availableDestinations}
                    value={type}
                    onChange={(value) => {
                      const next = availableDestinations.find((item) => item === value)
                      if (next) {
                        resetValidation()
                        setType(next)
                      }
                    }}
                    renderLogo={(value) => <DestinationLogo type={value} />}
                  />
                </div>
              )}
              {accessibleStep === 'connection' && (
                <>
                  <PipelineConnectionSection
                    type={type}
                    form={form}
                    revealInvalidSettings
                    regionField={
                      <>
                        <PipelineRegionField
                          clusterId={clusterId}
                          databaseRegion={databaseRegion}
                          isPreparing={isCreatingSource}
                        />
                        {regionError && (
                          <AlertError
                            error={regionError}
                            subject="Failed to prepare pipeline region"
                            showInstructions={false}
                            hideContactSupport
                            projectRef={projectRef}
                            additionalActions={
                              <Button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleNext()}
                              >
                                Retry
                              </Button>
                            }
                          />
                        )}
                      </>
                    }
                  >
                    {type === 'BigQuery' && <BigQueryFields form={form} editMode={false} />}
                    {type === 'DuckLake' && <DuckLakeFields form={form} editMode={false} />}
                    {type === 'Snowflake' && <SnowflakeFields form={form} editMode={false} />}
                    {type === 'ClickHouse' && <ClickHouseFields form={form} editMode={false} />}
                  </PipelineConnectionSection>
                  <PipelineValidationAdmonition failures={failures} />
                </>
              )}
              {accessibleStep === 'data' && (
                <>
                  <PipelineDataSection
                    type={type}
                    form={form}
                    clusterId={clusterId}
                    onSelectNewPublication={() => setIsPublicationPanelVisible(true)}
                    revealInvalidSettings
                    showLoadError={false}
                  />
                  {(hasPublicationLoadError || dataError) && (
                    <Admonition
                      type="danger"
                      title={
                        hasPublicationLoadError
                          ? 'Publication tables could not be loaded'
                          : 'Check data settings'
                      }
                      description={
                        hasPublicationLoadError ? 'Click Continue to try again.' : dataError
                      }
                      className={SANDWICHED_ADMONITION_CLASS}
                    />
                  )}
                </>
              )}
              {accessibleStep === 'review' && (
                <>
                  <PipelineDestinationReview
                    type={type}
                    control={form.control}
                    clusterId={clusterId}
                    databaseRegion={databaseRegion}
                    onEditDestination={() => void setStep('destination')}
                    onEditConnection={() => void setStep('connection')}
                    validationFailures={destinationValidationFailures}
                  />
                  <Separator />
                  <PipelineDataReview
                    type={type}
                    control={form.control}
                    publication={publication}
                    onEdit={() => void setStep('data')}
                    validationFailures={pipelineValidationFailures}
                  />
                  <Separator />
                  <PipelineReviewCosts
                    control={form.control}
                    publication={publication}
                    clusterId={clusterId}
                  />
                  <div role="status" aria-label="Pipeline validation status">
                    {submissionFailures.length > 0 && (
                      <Admonition
                        className={SANDWICHED_ADMONITION_CLASS}
                        type={hasCriticalFailures ? 'danger' : 'warning'}
                        description={validationMessage}
                      />
                    )}
                  </div>
                </>
              )}
            </SteppedFlow>
          </fieldset>
        </Form>
      </main>
      <NewPublicationPanel
        visible={isPublicationPanelVisible}
        clusterId={clusterId}
        onClose={(name) => {
          if (name) {
            form.setValue('publicationName', name, { shouldDirty: true, shouldValidate: true })
            form.setValue('tableSyncCopyMode', 'include_all_tables', {
              shouldDirty: true,
              shouldValidate: true,
            })
            form.setValue('tableSyncCopyTableIds', [], { shouldDirty: true, shouldValidate: true })
            form.setValue('tableOptions', [], { shouldDirty: true, shouldValidate: true })
          }
          setIsPublicationPanelVisible(false)
        }}
      />
      <DiscardChangesConfirmationDialog {...modalProps} />
    </div>
  )
}
