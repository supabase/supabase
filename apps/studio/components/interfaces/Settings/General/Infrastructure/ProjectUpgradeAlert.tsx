import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useFlag, useParams } from 'common'
import { AlertCircleIcon, AlertTriangleIcon } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
  Form,
  FormControl,
  FormField,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { z } from 'zod'

import { PLAN_DETAILS } from '@/components/interfaces/DiskManagement/ui/DiskManagement.constants'
import { Markdown } from '@/components/interfaces/Markdown'
import { extractPostgresVersionDetails } from '@/components/interfaces/ProjectCreation/ProjectCreation.utils'
import { getPreferredMajorUpgrade } from '@/components/interfaces/ProjectUpdates/major-upgrade'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useDiskAttributesQuery } from '@/data/config/disk-attributes-query'
import {
  ProjectUpgradeTargetVersion,
  useProjectUpgradeEligibilityQuery,
} from '@/data/config/project-upgrade-eligibility-query'
import { useSetProjectStatus } from '@/data/projects/project-detail-query'
import { useProjectUpgradeMutation } from '@/data/projects/project-upgrade-mutation'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { DOCS_URL, PROJECT_STATUS } from '@/lib/constants'

const formatValue = ({ postgres_version, release_channel }: ProjectUpgradeTargetVersion) => {
  return `${postgres_version}|${release_channel}`
}

export type MajorUpgradeState = 'default' | 'preferred' | 'blocked'

type UpgradeLayout = 'compact' | 'alert'

