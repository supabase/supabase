import { IS_PLATFORM, useFlag } from 'common'
import { ChevronDownIcon, ChevronsDownUpIcon } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Button, Card, cn, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { getPreferredMajorUpgrade } from './major-upgrade'
import {
  getUpdatePreview,
  getMajorUpgradeState,
  getUpdateHistory,
  type UpdateHistoryRun,
  useUpdatePreview,
} from './preview'
import { UpcomingUpdate } from './UpcomingUpdate'
import { UpdateDetails } from './UpdateDetails'
import { UpdateSchedule } from './UpdateSchedule'
import { ServiceVersionsSection } from '@/components/interfaces/Settings/General/ServiceVersions/ServiceVersionsSection'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { StateDot } from '@/components/ui/StateDot'
import { useProjectUpgradeEligibilityQuery } from '@/data/config/project-upgrade-eligibility-query'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS, PROVIDERS } from '@/lib/constants/infrastructure'
import { useGrant } from '@/lib/grants'

export function ProjectUpdates({ projectRef }: { projectRef: string }) {
  const preview = useUpdatePreview(projectRef)
  const [expandedRuns, setExpandedRuns] = useState<string[]>([])
  const historyDetailsHeader = useRef<HTMLTableCellElement>(null)
  const update = getUpdatePreview(preview, projectRef)
  const combined = IS_PLATFORM && preview.combineServiceVersions
  const runs = getUpdateHistory(preview, projectRef)
  const hasExpandedRuns = runs.some((run) => expandedRuns.includes(run.time))

  return (
    <>
      {combined ? (
        <CombinedUpdates projectRef={projectRef} preview={preview} update={update} />
      ) : (
        <UpcomingUpdate preview={preview} update={update} combined={false} />
      )}
      <UpdateSchedule
        key={preview.access}
        preview={preview}
        scheduledTime={preview.scenario === 'scheduled' ? update?.time : undefined}
      />

      <PageSection id="history">
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>{combined ? 'Update history' : 'History'}</PageSectionTitle>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Update</TableHead>
                  <TableHead>Started (UTC)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead ref={historyDetailsHeader} tabIndex={-1} className="w-1">
                    <span className="sr-only">Details</span>
                    <div
                      inert={!hasExpandedRuns}
                      aria-hidden={!hasExpandedRuns || undefined}
                      className={cn(
                        'inline-flex motion-safe:transition-opacity motion-safe:duration-150 motion-safe:ease-out',
                        hasExpandedRuns ? 'opacity-100' : 'opacity-0'
                      )}
                    >
                      <ButtonTooltip
                        variant="text"
                        size="tiny"
                        aria-label="Collapse all rows"
                        // Tooltip repeats the label; screen readers would read it twice
                        aria-describedby={undefined}
                        icon={<ChevronsDownUpIcon aria-hidden />}
                        tooltip={{ content: { text: 'Collapse all rows' } }}
                        onClick={() => {
                          historyDetailsHeader.current?.focus()
                          setExpandedRuns([])
                        }}
                      />
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.length === 0 && (
                  <TableRow className="[&>td]:hover:bg-inherit">
                    <TableCell colSpan={4}>No update history yet.</TableCell>
                  </TableRow>
                )}
                {runs.map((run) => (
                  <UpdateHistoryRow
                    key={run.time}
                    run={run}
                    isExpanded={expandedRuns.includes(run.time)}
                    onToggle={() =>
                      setExpandedRuns((times) =>
                        times.includes(run.time)
                          ? times.filter((time) => time !== run.time)
                          : [...times, run.time]
                      )
                    }
                  />
                ))}
              </TableBody>
            </Table>
          </Card>
        </PageSectionContent>
      </PageSection>
    </>
  )
}

function CombinedUpdates({
  projectRef,
  preview,
  update,
}: {
  projectRef: string
  preview: ReturnType<typeof useUpdatePreview>
  update: ReturnType<typeof getUpdatePreview>
}) {
  const { data: project } = useSelectedProjectQuery()
  const { data: eligibility, isSuccess } = useProjectUpgradeEligibilityQuery({ projectRef })
  const replicas = useReadReplicasQuery({ projectRef })
  const upgradeGrant = useGrant('POST /v1/projects/{ref}/upgrade', { projectRef })
  const showDatabaseUpgrades = useIsFeatureEnabled('project_settings:database_upgrades')
  const upgradeDisabled = useFlag('disableProjectUpgrade')

  const hasEligibleMajorUpgrade =
    project?.status === PROJECT_STATUS.ACTIVE_HEALTHY &&
    project.cloud_provider !== PROVIDERS.AWS_K8S.id &&
    showDatabaseUpgrades &&
    !upgradeDisabled &&
    upgradeGrant.status === 'granted' &&
    replicas.isSuccess &&
    replicas.data.length <= 1 &&
    isSuccess &&
    !!getPreferredMajorUpgrade(eligibility)
  const majorUpgradeState = getMajorUpgradeState(preview, hasEligibleMajorUpgrade)

  return (
    <>
      <UpcomingUpdate
        preview={preview}
        update={update}
        combined
        preferMajorUpgrade={majorUpgradeState === 'preferred'}
      />
      <ServiceVersionsSection
        installed
        majorUpgradeState={majorUpgradeState}
        showPreviewUpgrade={preview.postgresUpgradeAvailable}
      />
    </>
  )
}

function UpdateHistoryRow({
  run,
  isExpanded,
  onToggle,
}: {
  run: UpdateHistoryRun
  isExpanded: boolean
  onToggle: () => void
}) {
  const detailsId = useId()
  const isFailed = run.status === 'Failed'

  return (
    <>
      <TableRow
        className={cn(
          'cursor-pointer',
          isExpanded && 'border-b-transparent has-[+tr:hover]:bg-surface-200'
        )}
        onClick={onToggle}
      >
        <TableCell>{run.title}</TableCell>
        <TableCell>
          {run.startedAt ? (
            <span onClick={(event) => event.stopPropagation()}>
              <TimestampInfo
                className="text-sm"
                utcTimestamp={run.startedAt}
                displayAs="utc"
                labelFormat="MMM D, HH:mm"
                tabIndex={0}
              />
            </span>
          ) : (
            'Unavailable'
          )}
        </TableCell>
        <TableCell>
          <StateDot
            variant={isFailed ? 'destructive' : 'success'}
            labelClassName={
              isFailed
                ? 'text-[color:color-mix(in_oklab,var(--color-destructive-600)_82%,var(--foreground))] dark:text-destructive-600'
                : 'text-foreground-light'
            }
          >
            {run.status}
          </StateDot>
        </TableCell>
        <TableCell className="w-1">
          <Button
            variant="text"
            aria-label={`Details for ${run.title}`}
            aria-expanded={isExpanded}
            aria-controls={detailsId}
            onClick={(event) => {
              event.stopPropagation()
              onToggle()
            }}
            icon={
              <ChevronDownIcon aria-hidden className={cn('size-4', isExpanded && 'rotate-180')} />
            }
          />
        </TableCell>
      </TableRow>
      <TableRow
        id={detailsId}
        hidden={!isExpanded}
        className="cursor-pointer [tr:hover+&]:bg-surface-200"
        onClick={() => {
          if (!window.getSelection()?.toString()) onToggle()
        }}
      >
        <TableCell colSpan={4} className="pt-0">
          {isExpanded && (
            <div className="border-t border-foreground/5 pt-3 [contain:inline-size]">
              <UpdateDetails update={run} />
            </div>
          )}
        </TableCell>
      </TableRow>
    </>
  )
}
