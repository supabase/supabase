import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { ExternalLinkIcon, HelpCircleIcon } from 'lucide-react'
import { ReactNode } from 'react'
import { Button, cn, Loading, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import type { LogsEndpointParams } from '../Settings/Logs/Logs.types'
import type { BaseReportParams, ReportQueryType } from './Reports.types'
import { OpenLogsQueryButton } from '@/components/ui/OpenLogsQueryButton'
import Panel from '@/components/ui/Panel'
import { useReportQueryDestination } from '@/hooks/analytics/useOpenLogsQuery'
import { toLogsTimeRange } from '@/hooks/analytics/useOpenLogsQuery.utils'

export interface ReportWidgetProps<T = any> {
  data: T[]
  title: string
  description?: string
  error?: string | Object | null
  tooltip?: string | ReactNode
  className?: string
  contentClassName?: string
  headerClassName?: string
  renderer: (props: ReportWidgetRendererProps) => ReactNode
  append?: (props: ReportWidgetRendererProps) => ReactNode
  // for overriding props, such as data
  appendProps?: Partial<ReportWidgetRendererProps>
  // omitting params will hide the "View in logs explorer" button
  params?: BaseReportParams | LogsEndpointParams
  queryType?: ReportQueryType
  isLoading: boolean
  resolvedSql?: string
}

export interface ReportWidgetRendererProps<T = any> extends ReportWidgetProps<T> {
  projectRef: string
}

interface ReportWidgetOpenButtonProps {
  projectRef: string
  params: BaseReportParams | LogsEndpointParams
  queryType?: ReportQueryType
  resolvedSql?: string
}

const ReportWidgetOpenButton = ({
  projectRef,
  params,
  queryType,
  resolvedSql,
}: ReportWidgetOpenButtonProps) => {
  const navigate = useNavigate()
  const destination = useReportQueryDestination()

  if (queryType !== 'db' && (!destination || !params.sql)) return null

  if (queryType !== 'db' && destination !== 'Logs Explorer' && params.sql) {
    const label = `Open in ${destination}`
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <OpenLogsQueryButton
            sql={params.sql}
            timeRange={toLogsTimeRange(params.iso_timestamp_start, params.iso_timestamp_end)}
            icon={<ExternalLinkIcon />}
            className="px-1"
            aria-label={label}
          />
        </TooltipTrigger>
        <TooltipContent side="left">{label}</TooltipContent>
      </Tooltip>
    )
  }

  const label = queryType === 'db' ? 'Open in SQL Editor' : 'Open in Logs Explorer'

  const handleOpen = () => {
    if (queryType === 'db') {
      navigate({
        to: '/project/$ref/sql/$id',
        params: { ref: projectRef, id: 'new' },
        search: { content: resolvedSql },
      })
      return
    }

    navigate({
      to: '/project/$ref/logs/explorer',
      params: { ref: projectRef },
      search: {
        q: params.sql,
        its: params.iso_timestamp_start || '',
        ite: params.iso_timestamp_end || '',
      },
    })
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          icon={<ExternalLinkIcon />}
          className="px-1"
          aria-label={label}
          onClick={handleOpen}
        />
      </TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  )
}

const ReportWidget = (props: ReportWidgetProps) => {
  const { ref } = useParams()
  const projectRef = ref as string

  return (
    <Panel noMargin noHideOverflow className={cn('pb-0', props.className)} wrapWithLoading={false}>
      <Panel.Content className={cn('space-y-4', props.contentClassName)}>
        <div className={cn('flex flex-row items-start justify-between', props.headerClassName)}>
          <div className="gap-2">
            <div className="flex flex-row gap-2">
              <h3 className="w-full h-6">{props.title}</h3>{' '}
              {props?.tooltip && (
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="text-foreground-light" size={14} strokeWidth={1.5} />
                  </TooltipTrigger>
                  <TooltipContent side="bottom">{props.tooltip}</TooltipContent>
                </Tooltip>
              )}
            </div>
            <p className="text-sm text-foreground-light">{props.description}</p>
          </div>
          {props.params && (
            <ReportWidgetOpenButton
              projectRef={projectRef}
              params={props.params}
              queryType={props.queryType}
              resolvedSql={props.resolvedSql}
            />
          )}
        </div>

        <Loading active={props.isLoading}>
          {props.data === undefined
            ? null
            : props.renderer({ ...props, projectRef: projectRef as string })}
        </Loading>
      </Panel.Content>

      {props.append && (
        <>
          {props.append({
            ...props,
            ...(props.appendProps || {}),
            projectRef: projectRef as string,
          })}
        </>
      )}
    </Panel>
  )
}

export default ReportWidget
