import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import {
  COMPUTE_INSTANCE_DEPLOYABLE_RUNTIMES,
  COMPUTE_INSTANCE_SIZES,
  COMPUTE_REGION,
} from './Compute.constants'
import { canPlanDeployAccess, canPlanDeploySize } from './Compute.limits'
import type { ComputeInstanceAccess } from './Compute.types'
import { formatSize, generateComputeInstanceName } from './Compute.utils'
import { buildCapacityNotice, formatCliNotice } from './computeCliMessages'
import { ComputeInstanceSnippetTabs } from './ComputeInstanceSnippetTabs'
import { getComputeCapacity } from './ComputeUsage.utils'
import { RuntimeBadge } from './RuntimeBadge'
import { useComputeLimits } from './useComputeLimits'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

const FORM_ID = 'deploy-instance-form'

const DeployComputeInstanceFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  runtime: z.enum(COMPUTE_INSTANCE_DEPLOYABLE_RUNTIMES),
  size: z.enum(COMPUTE_INSTANCE_SIZES),
  access: z.enum(['private', 'public']),
  instances: z
    .union([z.literal(''), z.coerce.number().int().gte(1).lte(10)])
    .refine((value) => value !== '', 'Instances is required'),
})

type DeployComputeInstanceFormValues = z.infer<typeof DeployComputeInstanceFormSchema>

const DEFAULT_VALUES: DeployComputeInstanceFormValues = {
  name: '',
  runtime: 'deno',
  size: COMPUTE_INSTANCE_SIZES[0],
  access: 'private',
  instances: 1,
}

const ACCESS_OPTIONS: { value: ComputeInstanceAccess; label: string }[] = [
  { value: 'private', label: 'Private' },
  { value: 'public', label: 'Public' },
]

interface DeployComputeInstanceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Instances already declared across this project, counted against the concurrency cap. */
  runningInstances: number
}

