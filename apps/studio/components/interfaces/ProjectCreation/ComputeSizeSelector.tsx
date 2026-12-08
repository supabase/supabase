import { useMemo, type ReactNode } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { CloudProvider } from 'shared-data'
import {
  cn,
  FormField,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useWatch,
} from 'ui'
import { ComputeBadge } from 'ui-patterns/ComputeBadge'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { HIGH_AVAILABILITY_INSTANCE_SIZE, sizes } from './ProjectCreation.constants'
import { CreateProjectForm } from './ProjectCreation.schema'
import { HourlyBillingPanel } from '@/components/interfaces/Organization/BillingSettings/Subscription/HourlyBillingPanel'
import Panel from '@/components/ui/Panel'
import { instanceSizeSpecs } from '@/data/projects/new-project.constants'
import { SPARK_FREE_PROJECTS, SPARK_SIZE } from '@/lib/project-types/project-types'

const SHARED_VALUE = 'shared'
/** The Free Plan's instance, which the API picks when no size is sent */
const FREE_PLAN_VALUE = 'nano'

interface ComputeSizeSelectorProps {
  form: UseFormReturn<CreateProjectForm>
  /** Paid plans pick an instance size. The Free Plan gets its one free instance */
  canChooseInstanceSize: boolean
  /** PROTOTYPE: offers shared compute (Spark) as the smallest size */
  canChooseSharedCompute: boolean
}

export const ComputeSizeSelector = ({
  form,
  canChooseInstanceSize,
  canChooseSharedCompute,
}: ComputeSizeSelectorProps) => {
  const cloudProvider = useWatch({ control: form.control, name: 'cloudProvider' }) as CloudProvider
  const highAvailability = useWatch({ control: form.control, name: 'highAvailability' })
  const isSharedCompute = useWatch({ control: form.control, name: 'isSharedCompute' })

  const sizeOptions = useMemo(
    () =>
      highAvailability
        ? [HIGH_AVAILABILITY_INSTANCE_SIZE]
        : sizes.filter((option) =>
            instanceSizeSpecs[option].cloud_providers.includes(cloudProvider)
          ),
    [highAvailability, cloudProvider]
  )

  return (
    <Panel.Content>
      <FormField
        control={form.control}
        name="instanceSize"
        render={({ field }) => {
          const selectedSize = sizeOptions.find((option) => option === field.value)
          const selectedSpecs =
            selectedSize && !isSharedCompute ? instanceSizeSpecs[selectedSize] : undefined
          const instanceValue = canChooseInstanceSize ? field.value : FREE_PLAN_VALUE
          const selectedValue = isSharedCompute ? SHARED_VALUE : instanceValue

          const handleValueChange = (value: string) => {
            if (value === '') return
            form.setValue('isSharedCompute', value === SHARED_VALUE, { shouldDirty: true })
            if (value !== SHARED_VALUE && value !== FREE_PLAN_VALUE) field.onChange(value)
          }

          return (
            <FormItemLayout id="instanceSize" layout="horizontal" label="Compute size">
              <Select value={selectedValue} onValueChange={handleValueChange}>
                <SelectTrigger
                  id="instanceSize"
                  className="[&>span>div>div>[data-field=instance-details]]:hidden"
                >
                  <SelectValue placeholder="Select a compute size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {canChooseSharedCompute && !highAvailability && (
                      <SelectItem value={SHARED_VALUE}>
                        <ComputeOption
                          badge={
                            <ComputeBadge infraComputeSize={undefined}>{SPARK_SIZE}</ComputeBadge>
                          }
                          specs="Ready in seconds"
                          details={`Free for ${SPARK_FREE_PROJECTS} projects per organization`}
                        />
                      </SelectItem>
                    )}
                    {!canChooseInstanceSize && (
                      <SelectItem value={FREE_PLAN_VALUE}>
                        <ComputeOption
                          badge={<ComputeBadge infraComputeSize="nano" />}
                          specs="0.5 GB RAM / Shared CPU"
                          details="Free on the Free Plan"
                        />
                      </SelectItem>
                    )}
                    {canChooseInstanceSize &&
                      sizeOptions.map((option) => {
                        return (
                          <SelectItem key={option} value={option}>
                            <div className="flex flex-row gap-4 items-center">
                              <div className="w-14 flex items-center">
                                <ComputeBadge infraComputeSize={option} />
                              </div>

                              <div className="text-sm">
                                <span className="text-foreground">
                                  {instanceSizeSpecs[option].ram} RAM /{' '}
                                  {instanceSizeSpecs[option].cpu}
                                </span>
                                <p
                                  translate="no"
                                  className={cn(
                                    'text-xs',
                                    highAvailability
                                      ? 'line-through text-foreground-lighter'
                                      : 'text-foreground-light'
                                  )}
                                  data-field="instance-details"
                                >
                                  ${instanceSizeSpecs[option].priceHourly}/hour (~$
                                  {instanceSizeSpecs[option].priceMonthly}/month)
                                </p>
                                {highAvailability && (
                                  <p
                                    className="text-xs text-foreground-light"
                                    data-field="instance-details"
                                  >
                                    Free during Alpha
                                  </p>
                                )}
                              </div>
                            </div>
                          </SelectItem>
                        )
                      })}
                    {!highAvailability && (
                      <SelectItem key={'disabled'} value={'disabled'} disabled>
                        <div className="flex items-center justify-center w-full">
                          <span>Larger, dedicated compute available after creation</span>
                        </div>
                      </SelectItem>
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {isSharedCompute && (
                <p className="mt-3 text-sm text-foreground-light">
                  Runs the database, Data API, Auth and Storage. Upgrade compute any time for
                  Realtime, Edge Functions and direct database connections.
                </p>
              )}
              {!highAvailability && selectedSpecs && (
                <div className="mt-3">
                  <HourlyBillingPanel
                    perProjectMonthlyPrice={selectedSpecs.priceMonthly}
                    hourlyRate={selectedSpecs.priceHourly}
                  />
                </div>
              )}
            </FormItemLayout>
          )
        }}
      />
    </Panel.Content>
  )
}

/** One size in the list. Its details hide in the trigger, which only shows the badge and specs */
const ComputeOption = ({
  badge,
  specs,
  details,
}: {
  badge: ReactNode
  specs: string
  details: string
}) => (
  <div className="flex flex-row gap-4 items-center">
    <div className="w-14 flex items-center">{badge}</div>
    <div className="text-sm">
      <span className="text-foreground">{specs}</span>
      <p className="text-xs text-foreground-light" data-field="instance-details">
        {details}
      </p>
    </div>
  </div>
)
