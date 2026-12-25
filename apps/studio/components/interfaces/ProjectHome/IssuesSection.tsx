import { Link } from '@tanstack/react-router'
import { useFlag } from 'common'
import { CheckCircle2Icon } from 'lucide-react'
import {
  AiIconAnimation,
  Badge,
  Button,
  Card,
  CardContent,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { Row } from 'ui-patterns/Row'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { HomeCard } from './HomeCard'
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  SEVERITY_LABELS,
} from '@/components/interfaces/Issues/Issues.constants'
import {
  buildIssuePrompt,
  getIssueTelemetryProperties,
  summarizeAffected,
} from '@/components/interfaces/Issues/Issues.utils'
import { SeverityIndicator } from '@/components/interfaces/Issues/SeverityIndicator'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import CopyButton from '@/components/ui/CopyButton'
import type { Issue } from '@/data/issues/issue.types'
import { useProjectIssues } from '@/data/issues/useProjectIssues'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useTrack } from '@/lib/telemetry/track'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

const MAX_HOMEPAGE_ISSUES = 4

export const IssuesSection = ({ showEmptyState = false }: { showEmptyState?: boolean }) => {
  const projectRef = useProjectRef()
  const isHealthAdvisorInHomepageEnabled = useFlag('healthAdvisorInHomepage')
  const { issues, error, isError, isSuccess, refetch } = useProjectIssues({
    projectRef,
    enabled: !showEmptyState,
    includeHealth: isHealthAdvisorInHomepageEnabled,
  })

  return (
    <section aria-labelledby="home-issues-heading">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 id="home-issues-heading">Issues</h2>
          {!showEmptyState && isSuccess && <Badge>{issues.length.toLocaleString()} open</Badge>}
        </div>
        {!showEmptyState && (
          <Button asChild variant="default">
            <Link to="/project/$ref/issues" params={{ ref: projectRef }}>
              View all issues
            </Link>
          </Button>
        )}
      </div>
      {showEmptyState ? (
        <EmptyState />
      ) : (
        <>
          {!isSuccess && !isError && <GenericSkeletonLoader />}
          {isError && (
            <AlertError
              error={error}
              subject="Failed to retrieve issues"
              projectRef={projectRef}
              additionalActions={
                <Button variant="default" onClick={() => refetch()}>
                  Retry
                </Button>
              }
            />
          )}
          {isSuccess && issues.length === 0 && <EmptyState />}
          {issues.length > 0 && (
            <Row maxColumns={4} minWidth={280}>
              {issues.slice(0, MAX_HOMEPAGE_ISSUES).map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  issuesCount={issues.length}
                  projectRef={projectRef}
                />
              ))}
            </Row>
          )}
        </>
      )}
    </section>
  )
}

const IssueCard = ({
  issue,
  issuesCount,
  projectRef,
}: {
  issue: Issue
  issuesCount: number
  projectRef: string
}) => {
  const track = useTrack()
  const snap = useAiAssistantStateSnapshot()
  const { openSidebar } = useSidebarManagerSnapshot()
  const CategoryIcon = CATEGORY_ICONS[issue.category]
  const affectedSummary = summarizeAffected(issue.affected)

  const handleOpenIssue = () => {
    track('advisor_detail_opened', {
      origin: 'homepage',
      advisorSource: issue.source,
      ...getIssueTelemetryProperties(issue),
    })
  }

  const handleAskAssistant = () => {
    track('advisor_assistant_button_clicked', {
      origin: 'homepage',
      issuesCount,
      ...getIssueTelemetryProperties(issue),
    })
    openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
    snap.newChat({ name: issue.title, initialMessage: buildIssuePrompt(issue) })
  }

  return (
    <HomeCard
      href={`/project/${projectRef}/issues/${issue.id}`}
      onClick={handleOpenIssue}
      icon={<CategoryIcon size={16} strokeWidth={1.5} className="text-foreground-light" />}
      label={CATEGORY_LABELS[issue.category]}
      title={issue.title}
      meta={
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <SeverityIndicator severity={issue.severity} aria-hidden />
            {SEVERITY_LABELS[issue.severity]}
          </span>
          {affectedSummary && <span className="truncate">· {affectedSummary}</span>}
        </span>
      }
      actions={
        <>
          <ButtonTooltip
            variant="text"
            className="size-7 px-0"
            icon={<AiIconAnimation size={16} />}
            aria-label={`Ask Assistant about ${issue.title}`}
            tooltip={{ content: { text: 'Ask Assistant' } }}
            onClick={handleAskAssistant}
          />
          <Tooltip>
            <TooltipTrigger asChild>
              <CopyButton
                iconOnly
                variant="text"
                className="size-7 px-0"
                aria-label={`Copy ${issue.title} for your agent`}
                asyncText={() => buildIssuePrompt(issue)}
                onClick={() => track('ai_prompt_copied', { source: 'advisor_section' })}
              />
            </TooltipTrigger>
            <TooltipContent>Copy issue for your agent</TooltipContent>
          </Tooltip>
        </>
      }
    />
  )
}

const EmptyState = () => (
  <Card className="h-64 bg-transparent">
    <CardContent className="flex h-full flex-col items-center justify-center gap-2 p-8">
      <CheckCircle2Icon size={20} strokeWidth={1.5} className="text-foreground-muted" />
      <p className="text-center text-sm text-foreground-light">No open issues</p>
    </CardContent>
  </Card>
)