export const ProjectUpgradeAlert = ({
  layout,
  majorUpgradeState = 'default',
}: {
  layout: UpgradeLayout
  majorUpgradeState?: MajorUpgradeState
}) => {
  const navigate = useNavigate()
  const { ref } = useParams()
  const { data: org } = useSelectedOrganizationQuery()
  const { setProjectStatus } = useSetProjectStatus()

  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const projectUpgradeDisabled = useFlag('disableProjectUpgrade')

  let disabledReason: string | undefined
  if (projectUpgradeDisabled) disabledReason = 'Project upgrade is currently disabled'
  if (majorUpgradeState === 'blocked') {
    disabledReason = 'Wait for the current maintenance run to finish before upgrading Postgres.'
  }

  const planId = org?.plan.id ?? 'free'

  const { data: diskAttributes } = useDiskAttributesQuery({ projectRef: ref })
  const { includedDiskGB: includedDiskGBMeta } = PLAN_DETAILS[planId]
  const includedDiskGB = includedDiskGBMeta[diskAttributes?.attributes.type ?? 'gp3']
  const isDiskSizeUpdated = diskAttributes?.attributes.size_gb !== includedDiskGB

  const { data } = useProjectUpgradeEligibilityQuery({ projectRef: ref })
  const currentPgVersion = (data?.current_app_version ?? '').split('supabase-postgres-')[1]
  const preferredMajor =
    majorUpgradeState === 'preferred' ? getPreferredMajorUpgrade(data) : undefined
  const defaultTarget = preferredMajor ?? data?.target_upgrade_versions?.[0]
  const latestPgVersion = (preferredMajor?.app_version ?? data?.latest_app_version ?? '').split(
    'supabase-postgres-'
  )[1]

  const durationEstimateHours = data?.duration_estimate_hours || 1
  const legacyAuthCustomRoles = data?.legacy_auth_custom_roles || []

  const { mutate: upgradeProject, isPending: isUpgrading } = useProjectUpgradeMutation({
    onSuccess: (res, variables) => {
      setProjectStatus({ ref: variables.ref, status: PROJECT_STATUS.UPGRADING })
      toast.success('Upgrading project')
      navigate({
        to: '/project/$ref',
        params: { ref: variables.ref },
        search: { upgradeInitiated: 'true', trackingId: res.tracking_id },
      })
    },
  })

  const onConfirmUpgrade = async (values: z.infer<typeof FormSchema>) => {
    if (disabledReason) return toast.error(disabledReason)
    if (isUpgrading) return
    if (!ref) return toast.error('Project ref not found')

    const { postgresVersionSelection } = values

    const versionDetails = extractPostgresVersionDetails(postgresVersionSelection)
    if (!versionDetails) return toast.error('Invalid Postgres version')
    if (!versionDetails.postgresEngine) return toast.error('Missing target version')

    upgradeProject({
      ref,
      target_version: versionDetails.postgresEngine,
      release_channel: versionDetails.releaseChannel,
    })
  }

  const FormSchema = z.object({
    postgresVersionSelection: z.string(),
  })

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: 'onChange',
    defaultValues: {
      postgresVersionSelection: '',
    },
  })

  useEffect(() => {
    if (showUpgradeModal) return
    form.setValue('postgresVersionSelection', defaultTarget ? formatValue(defaultTarget) : '')
  }, [defaultTarget, form, showUpgradeModal])

  return (
    <UpgradeNotice layout={layout} latestPgVersion={latestPgVersion}>
      <Dialog open={showUpgradeModal} onOpenChange={(open) => setShowUpgradeModal(open)}>
        <DialogTrigger asChild>
          <ButtonTooltip
            size="tiny"
            variant={
              layout === 'alert' || majorUpgradeState === 'preferred' ? 'primary' : 'default'
            }
            className={layout === 'alert' ? 'mt-2' : undefined}
            disabled={!!disabledReason}
            tooltip={{
              content: {
                side: 'bottom',
                align: 'center',
                text: disabledReason,
              },
            }}
          >
            {layout === 'compact' ? 'Review upgrade' : 'Upgrade project'}
          </ButtonTooltip>
        </DialogTrigger>
        <DialogContent size="small">
          <DialogHeader>
            <DialogTitle>Confirm to upgrade Postgres version</DialogTitle>
          </DialogHeader>
          <DialogSectionSeparator />
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onConfirmUpgrade)}>
              <Admonition
                type="warning"
                className="border-x-0 border-t-0 rounded-none"
                title={`Your project will be offline for up to ${durationEstimateHours} hour${durationEstimateHours === 1 ? '' : 's'}`}
                description="It is advised to upgrade at a time when there will be minimal impact for your application."
              />
              <DialogSection>
                <div className="space-y-4">
                  <DialogDescription className="text-sm text-foreground">
                    All services will be offline and you will not be able to downgrade back to
                    Postgres {currentPgVersion}.
                  </DialogDescription>
                  {isDiskSizeUpdated && (
                    <Markdown
                      extLinks
                      className="text-foreground"
                      content={`Your current disk size of ${diskAttributes?.attributes.size_gb}GB will also be
                      [right-sized](${DOCS_URL}/guides/platform/upgrading#disk-sizing) with the upgrade.`}
                    />
                  )}
                  {/* @ts-ignore */}
                  {(data?.potential_breaking_changes ?? []).length > 0 && (
                    <Alert variant="destructive" title="Breaking changes">
                      <AlertCircleIcon className="h-4 w-4" strokeWidth={2} />
                      <AlertTitle>Breaking changes</AlertTitle>
                      <AlertDescription className="flex flex-col gap-3">
                        <p>
                          Your project will be upgraded across major versions of Postgres. This may
                          involve breaking changes.
                        </p>

                        <div>
                          <Button size="tiny" asChild>
                            <a
                              href={`${DOCS_URL}/guides/platform/migrating-and-upgrading-projects#caveats`}
                              target="_blank"
                              rel="noreferrer noopener"
                            >
                              View docs
                            </a>
                          </Button>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
                  {legacyAuthCustomRoles.length > 0 && (
                    <Alert
                      variant="warning"
                      title="Custom Postgres roles using md5 authentication have been detected"
                    >
                      <AlertTriangleIcon className="h-4 w-4" strokeWidth={2} />
                      <AlertTitle>
                        Custom Postgres roles will not work automatically after upgrade
                      </AlertTitle>
                      <AlertDescription className="flex flex-col gap-3">
                        <p>You must run a series of commands after upgrading.</p>
                        <p>
                          This is because new Postgres versions use scram-sha-256 authentication by
                          default and do not support md5, as it has been deprecated.
                        </p>
                        <div>
                          <p className="mb-1">Run the following commands after the upgrade:</p>
                          <div className="flex items-baseline gap-2">
                            <code data-code-style="plain" className="text-xs">
                              {legacyAuthCustomRoles.map((role) => (
                                <div key={role} className="pb-1">
                                  ALTER ROLE <span className="text-primary">{role}</span> WITH
                                  PASSWORD '<span className="text-primary">newpassword</span>';
                                </div>
                              ))}
                            </code>
                          </div>
                        </div>
                        <div>
                          <Button size="tiny" asChild>
                            <a
                              href={`${DOCS_URL}/guides/platform/migrating-and-upgrading-projects#caveats`}
                              target="_blank"
                              rel="noreferrer noopener"
                            >
                              View docs
                            </a>
                          </Button>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
                  <FormField
                    control={form.control}
                    name="postgresVersionSelection"
                    render={({ field }) => (
                      <FormItemLayout label="Select the version of Postgres to upgrade to">
                        <FormControl>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a Postgres version" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {(data?.target_upgrade_versions || [])?.map((value) => {
                                  const postgresVersion =
                                    value.app_version.split('supabase-postgres-')[1]
                                  return (
                                    <SelectItem key={formatValue(value)} value={formatValue(value)}>
                                      <div className="flex items-center gap-3">
                                        <span className="text-foreground">{postgresVersion}</span>
                                        {value.release_channel !== 'ga' && (
                                          <Badge variant="warning">{value.release_channel}</Badge>
                                        )}
                                      </div>
                                    </SelectItem>
                                  )
                                })}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </FormItemLayout>
                    )}
                  />
                </div>
              </DialogSection>
              {disabledReason && (
                <DialogSection>
                  <p role="status" className="text-sm text-foreground-light">
                    {disabledReason}
                  </p>
                </DialogSection>
              )}
              <DialogFooter>
                <Button onClick={() => setShowUpgradeModal(false)} disabled={isUpgrading}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={isUpgrading || !!disabledReason}
                  loading={isUpgrading}
                >
                  Confirm upgrade
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </UpgradeNotice>
  )
}

function UpgradeNotice({
  layout,
  latestPgVersion,
  children,
}: {
  layout: UpgradeLayout
  latestPgVersion?: string
  children: ReactNode
}) {
  if (layout === 'compact') {
    return (
      <Admonition
        type="note"
        layout="responsive"
        description={
          latestPgVersion
            ? `Postgres ${latestPgVersion} is now available.`
            : 'A Postgres upgrade is available.'
        }
        actions={children}
      />
    )
  }
  return (
    <Alert title="Your project can be upgraded to the latest version of Postgres">
      <AlertTitle>Your project can be upgraded to the latest version of Postgres</AlertTitle>
      <AlertDescription>
        <p>The latest version of Postgres ({latestPgVersion}) is available for your project.</p>
        {children}
      </AlertDescription>
    </Alert>
  )
}
