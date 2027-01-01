import { useNavigate, useRouter } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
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
import { SnowflakeFields } from '../DestinationPanel/DestinationForm/Snowflake/Fields'
import { DESTINATION_DOCS_PATHS } from '../DestinationPanel/DestinationPanel.constants'
import type { DestinationType } from '../DestinationPanel/DestinationPanel.types'
import { PipelineConnectionSection } from './PipelineConnectionSection'
import {
  PIPELINE_CREATION_STEP_IDS,
  PIPELINE_CREATION_STEPS as steps,
  type PipelineCreationStep,
} from './PipelineCreationFlow.constants'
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
import { usePipelineConnectionValidation } from './usePipelineConnectionValidation'
import { usePipelineCreationRegion } from './usePipelineCreationRegion'
import { usePipelineCreationSubmission } from './usePipelineCreationSubmission'
import { usePipelineDataValidation } from './usePipelineDataValidation'
import { usePipelineNavigationGuard } from './usePipelineNavigationGuard'
import { usePipelineReviewCosts } from './usePipelineReviewCosts'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { AlertError } from '@/components/ui/AlertError'
import { DocsButton } from '@/components/ui/DocsButton'
import { SteppedFlow, SteppedFlowHeader } from '@/components/ui/SteppedFlow/SteppedFlow'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { DOCS_URL } from '@/lib/constants'
import { navigateToUrl } from '@/lib/navigation'

const { useQueryState } = createQueryHooks('/project/$ref/database/pipelines/new')

const isStepId = (value: string): value is PipelineCreationStep =>
  (PIPELINE_CREATION_STEP_IDS as readonly string[]).includes(value)

const getDocsUrl = (step: string, destination: DestinationType) => {
  if (step === 'connection') return `${DOCS_URL}${DESTINATION_DOCS_PATHS[destination]}`
  if (step === 'data')
    return `${DOCS_URL}/guides/database/replication/pipelines#choosing-which-tables-to-copy`
  return undefined
}

type PipelineCreationFlowProps = {
  availableDestinations: DestinationType[]
  onClose: () => void
}

export const PipelineCreationFlow = ({
  availableDestinations,
  onClose,
}: PipelineCreationFlowProps) => {
  const projectRef = useProjectRef()
  const {
    preferred,
    clusterId,
    databaseRegion,
    isRegionReady,
    canUseRegion,
    sourceId,
    prepareRegion,
    isCreatingSource,
    regionError,
  } = usePipelineCreationRegion(projectRef)

  const navigate = useNavigate()
  const router = useRouter()
  const [step = 'destination', setQueryStep] = useQueryState('step')
  const setStep = useCallback(
    (nextStep: PipelineCreationStep, options?: { replace?: boolean }) =>
      setQueryStep(nextStep === 'destination' ? null : nextStep, {
        history: options?.replace ? 'replace' : 'push',
      }),
    [setQueryStep]
  )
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

  const { validateConnection, resetValidation, isValidating, isConnectionVerified, failures } =
    usePipelineConnectionValidation({ projectRef, clusterId, type, form })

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
      if (!(await prepareRegion())) return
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
      if (new URLSearchParams(router.state.location.searchStr).has('step')) {
        void setStep('destination', { replace: true })
      }
      return
    }
    if (step !== accessibleStep) void setStep(accessibleStep, { replace: true })
  }, [step, accessibleStep, router, setStep])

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
  else if (isCreatingSource) statusMessage = 'Preparing pipeline region…'
  else if (regionError) statusMessage = 'Couldn’t set up your pipeline in this region.'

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
              onStepChange={(stepId) => {
                if (isStepId(stepId)) void setStep(stepId)
              }}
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
                    region={{
                      clusterId,
                      databaseRegion,
                      isPreparing: isCreatingSource,
                      error: regionError,
                      onRetry: () => void handleNext(),
                      isRetrying: isBusy,
                    }}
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
