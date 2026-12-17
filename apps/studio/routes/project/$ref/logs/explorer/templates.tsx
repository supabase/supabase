import { createFileRoute } from '@tanstack/react-router'
import { useFlag, useParams } from 'common'
import { CodeIcon } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { Button, cn, Popover, PopoverContent, PopoverTrigger } from 'ui'

import { getLogsTemplates } from '@/components/interfaces/Settings/Logs/Logs.constants'
import type { LogTemplate } from '@/components/interfaces/Settings/Logs/Logs.types'
import CardButton from '@/components/ui/CardButton'
import { DynamicLink, type DynamicLinkProps } from '@/components/ui/DynamicLink'
import LogsExplorerHeader from '@/components/ui/Logs/LogsExplorerHeader'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useCanOpenLogsQuery, useOpenLogsQuery } from '@/hooks/analytics/useOpenLogsQuery'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'

export const Route = createFileRoute('/project/$ref/logs/explorer/templates')({
  component: LogsTemplatesPage,
  staticData: { logsLayoutTitle: 'Templates' },
})

function LogsTemplatesPage() {
  const { ref: projectRef } = useParams()
  const { logsTemplates: isTemplatesEnabled, logsShowMetadataIpTemplate: showMetadataIpTemplate } =
    useIsFeatureEnabled(['logs:templates', 'logs:show_metadata_ip_template'])
  const useOtelEndpoint = useFlag('otelLegacyLogs')

  if (!isTemplatesEnabled) {
    return <UnknownInterface urlBack={`/project/${projectRef}/logs/explorer`} />
  }

  const templates = getLogsTemplates(useOtelEndpoint)
  const allTemplates = showMetadataIpTemplate
    ? templates
    : templates.filter((template) => template.label !== 'Metadata IP')

  return (
    <div className="mx-auto h-full w-full px-5 py-6">
      <LogsExplorerHeader subtitle="Templates" />
      <div className="grid lg:grid-cols-3 gap-6 mt-4 pb-24">
        {allTemplates
          .sort((a, b) => a.label!.localeCompare(b.label!))
          .filter((template) => template.mode === 'custom')
          .map((template, i) => {
            return <Template key={i} projectRef={projectRef} template={template} />
          })}
      </div>
    </div>
  )
}

const Template = ({ projectRef, template }: { projectRef?: string; template: LogTemplate }) => {
  const [showPreview, setShowPreview] = useState(false)
  const canOpenLogsQuery = useCanOpenLogsQuery()

  const logsExplorerHref = `/project/${projectRef}/logs/explorer?q=${encodeURI(template.searchString)}`
  const sqlEditorHref = `/project/${projectRef}/sql/new?source=logs&content=${encodeURIComponent(template.searchString)}`

  return (
    <CardButton
      title={template.label}
      icon={
        <div
          className={cn(
            'duration-400 flex h-6 w-6 items-center justify-center rounded-sm transition-colors',
            'border bg-background-200',
            'group-hover:bg-primary-bright/15 group-hover:text-primary group-hover:border-primary-bright',
            'dark:border-background-selection dark:bg-background-200 dark:text-foreground',
            'dark:group-hover:border-primary-bright dark:group-hover:bg-primary-bright/15 dark:group-hover:text-primary'
          )}
        >
          <div className="scale-100 group-hover:scale-110">
            <CodeIcon size={12} strokeWidth={2} />
          </div>
        </div>
      }
      className="h-44"
      linkHref={canOpenLogsQuery ? sqlEditorHref : logsExplorerHref}
      containerElement={
        canOpenLogsQuery ? (
          <TemplateEditorLink href={sqlEditorHref} sql={template.searchString} />
        ) : undefined
      }
      description={template.description}
      footer={
        <div className="flex flex-row justify-end">
          <Popover onOpenChange={setShowPreview} open={showPreview}>
            <PopoverTrigger asChild>
              <Button
                asChild
                onClick={(e) => {
                  e.preventDefault()
                  setShowPreview(!showPreview)
                }}
              >
                <span>Preview</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="rounded-lg bg-alternative p-0">
              <pre className="whitespace-pre-line wrap-break-word rounded-lg bg-alternative p-4 text-sm">
                {template.searchString}
              </pre>
            </PopoverContent>
          </Popover>
        </div>
      }
    />
  )
}

/**
 * The card's link when the logs query source is on. It stays a link (to the SQL editor) so it
 * can open in a new tab; a plain click opens the query in Explorer or the SQL editor. The
 * Preview button inside the card prevents default first, so clicking it doesn't open the query.
 */
const TemplateEditorLink = ({ sql, ...props }: DynamicLinkProps & { sql: string }) => {
  const { openLogsQuery } = useOpenLogsQuery()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    openLogsQuery({ sql })
  }

  return <DynamicLink {...props} onClick={handleClick} />
}
