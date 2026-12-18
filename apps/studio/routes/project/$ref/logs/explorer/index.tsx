import { useMonaco } from '@monaco-editor/react'
import { createFileRoute } from '@tanstack/react-router'
import { useDebounce, useLocalStorage } from '@uidotdev/usehooks'
import { IS_PLATFORM, LOCAL_STORAGE_KEYS, useFlag } from 'common'
import dayjs from 'dayjs'
import type { editor } from 'monaco-editor'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button, ResizableHandle, ResizablePanel, ResizablePanelGroup } from 'ui'
import { z } from 'zod'

import { LegacyLogsRewriteAdmonition } from '@/components/interfaces/Settings/Logs/LegacyLogsRewriteAdmonition'
import {
  EXPLORER_DATEPICKER_HELPERS,
  getDefaultHelper,
  getLogsTemplates,
  LOGS_LARGE_DATE_RANGE_DAYS_THRESHOLD,
} from '@/components/interfaces/Settings/Logs/Logs.constants'
import { DatePickerValue } from '@/components/interfaces/Settings/Logs/Logs.DatePickers'
import {
  LogData,
  LogQueryError,
  LogsWarning,
  LogTemplate,
} from '@/components/interfaces/Settings/Logs/Logs.types'
import { UpdateSavedQueryModal } from '@/components/interfaces/Settings/Logs/Logs.UpdateSavedQueryModal'
import {
  checkForLimitClause,
  isStartOutsideRetention,
  useEditorHints,
} from '@/components/interfaces/Settings/Logs/Logs.utils'
import {
  buildLogQueryParams,
  resolveLogDateRange,
} from '@/components/interfaces/Settings/Logs/logsDateRange'
import { LogsQueryPanel } from '@/components/interfaces/Settings/Logs/LogsQueryPanel'
import { LogTable } from '@/components/interfaces/Settings/Logs/LogTable'
import UpgradePrompt from '@/components/interfaces/Settings/Logs/UpgradePrompt'
import { useRecentLogSqlSnippets } from '@/components/interfaces/Settings/Logs/useRecentLogSqlSnippets'
import { CodeEditor } from '@/components/ui/CodeEditor/CodeEditor'
import { DiffEditor } from '@/components/ui/DiffEditor'
import LoadingOpacity from '@/components/ui/LoadingOpacity'
import ShimmerLine from '@/components/ui/ShimmerLine'
import { ContentOfType, useContentQuery } from '@/data/content/content-query'
import {
  UpsertContentPayload,
  useContentUpsertMutation,
} from '@/data/content/content-upsert-mutation'
import {
  LEGACY_LOGS_DIALECT_CHECK_DEBOUNCE_MS,
  shouldOfferLegacyLogsRewrite,
} from '@/data/logs/logs-sql-rewrite'
import { untrustedLogSql } from '@/data/logs/safe-analytics-sql'
import {
  useLegacyLogsRewrite,
  type LegacyLogsRewriteProposal,
} from '@/hooks/analytics/useLegacyLogsRewrite'
import { useLogsQuery } from '@/hooks/analytics/useLogsQuery'
import { legacyLogsSearchShape, useLogsUrlState } from '@/hooks/analytics/useLogsUrlState'
import { useCustomContent } from '@/hooks/custom-content/useCustomContent'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useUpgradePrompt } from '@/hooks/misc/useUpgradePrompt'
import { uuidv4 } from '@/lib/helpers'
import { useProfile } from '@/lib/profile'
import { searchString } from '@/lib/search-params'
import { useTrack } from '@/lib/telemetry/track'
import type { LogSqlSnippets } from '@/types'

const logsExplorerSearchSchema = z.object({
  ...legacyLogsSearchShape,
  q: searchString(),
  queryId: searchString(),
})

export const Route = createFileRoute('/project/$ref/logs/explorer/')({
  component: LogsExplorerPage,
  validateSearch: logsExplorerSearchSchema,
  staticData: { logsLayoutTitle: 'Explorer' },
})

type SaveQueryFormValues = { name: string; description?: string }

const LOCAL_PLACEHOLDER_QUERY =
  'select\n  timestamp, event_message, metadata\n  from edge_logs limit 5'

const PLATFORM_PLACEHOLDER_QUERY =
  'select\n  cast(timestamp as datetime) as timestamp,\n  event_message, metadata \nfrom edge_logs \nlimit 5'

const OTEL_PLACEHOLDER_QUERY =
  "select\n  timestamp,\n  event_message,\n  log_attributes\nfrom logs\nwhere source = 'edge_logs'\norder by timestamp desc\nlimit 5"

