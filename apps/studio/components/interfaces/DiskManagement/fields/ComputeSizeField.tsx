import { SupportCategories } from '@supabase/shared-types/out/constants'
import { useParams } from 'common'
import { CpuIcon, LockIcon, MicrochipIcon } from 'lucide-react'
import { useMemo } from 'react'
import { UseFormReturn, useWatch } from 'react-hook-form'
import {
  cn,
  FormField,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  RadioGroupCard,
  RadioGroupCardItem,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { ComputeBadge } from 'ui-patterns/ComputeBadge'

import { DiskStorageSchemaType } from '../DiskManagement.schema'
import { ComputeInstanceAddonVariantId, InfraInstanceSize } from '../DiskManagement.types'
import {
  ComputeAddonVariant,
  getAvailableComputeOptions,
  mapComputeSizeNameToAddonVariantId,
} from '../DiskManagement.utils'
import { BillingChangeBadge } from '../ui/BillingChangeBadge'
import FormMessage from '../ui/FormMessage'
import { useShowMicroUpgradeBadge } from './useShowMicroUpgradeBadge'
import { SupportLink } from '@/components/interfaces/Support/SupportLink'
import { useProjectAddonsQuery } from '@/data/subscriptions/project-addons-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { getComputeCpuLabel } from '@/lib/compute-labels'
import { SPARK_SIZE } from '@/lib/project-types/project-types'
import { openUpgradeDialog } from '@/state/spark-projects-mock'

const SKELETON_PLACEHOLDER_COUNT = 6

/**
 * to do: this could be a type from api-types
 */
type ComputeSizeFieldProps = {
  form: UseFormReturn<DiskStorageSchemaType>
  disabled?: boolean
}

export function ComputeSizeFieldMeta() {
  return <p>Hardware resources allocated to your Postgres database</p>
}

type ComputeSectionBillingBadgeProps = {
  form: UseFormReturn<DiskStorageSchemaType>
  show: boolean
  beforePrice: number
  afterPrice: number
}

export function ComputeSectionBillingBadge({
  form,
  show,
  beforePrice,
  afterPrice,
}: ComputeSectionBillingBadgeProps) {
  const computeSize = useWatch({ control: form.control, name: 'computeSize' })
  const { showMicroUpgradeBadge } = useShowMicroUpgradeBadge()

  return (
    <BillingChangeBadge
      show={show}
      beforePrice={beforePrice}
      afterPrice={afterPrice}
      free={showMicroUpgradeBadge && computeSize === 'ci_micro'}
    />
  )
}

/** The radio value standing for the smallest size, which has no compute add-on */
const SMALLEST_SIZE_VALUE = 'smallest'

export function ComputeSizeField({ form, disabled }: ComputeSizeFieldProps) {
  const { ref } = useParams()
  const { data: org } = useSelectedOrganizationQuery()
  const {
    project,
    isLoading: isMicroUpgradeLoading,
    showMicroUpgradeBadge,
  } = useShowMicroUpgradeBadge()
  const computeSizeCapability = useProjectCapability('computeSize')
  const { projectType } = useSelectedProjectType()
  // PROTOTYPE: Spark is the size below Nano. It shows as the current size, and picking a larger
  // one starts the compute upgrade rather than a resize
  const isOnSmallestSize = projectType.id === 'spark'

  // Some project types (High Availability during Alpha) run on a fixed compute size,
  // so every option other than the project's current size is locked
  const currentComputeVariantId = project?.infra_compute_size
    ? mapComputeSizeNameToAddonVariantId(project.infra_compute_size)
    : undefined

  const showComputePrice = useIsFeatureEnabled('project_addons:show_compute_price')

  const {
    data: addons,
    isPending: isAddonsLoading,
    error: addonsError,
  } = useProjectAddonsQuery({ projectRef: ref })

  const isLoading = isMicroUpgradeLoading || isAddonsLoading

  const { control, setValue, trigger } = form

  const availableAddons = useMemo(() => {
    return addons?.available_addons ?? []
  }, [addons])
  const availableOptions = useMemo(() => {
    /**
     * Returns the available compute options for the project
     * Also handles backwards compatibility for older API versions
     * Also handles a case in which Nano is not available from the API
     */
    return getAvailableComputeOptions(availableAddons, project?.cloud_provider)
  }, [availableAddons, project?.cloud_provider])

  const showSkeletons = isLoading
  const showLoadError = !isLoading && !!addonsError
  const showComputeOptions = !isLoading && !addonsError

  return (
    <FormField
      name="computeSize"
      control={control}
      render={({ field }) => (
        <div className="@container">
          <RadioGroupCard
            value={isOnSmallestSize ? SMALLEST_SIZE_VALUE : field.value}
            onValueChange={(value: ComputeInstanceAddonVariantId) => {
              // The smallest size is always the checked card, so any change picks a larger size
              if (isOnSmallestSize) {
                if (ref !== undefined) openUpgradeDialog(ref)
                return
              }
              setValue('computeSize', value, {
                shouldDirty: true,
                shouldValidate: true,
              })
              trigger('provisionedIOPS')
              trigger('throughput')
            }}
            disabled={disabled}
            className={cn(
              !addonsError && 'grid grid-cols-2 gap-4 @[680px]:grid-cols-3 @[900px]:grid-cols-4'
            )}
          >
            {showSkeletons &&
              Array(SKELETON_PLACEHOLDER_COUNT)
                .fill(0)
                .map((_, i) => <Skeleton key={i} className="w-full h-[110px] rounded-md" />)}
            {showLoadError && (
              <FormMessage message={'Failed to load Compute size options'} type="error">
                <p>{addonsError?.message}</p>
              </FormMessage>
            )}
            {showComputeOptions && (
              <>
                {isOnSmallestSize && (
                  <RadioGroupCardItem
                    showIndicator={false}
                    id={SMALLEST_SIZE_VALUE}
                    value={SMALLEST_SIZE_VALUE}
                    className="relative text-sm text-left flex flex-col gap-0 px-0 py-3 group w-full h-[110px]"
                    label={
                      <div className="w-full flex flex-col gap-3">
                        <div className="px-3 flex justify-between">
                          <ComputeBadge
                            className="inline-flex font-semibold"
                            infraComputeSize={undefined}
                          >
                            {SPARK_SIZE}
                          </ComputeBadge>
                        </div>
                        <p className="px-3 text-sm text-foreground-light">
                          Database, Data API, Auth and Storage
                        </p>
                      </div>
                    }
                  />
                )}
                {availableOptions.map((compute) => {
                  const lockedNanoDueToPlan =
                    org?.plan.id !== 'free' &&
                    project?.infra_compute_size !== 'nano' &&
                    compute.identifier === 'ci_nano'
                  const lockedByProjectType =
                    !isOnSmallestSize &&
                    !computeSizeCapability.isSupported &&
                    compute.identifier !== currentComputeVariantId

                  const lockedOption = lockedNanoDueToPlan || lockedByProjectType

                  // Nano on a paid plan is billed at the Micro rate
                  const isNanoBilledAsMicro =
                    org?.plan.id !== 'free' &&
                    project?.infra_compute_size === 'nano' &&
                    compute.identifier === 'ci_nano'

                  const price = isNanoBilledAsMicro
                    ? availableOptions.find(
                        (option: ComputeAddonVariant) => option.identifier === 'ci_micro'
                      )?.price
                    : compute.price

                  const cpuLabel = getComputeCpuLabel(compute.identifier, compute.meta?.cpu_cores)

                  return (
                    <RadioGroupCardItem
                      showIndicator={false}
                      id={compute.identifier}
                      key={compute.identifier}
                      value={compute.identifier}
                      className={cn(
                        'relative text-sm text-left flex flex-col gap-0 px-0 py-3 group w-full h-[110px]',
                        lockedOption && 'opacity-50'
                      )}
                      disabled={disabled || lockedOption}
                      label={
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div>
                              {showMicroUpgradeBadge && compute.identifier === 'ci_micro' && (
                                <HoverCard openDelay={200}>
                                  <HoverCardTrigger asChild>
                                    <div
                                      className="absolute -top-4 -right-3 text-violet-1100 flex items-center gap-1 bg-surface-75 py-0.5 px-2 rounded-full border border-violet-900 cursor-default"
                                      onClick={(e) => e.stopPropagation()}
                                      onPointerDown={(e) => e.stopPropagation()}
                                    >
                                      <span>Upgrade available</span>
                                    </div>
                                  </HoverCardTrigger>
                                  <HoverCardContent
                                    side="top"
                                    align="end"
                                    className="w-72"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <p className="text-sm font-medium text-foreground">
                                      Upgrade to Micro Compute
                                    </p>
                                    <p className="text-sm text-foreground-light">
                                      This Project is already paying for Micro Compute. You can
                                      upgrade to Micro Compute at any time when convenient.
                                    </p>
                                  </HoverCardContent>
                                </HoverCard>
                              )}
                              <div className="w-full flex flex-col gap-3 justify-between">
                                <div className="relative px-3 opacity-50 group-data-[state=checked]:opacity-100 flex justify-between">
                                  <ComputeBadge
                                    className="inline-flex font-semibold"
                                    infraComputeSize={compute.name as InfraInstanceSize}
                                  />
                                  <div className="flex items-center space-x-1">
                                    {lockedOption && (
                                      <div className="bg border rounded-lg h-7 w-7 flex items-center justify-center">
                                        <LockIcon size={14} />
                                      </div>
                                    )}
                                    {!lockedOption && showComputePrice && (
                                      <>
                                        <span
                                          className="text-foreground text-sm font-semibold"
                                          translate="no"
                                        >
                                          ${price}
                                        </span>
                                        <span className="text-foreground-light translate-y-px">
                                          {' '}
                                          /{' '}
                                          {compute.price_interval === 'monthly' ? (
                                            <span>month</span>
                                          ) : (
                                            <span>hour</span>
                                          )}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>

                                <div className="w-full">
                                  <div className="px-3 text-sm flex flex-col gap-1">
                                    <div className="text-foreground-light flex gap-2 items-center">
                                      <MicrochipIcon
                                        strokeWidth={1}
                                        size={14}
                                        className="text-foreground-lighter"
                                      />
                                      <span>
                                        {compute.identifier === 'ci_nano' && (
                                          <span>{'Up to '}</span>
                                        )}
                                        {compute.meta?.memory_gb ?? <span>{0}</span>}{' '}
                                        <span>GB memory</span>
                                      </span>
                                    </div>
                                    <div className="text-foreground-light flex gap-2 items-center">
                                      <CpuIcon
                                        strokeWidth={1}
                                        size={14}
                                        className="text-foreground-lighter"
                                      />
                                      <span>{cpuLabel}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </TooltipTrigger>
                          {!computeSizeCapability.isSupported && lockedByProjectType && (
                            <TooltipContent side="bottom" className="w-64 text-center">
                              {computeSizeCapability.reason}
                            </TooltipContent>
                          )}
                        </Tooltip>
                      }
                    />
                  )
                })}
                {computeSizeCapability.isSupported && (
                  <div
                    className={cn(
                      'relative text-sm text-left flex flex-col gap-0 px-0 py-3 w-full h-[110px]',
                      'bg-overlay rounded-md border p-2 hover:border-control-hover'
                    )}
                  >
                    <SupportLink
                      queryParams={{
                        projectRef: ref,
                        category: SupportCategories.SALES_ENQUIRY,
                        subject: 'Enquiry about larger instance sizes',
                      }}
                    >
                      <div className="w-full flex flex-col gap-3 justify-between">
                        <div className="relative px-3 flex justify-between">
                          <ComputeBadge infraComputeSize=">16XL" />

                          <div className="flex items-center space-x-1 opacity-50 ">
                            <span className="text-foreground-light text-sm">Contact Us</span>
                          </div>
                        </div>
                        <div className="w-full">
                          <div className="px-3 text-sm flex flex-col gap-1">
                            <div className="text-foreground-light flex gap-2 items-center">
                              <MicrochipIcon
                                strokeWidth={1}
                                size={14}
                                className="text-foreground-lighter"
                              />
                              <span>Custom memory</span>
                            </div>
                            <div className="text-foreground-light flex gap-2 items-center">
                              <CpuIcon
                                strokeWidth={1}
                                size={14}
                                className="text-foreground-lighter"
                              />
                              <span>Custom compute</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </SupportLink>
                  </div>
                )}
              </>
            )}
          </RadioGroupCard>
        </div>
      )}
    />
  )
}