export const DeployComputeInstanceDialog = ({
  open,
  onOpenChange,
  runningInstances,
}: DeployComputeInstanceDialogProps) => {
  const { data: organization } = useSelectedOrganizationQuery()
  const { limits, limitsLabel } = useComputeLimits(organization?.plan)
  const capacity = getComputeCapacity(runningInstances, limits.concurrentInstances)
  const isOutOfCapacity = capacity.status === 'full' || capacity.status === 'exceeded'

  const form = useForm<DeployComputeInstanceFormValues>({
    mode: 'onBlur',
    resolver: zodResolver(DeployComputeInstanceFormSchema),
    defaultValues: { ...DEFAULT_VALUES, name: generateComputeInstanceName() },
  })

  const [name, runtime, size, access, instances] = useWatch({
    control: form.control,
    name: ['name', 'runtime', 'size', 'access', 'instances'],
  })

  // The cap is enforced by the API, not here — this dialog only writes a CLI snippet. Stating
  // the headroom up front is the difference between planning around the cap and discovering it
  // from a 403.
  // The same builder the CLI would use, so the dialog shows the message the command will
  // actually print rather than a dashboard paraphrase of it.
  const cliNotice = organization
    ? buildCapacityNotice({
        runningInstances,
        concurrentInstances: limits.concurrentInstances,
        requestedInstances: typeof instances === 'number' ? instances : DEFAULT_VALUES.instances,
        planName: limitsLabel,
        organizationSlug: organization.slug,
      })
    : null

  const instancesDescription =
    capacity.limit === null
      ? '1 to 10'
      : `1 to 10 · ${runningInstances} of ${capacity.limit} concurrent instances in use`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="large">
        <DialogHeader>
          <DialogTitle>Deploy</DialogTitle>
        </DialogHeader>

        <DialogSectionSeparator />

        <Admonition
          type="note"
          title="This dashboard is read-only during the Private Alpha"
          description={`Configure an instance below, then deploy it locally. Compute instances only deploy to ${COMPUTE_REGION} during alpha.`}
          className="border-x-0 border-y-0 rounded-none"
        />

        {isOutOfCapacity && (
          <Admonition
            type="warning"
            title={`This project runs ${runningInstances} of ${capacity.limit} concurrent instances`}
            description={`Deploying more will fail until an instance stops. Upgrade from the ${limitsLabel} to raise the limit.`}
            className="border-x-0 border-y-0 rounded-none"
          />
        )}

        {capacity.status === 'low' && (
          <Admonition
            type="note"
            title={`${capacity.label} on this project`}
            description={`${runningInstances} of ${capacity.limit} concurrent instances are already running.`}
            className="border-x-0 border-y-0 rounded-none"
          />
        )}

        <DialogSectionSeparator />

        <DialogSection>
          <Form {...form}>
            <form id={FORM_ID} className="flex flex-col gap-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItemLayout label="Name">
                    <FormControl>
                      <Input {...field} placeholder="my-instance" />
                    </FormControl>
                  </FormItemLayout>
                )}
              />

              <FormField
                control={form.control}
                name="runtime"
                render={({ field }) => (
                  <FormItemLayout label="Runtime">
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COMPUTE_INSTANCE_DEPLOYABLE_RUNTIMES.map((value) => (
                          <SelectItem key={value} value={value}>
                            <RuntimeBadge runtime={value} />
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItemLayout>
                )}
              />

              <FormField
                control={form.control}
                name="size"
                render={({ field }) => (
                  <FormItemLayout
                    label="Size"
                    description="Fixed at deploy time and cannot be changed later"
                  >
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COMPUTE_INSTANCE_SIZES.map((value) => (
                          <SelectItem
                            key={value}
                            value={value}
                            disabled={!canPlanDeploySize(limits, value)}
                          >
                            {formatSize(value)}
                            {!canPlanDeploySize(limits, value) && (
                              <span className="ml-2 text-foreground-lighter">
                                Not in the {limitsLabel}
                              </span>
                            )}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItemLayout>
                )}
              />

              <FormField
                control={form.control}
                name="access"
                render={({ field }) => (
                  <FormItemLayout
                    label="Access"
                    description="Public instances serve HTTP without an API key check. Private instances run as background workers with no inbound access."
                  >
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ACCESS_OPTIONS.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                            disabled={!canPlanDeployAccess(limits, option.value)}
                          >
                            {option.label}
                            {!canPlanDeployAccess(limits, option.value) && (
                              <span className="ml-2 text-foreground-lighter">
                                Not in the {limitsLabel}
                              </span>
                            )}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItemLayout>
                )}
              />

              <FormField
                control={form.control}
                name="instances"
                render={({ field }) => (
                  <FormItemLayout label="Instances" description={instancesDescription}>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        min={1}
                        max={10}
                        onChange={(e) =>
                          field.onChange(
                            Number.isNaN(e.target.valueAsNumber) ? '' : e.target.valueAsNumber
                          )
                        }
                      />
                    </FormControl>
                  </FormItemLayout>
                )}
              />
            </form>
          </Form>
        </DialogSection>

        <DialogSectionSeparator />

        <DialogSection>
          <ComputeInstanceSnippetTabs
            input={{
              name: name ?? '',
              runtime: runtime ?? DEFAULT_VALUES.runtime,
              size: size ?? DEFAULT_VALUES.size,
              access: access ?? DEFAULT_VALUES.access,
              instances: typeof instances === 'number' ? instances : DEFAULT_VALUES.instances,
            }}
            tabs={['ai', 'cli', 'config']}
          />

          {cliNotice && (
            <pre
              className={cn(
                'mt-3 overflow-x-auto whitespace-pre-wrap rounded border px-3 py-2 font-mono text-xs',
                cliNotice.severity === 'error'
                  ? 'border-destructive-400 text-destructive'
                  : 'border-default text-foreground-light'
              )}
            >
              {formatCliNotice(cliNotice)}
            </pre>
          )}
        </DialogSection>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