const otelSourceQuery = (source: string) =>
  `select\n  timestamp,\n  event_message,\n  log_attributes\nfrom logs\nwhere source = '${source}'\norder by timestamp desc\nlimit 100`

const MISSING_LIMIT_ERROR: LogQueryError = {
  error: {
    code: 400,
    status: 'INVALID_ARGUMENT',
    message: 'A LIMIT clause is required.',
    errors: [{ domain: 'logs', reason: 'missingLimit', message: 'A LIMIT clause is required.' }],
  },
}

function LogsExplorerPage() {
  useEditorHints()
  const track = useTrack()
  const monaco = useMonaco()
  const navigate = Route.useNavigate()
  const { profile } = useProfile()
  const { ref: projectRef } = Route.useParams()
  const { q, queryId } = Route.useSearch()
  const useOtelEndpoint = useFlag('otelLegacyLogs')
  const { logsShowMetadataIpTemplate } = useIsFeatureEnabled(['logs:show_metadata_ip_template'])

  const allTemplates = useMemo(() => {
    const templates = getLogsTemplates(useOtelEndpoint)
    if (logsShowMetadataIpTemplate) return templates
    else return templates.filter((x) => x.label !== 'Metadata IP')
  }, [logsShowMetadataIpTemplate, useOtelEndpoint])

  const editorRef = useRef<editor.IStandaloneCodeEditor>(null)
  const [editorId] = useState<string>(uuidv4())
  const { search, setSearch, timestampStart, timestampEnd, setTimeRange } = useLogsUrlState()
  const defaultHelper = useMemo(() => getDefaultHelper(EXPLORER_DATEPICKER_HELPERS), [])
  const initialDatePickerValue = useMemo<DatePickerValue>(() => {
    if (timestampStart && timestampEnd) {
      return { from: timestampStart, to: timestampEnd, isHelper: false }
    }
    if (timestampStart) {
      return { from: timestampStart, to: timestampEnd || '', isHelper: false }
    }
    return {
      from: defaultHelper.calcFrom(),
      to: defaultHelper.calcTo(),
      isHelper: true,
      text: defaultHelper.text,
    }
  }, [timestampStart, timestampEnd, defaultHelper])
  const [datePickerValue, setDatePickerValue] = useState<DatePickerValue>(initialDatePickerValue)

  const { logsDefaultQuery } = useCustomContent(['logs:default_query'])
  const PLACEHOLDER_QUERY = useOtelEndpoint
    ? OTEL_PLACEHOLDER_QUERY
    : IS_PLATFORM
      ? (logsDefaultQuery ?? PLATFORM_PLACEHOLDER_QUERY)
      : LOCAL_PLACEHOLDER_QUERY

  const [editorValue, setEditorValue] = useState<string>(PLACEHOLDER_QUERY)
  const [saveModalOpen, setSaveModalOpen] = useState<boolean>(false)
  const [warnings, setWarnings] = useState<LogsWarning[]>([])
  const [showMissingLimitError, setShowMissingLimitError] = useState<boolean>(false)
  const [selectedLog, setSelectedLog] = useState<LogData | null>(null)
  const [rewriteProposal, setRewriteProposal] = useState<LegacyLogsRewriteProposal | null>(null)
  const [rewriteBannerDismissed, setRewriteBannerDismissed] = useLocalStorage<boolean>(
    `project-${projectRef}-logs-rewrite-banner-dismissed`,
    false
  )

  const [recentLogs, setRecentLogs] = useRecentLogSqlSnippets(projectRef)

  const { getEntitlementNumericValue } = useCheckEntitlements('log.retention_days')
  const entitledToAuditLogDays = getEntitlementNumericValue()

  const { data: content } = useContentQuery({ projectRef, type: 'log_sql' })
  const query = content?.content.find((x): x is ContentOfType<'log_sql'> => x.id === queryId)

  const resolvedRange = useMemo(() => {
    if (datePickerValue.isHelper) {
      return resolveLogDateRange(datePickerValue)
    }
    if (timestampStart && timestampEnd) {
      return { from: timestampStart, to: timestampEnd }
    }
    return resolveLogDateRange(datePickerValue)
  }, [timestampStart, timestampEnd, datePickerValue])

  const {
    params,
    logData,
    error,
    isLoading: logsLoading,
    setParams,
  } = useLogsQuery({
    projectRef,
    initialParams: {
      iso_timestamp_start: resolvedRange.from,
      iso_timestamp_end: resolvedRange.to,
    },
    enabled: true,
    options: { useOtel: useOtelEndpoint },
  })

  const results = logData
  const isLoading = logsLoading

  // Debounced so the dialect heuristics don't run on every keystroke, matching the
  // SQL editor's rewrite banner.
  const settledEditorValue = useDebounce(editorValue, LEGACY_LOGS_DIALECT_CHECK_DEBOUNCE_MS)
  const shouldShowRewriteCTA = useMemo(
    () =>
      shouldOfferLegacyLogsRewrite({
        sql: settledEditorValue,
        isClickhouseLogsEnabled: useOtelEndpoint,
      }),
    [settledEditorValue, useOtelEndpoint]
  )

  const {
    state: rewriteState,
    requestRewrite,
    dismiss: dismissRewriteBanner,
  } = useLegacyLogsRewrite({
    // Read straight from the editor instance — `editorValue` state can lag the
    // most recent keystroke.
    readSql: () => editorRef.current?.getValue() ?? editorValue,
    onProposal: setRewriteProposal,
    onDismissed: () => setRewriteBannerDismissed(true),
  })
  const isRewriting = rewriteState.status === 'rewriting'
  const hasUnacknowledgedRewriteOutcome =
    rewriteState.status === 'failed' || rewriteState.status === 'noRewriteNeeded'

  const { mutateAsync: upsertContent, isPending: isUpsertingContent } = useContentUpsertMutation({
    onError: (e) => {
      const error = e as { message: string }
      console.error(error)
      setSaveModalOpen(false)
      if (queryId) {
        toast.error(`Failed to update query: ${error.message}`)
      } else {
        toast.error(`Failed to save query: ${error.message}`)
      }
    },
    onSuccess: (_data, vars) => {
      setSaveModalOpen(false)
      if (queryId) {
        toast.success(`Updated "${vars.payload.name}" log query`)
      } else {
        toast.success(`Saved "${vars.payload.name}" log query`)
      }
    },
  })

  const addRecentLogSqlSnippet = (snippet: Partial<LogSqlSnippets.Content>) => {
    const defaults: LogSqlSnippets.Content = {
      schema_version: '1',
      unchecked_sql: untrustedLogSql(''),
      content_id: '',
    }
    setRecentLogs([...recentLogs, { ...defaults, ...snippet }])
  }

  const { showUpgradePrompt, setShowUpgradePrompt } = useUpgradePrompt(
    params.iso_timestamp_start as string
  )

  const onSelectTemplate = (template: LogTemplate) => {
    if (editorRef.current && monaco) {
      const editorModel = editorRef.current?.getModel()

      editorRef.current.pushUndoStop()
      editorRef.current.executeEdits(`insert-identifier`, [
        {
          text: template.searchString,
          range: editorModel?.getFullModelRange() ?? new monaco.Range(1, 1, 1, 1),
        },
      ])
      editorRef.current.pushUndoStop()
      editorRef.current.focus()
    }

    addRecentLogSqlSnippet({ unchecked_sql: untrustedLogSql(template.searchString) })
  }

  const acceptRewrite = () => {
    if (!rewriteProposal) return
    editorRef.current?.setValue(rewriteProposal.modified)
    setEditorValue(rewriteProposal.modified)
    setRewriteProposal(null)
    toast.success('Applied the ClickHouse rewrite')
  }

  const discardRewrite = () => setRewriteProposal(null)

  const handleRun = (value?: string | React.MouseEvent) => {
    track('log_explorer_query_run_button_clicked', { is_saved_query: !!queryId })

    // Read the latest value straight from the editor instance rather than from
    // `editorValue` state, which can lag behind the most recent keystroke. This
    // keeps the Run button consistent with the Cmd+Enter keybinding.
    const liveValue = editorRef.current?.getValue()
    const query = typeof value === 'string' ? value || editorValue : (liveValue ?? editorValue)

    if (!checkForLimitClause(query)) {
      setShowMissingLimitError(true)
      setSelectedLog(null)
      return
    }
    setShowMissingLimitError(false)

    const resolvedParams = buildLogQueryParams(datePickerValue, query)

    setSelectedLog(null)
    setParams((prev) => ({
      ...prev,
      sql: resolvedParams.sql,
      iso_timestamp_start: resolvedParams.from,
      iso_timestamp_end: resolvedParams.to,
    }))
    if (!datePickerValue.isHelper) {
      setTimeRange(resolvedParams.from, resolvedParams.to)
    } else {
      setTimeRange('', '')
    }
    setSearch(query)
    addRecentLogSqlSnippet({ unchecked_sql: untrustedLogSql(query) })
  }

  const handleInsertSource = (source: string) => {
    if (editorRef.current && monaco) {
      const editorModel = editorRef.current?.getModel()
      const currentValue = editorRef.current.getValue()

      let updatedValue: string
      if (useOtelEndpoint) {
        const sourceFilter = /source\s*=\s*'[^']*'/i
        updatedValue = sourceFilter.test(currentValue)
          ? currentValue.replace(sourceFilter, `source = '${source}'`)
          : otelSourceQuery(source)
      } else {
        const index = currentValue.indexOf('from')
        updatedValue =
          index < 0
            ? `${currentValue}${source}`
            : `${currentValue.substring(0, index + 4)} ${source} ${currentValue.substring(index + 5)}`
      }

      editorRef.current.pushUndoStop()
      editorRef.current.executeEdits(`insert-identifier`, [
        {
          text: updatedValue,
          range: editorModel?.getFullModelRange() ?? new monaco.Range(1, 1, 1, 1),
        },
      ])
      editorRef.current.pushUndoStop()
      editorRef.current.focus()
    }
  }

  const handleCreateQuery = async (values: SaveQueryFormValues) => {
    if (!projectRef) return console.error('Project ref is required')
    if (!profile) return console.error('Profile is required')

    const id = uuidv4()
    const payload: UpsertContentPayload = {
      id,
      name: values.name,
      description: values.description || '',
      type: 'log_sql' as const,
      content: {
        content_id: editorId,
        unchecked_sql: untrustedLogSql(editorValue),
        schema_version: '1',
        favorite: false,
      } as LogSqlSnippets.Content,
      owner_id: profile.id,
      visibility: 'user' as const,
    }
    await upsertContent(
      { projectRef, payload },
      {
        onSuccess: () =>
          void navigate({
            to: '/project/$ref/logs/explorer',
            params: { ref: projectRef },
            search: { queryId: id },
          }),
      }
    )
  }

  async function handleOnSave() {
    if (!projectRef) return console.error('Project ref is required')

    const currentSql = editorRef.current?.getValue() ?? editorValue

    // if we have a queryId, we are editing a saved query
    if (queryId && query) {
      await upsertContent({
        projectRef: projectRef!,
        payload: {
          ...query,
          description: query.description ?? undefined,
          content: {
            ...(query.content as LogSqlSnippets.Content),
            unchecked_sql: untrustedLogSql(currentSql),
          },
        },
      })

      return
    }

    setSaveModalOpen(!saveModalOpen)
  }

  const handleDateChange = (value: DatePickerValue) => {
    setDatePickerValue(value)
    const resolvedRange = resolveLogDateRange(value)
    const shouldShowUpgradePrompt = isStartOutsideRetention(
      resolvedRange.from,
      entitledToAuditLogDays
    )

    if (shouldShowUpgradePrompt) {
      setShowUpgradePrompt(true)
      return
    }

    if (value.isHelper) {
      setTimeRange('', '')
    } else {
      setTimeRange(resolvedRange.from || '', resolvedRange.to || '')
    }
    setSelectedLog(null)
    setParams((prev) => ({
      ...prev,
      iso_timestamp_start: resolvedRange.from,
      iso_timestamp_end: resolvedRange.to,
    }))
  }

  const querySql = (query?.content as LogSqlSnippets.Content | undefined)?.unchecked_sql
  useEffect(() => {
    if (search) {
      setEditorValue(search)
    } else if (q && !queryId) {
      setEditorValue(q)
      setSearch(q)
    } else if (queryId && querySql) {
      setEditorValue(querySql)
      editorRef.current?.setValue(querySql)
    } else if (!queryId) {
      setEditorValue(PLACEHOLDER_QUERY)
      editorRef.current?.setValue(PLACEHOLDER_QUERY)
    }
  }, [q, search, queryId, querySql, setSearch, PLACEHOLDER_QUERY])

  useEffect(() => {
    // prevents overwriting when the user selects a helper.
    // without this, if the user selects "last 3 days" it would overwrite it with "last hour"
    // its the simplest solution I could come up with - jordi
    if (!initialDatePickerValue.isHelper) {
      setDatePickerValue(initialDatePickerValue)
    }
  }, [initialDatePickerValue])

  useEffect(() => {
    let newWarnings = []
    const start = timestampStart ? dayjs(timestampStart) : dayjs()
    const end = timestampEnd ? dayjs(timestampEnd) : dayjs()
    const daysDiff = Math.abs(start.diff(end, 'days'))

    if (daysDiff >= LOGS_LARGE_DATE_RANGE_DAYS_THRESHOLD) {
      newWarnings.push({
        text: 'Querying large date ranges can be slow. Consider selecting a smaller date range.',
      })
    }
    setWarnings(newWarnings)
  }, [timestampStart, timestampEnd])

  useEffect(() => {
    if (showMissingLimitError && checkForLimitClause(editorValue)) {
      setShowMissingLimitError(false)
    }
  }, [editorValue, showMissingLimitError])

  // Show the prompt on page load based on query params
  useEffect(() => {
    if (timestampStart) {
      const shouldShowUpgradePrompt = isStartOutsideRetention(
        timestampStart,
        entitledToAuditLogDays
      )
      if (shouldShowUpgradePrompt) {
        setShowUpgradePrompt(true)
      }
    }
  }, [timestampStart, entitledToAuditLogDays, setShowUpgradePrompt])

  return (
    <div className="w-full h-full mx-auto">
      <ResizablePanelGroup
        className="w-full h-full max-h-screen"
        orientation="vertical"
        autoSaveId={LOCAL_STORAGE_KEYS.LOG_EXPLORER_SPLIT_SIZE}
      >
        <ResizablePanel collapsible minSize="5">
          <LogsQueryPanel
            value={datePickerValue}
            onDateChange={handleDateChange}
            onSelectSource={handleInsertSource}
            templates={allTemplates.filter((template) => template.mode === 'custom')}
            onSelectTemplate={onSelectTemplate}
            warnings={warnings}
            showRewriteAction={shouldShowRewriteCTA && rewriteBannerDismissed}
            isRewriting={isRewriting}
            onRewrite={requestRewrite}
          />
          {(hasUnacknowledgedRewriteOutcome ||
            (shouldShowRewriteCTA && !rewriteBannerDismissed)) && (
            <LegacyLogsRewriteAdmonition
              state={rewriteState}
              onRewrite={requestRewrite}
              onDismiss={dismissRewriteBanner}
            />
          )}
          <ShimmerLine active={isLoading} />
          <div className="relative h-full">
            <CodeEditor
              // Ensure we reset the editor to the query content whenever the selected query changes
              key={queryId}
              id={editorId}
              editorRef={editorRef}
              language="pgsql"
              defaultValue={editorValue}
              onInputChange={(v) => setEditorValue(v || '')}
              actions={{ runQuery: { enabled: true, callback: handleRun } }}
              options={{ scrollBeyondLastLine: true }}
            />
            {rewriteProposal && (
              <div className="absolute inset-0 z-10 flex flex-col bg-studio">
                <div className="flex items-center justify-between gap-2 border-b bg-surface-100 px-4 py-2">
                  <span className="text-xs text-foreground-light">
                    Review the ClickHouse SQL rewrite before accepting it
                  </span>
                  <div className="flex items-center gap-2">
                    <Button size="tiny" onClick={discardRewrite}>
                      Discard
                    </Button>
                    <Button variant="primary" size="tiny" onClick={acceptRewrite}>
                      Accept
                    </Button>
                  </div>
                </div>
                <div className="min-h-0 flex-1">
                  <DiffEditor
                    language="pgsql"
                    original={rewriteProposal.original}
                    modified={rewriteProposal.modified}
                    options={{ renderSideBySide: true, renderGutterMenu: false }}
                  />
                </div>
              </div>
            )}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel collapsible minSize="5" className="overflow-auto">
          <LoadingOpacity active={isLoading}>
            <LogTable
              isSaving={isUpsertingContent}
              showHistogramToggle={false}
              onRun={handleRun}
              onSave={handleOnSave}
              hasEditorValue={Boolean(editorValue)}
              data={showMissingLimitError ? [] : results}
              error={showMissingLimitError ? MISSING_LIMIT_ERROR : error}
              projectRef={projectRef}
              onSelectedLogChange={setSelectedLog}
              selectedLog={selectedLog || undefined}
              sqlQuery={editorValue}
            />

            <div className="flex flex-row justify-end mt-2">
              <UpgradePrompt show={showUpgradePrompt} setShowUpgradePrompt={setShowUpgradePrompt} />
            </div>
          </LoadingOpacity>
        </ResizablePanel>
      </ResizablePanelGroup>

      <UpdateSavedQueryModal
        header="Save log query"
        visible={saveModalOpen}
        initialValues={{ name: '', description: '' }}
        onCancel={() => {
          setSaveModalOpen(false)
        }}
        onSubmit={handleCreateQuery}
      />
    </div>
  )
}
