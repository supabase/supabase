import '@xyflow/react/dist/style.css'

import type { PGSchema } from '@supabase/pg-meta'
import { Link } from '@tanstack/react-router'
import {
  Background,
  BackgroundVariant,
  ColorMode,
  Edge,
  MiniMap,
  Node,
  OnSelectionChangeParams,
  Panel,
  ReactFlow,
  useReactFlow,
} from '@xyflow/react'
import { LOCAL_STORAGE_KEYS, useParams } from 'common'
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  Loader2Icon,
  PanelRightIcon,
  PlusIcon,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  copyToClipboard,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  SplitButtonGroup,
} from 'ui'

import { SidePanelEditor } from '../../TableGridEditor/SidePanelEditor/SidePanelEditor'
import { useTableActions } from '../../TableGridEditor/useTableActions'
import { DefaultEdge } from './DefaultEdge'
import { FindTableSelector } from './FindTableSelector'
import { SchemaGraphContextProvider, SchemaGraphContextType } from './SchemaGraphContext'
import { SchemaGraphLegend } from './SchemaGraphLegend'
import { EdgeData, TableNodeData } from './Schemas.constants'
import {
  getEnumsAsMarkdown,
  getGraphDataFromTables,
  getLayoutedElementsViaDagre,
  getPoliciesAsMarkdown,
  getSchemaAsMarkdown,
} from './Schemas.utils'
import { TableNode } from './SchemaTableNode'
import { useExportSchemaToImage } from './useExportSchemaToImage'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { SchemaSelector } from '@/components/ui/SchemaSelector'
import { Shortcut } from '@/components/ui/Shortcut'
import { WorkingIllustration } from '@/components/ui/WorkingIllustration'
import { useDatabasePoliciesQuery } from '@/data/database-policies/database-policies-query'
import { useSchemasQuery } from '@/data/database/schemas-query'
import { useEnumeratedTypesQuery } from '@/data/enumerated-types/enumerated-types-query'
import { useInfiniteTablesQuery } from '@/data/tables/tables-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useLatest } from '@/hooks/misc/useLatest'
import { useLocalStorage } from '@/hooks/misc/useLocalStorage'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import {
  getDatabaseSchemaType,
  useIsProtectedSchema,
  useProtectedSchemas,
} from '@/hooks/useProtectedSchemas'
import { IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'
import { tablesToSQL } from '@/lib/helpers'
import type { SafePostgresTable } from '@/lib/postgres-types'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'
import { useTableEditorStateSnapshot } from '@/state/table-editor'

// [Joshen] Persisting logic: Only save positions to local storage WHEN a node is moved OR when explicitly clicked to reset layout

type SchemaGraphTable = { id: number; schema: string; name: string }

// Small enough to fit a large schema in a card, with room so tables don't touch the edges
const EMBEDDED_MIN_ZOOM = 0.1
const EMBEDDED_FIT_OPTIONS = { padding: 0.12 }

export const SchemaGraph = ({
  schema: fixedSchema,
  details,
  embedded = false,
}: {
  /**
   * A view-only preview inside another page, like the project home: no toolbar, minimap or legend, and
   * the whole schema scaled to fit and centred, refitting as its box resizes. Panning, zooming
   * and dragging are off so it stays fitted and page scrolling passes over it.
   */
  embedded?: boolean
  /**
   * Shows this schema, for hosts that choose the schema themselves, like an Explorer tab per
   * schema. Without it, the graph keeps its own schema selector.
   */
  schema?: string
  /**
   * A sidebar beside the graph, for hosts that can describe what's in it, like Explorer. It
   * renders the selected table, or the schema as a whole when no table is selected, and
   * selecting a table opens it.
   */
  details?: {
    isOpen: boolean
    onOpenChange: (isOpen: boolean) => void
    render: (selectedTable: SchemaGraphTable | undefined) => ReactNode
  }
} = {}) => {
  const { ref } = useParams()
  const { resolvedTheme } = useTheme()
  const { data: project } = useSelectedProjectQuery()
  // A project that's still starting refuses connections, so nothing is asked of it until it's up
  const isProjectReady = !IS_PLATFORM || project?.status === PROJECT_STATUS.ACTIVE_HEALTHY
  const schemaState = useQuerySchemaState()
  const selectedSchema = fixedSchema ?? schemaState.selectedSchema
  const setSelectedSchema = schemaState.setSelectedSchema
  const canSelectSchema = fixedSchema === undefined
  const [selectedTable, setSelectedTable] = useState<SafePostgresTable | null>(null)
  const snap = useTableEditorStateSnapshot()
  const { editTable } = useTableActions()
  const { isDownloading, exportSchemaToImage } = useExportSchemaToImage()
  const track = useTrack()
  const { data: protectedSchemas } = useProtectedSchemas()

  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (copied) {
      setTimeout(() => setCopied(false), 2000)
    }
  }, [copied])

  const miniMapNodeColor = '#111318'
  const miniMapMaskColor = resolvedTheme?.includes('dark')
    ? 'rgb(17, 19, 24, .8)'
    : 'rgb(237, 237, 237, .8)'

  const reactFlowInstance = useReactFlow()
  const nodeTypes = useMemo(
    () => ({
      table: TableNode,
    }),
    []
  )
  const edgeTypes = useMemo(
    () => ({
      default: DefaultEdge,
    }),
    []
  )

  const {
    data: schemas,
    error: errorSchemas,
    isSuccess: isSuccessSchemas,
    isPending: isLoadingSchemas,
    isError: isErrorSchemas,
  } = useSchemasQuery(
    {
      projectRef: project?.ref,
      connectionString: project?.connectionString,
    },
    { enabled: isProjectReady }
  )

  const {
    data: tablesData,
    error: errorTables,
    isSuccess: isSuccessTables,
    isPending: isLoadingTables,
    isError: isErrorTables,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteTablesQuery(
    {
      projectRef: project?.ref,
      connectionString: project?.connectionString,
      schema: selectedSchema,
      includeColumns: true,
      pageSize: 100,
    },
    { enabled: isProjectReady }
  )
  const tables = useMemo(() => tablesData?.pages.flat() ?? [], [tablesData])
  const hasNoTables = isSuccessTables && isSuccessSchemas && tables.length === 0 && !hasNextPage

  const { data: enumeratedTypes = [], isPending: isLoadingEnumeratedTypes } =
    useEnumeratedTypesQuery({
      projectRef: project?.ref,
      connectionString: project?.connectionString,
    })

  const { data: policies = [], isPending: isLoadingPolicies } = useDatabasePoliciesQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    schemas: [selectedSchema],
  })

  const isMarkdownDataLoading = isLoadingEnumeratedTypes || isLoadingPolicies

  const schema = (schemas ?? []).find((s) => s.name === selectedSchema)
  const [, setStoredPositions] = useLocalStorage(
    LOCAL_STORAGE_KEYS.SCHEMA_VISUALIZER_POSITIONS(ref as string, schema?.id ?? 0),
    {}
  )

  const { can: canUpdateTables } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_WRITE
  )

  const { isSchemaLocked } = useIsProtectedSchema({ schema: selectedSchema })
  const placeholder = getPlaceholder({
    isProjectReady,
    isLoadingTables,
    embedded,
    hasNoTables,
  })
  const emptySchemaCaption = getEmptySchemaCaption({
    schema: selectedSchema,
    isSchemaLocked,
    canUpdateTables,
  })

  const canAddTables = canUpdateTables && !isSchemaLocked

  const resetLayout = async () => {
    const nodes = reactFlowInstance.getNodes()
    const edges = reactFlowInstance.getEdges()

    getLayoutedElementsViaDagre(
      nodes.filter((item) => item.type === 'table') as Node<TableNodeData>[],
      edges
    )
    reactFlowInstance.setNodes(nodes)
    reactFlowInstance.setEdges(edges)
    track('database_schema_visualizer_auto_layout_applied')
    await new Promise<void>((resolve) =>
      setTimeout(async () => {
        await reactFlowInstance.fitView({})
        resolve()
      })
    )
    saveNodePositions()
  }

  const saveNodePositions = useCallback(() => {
    if (schema === undefined) return console.error('Schema is required')

    const nodes = reactFlowInstance.getNodes()
    if (nodes.length > 0) {
      const nodesPositionData = nodes.reduce((a, b) => {
        return { ...a, [b.id]: b.position }
      }, {})
      setStoredPositions(nodesPositionData)
    }
  }, [schema, reactFlowInstance, setStoredPositions])

  const [selectedEdge, setSelectedEdge] = useState<Edge | undefined>(undefined)
  const [detailsTable, setDetailsTable] = useState<SchemaGraphTable>()
  // Read through a ref: the host's callbacks needn't be stable, and React Flow reports the
  // selection again whenever this handler changes identity.
  const detailsRef = useLatest(details)
  const handleSelectionChange = useCallback(
    (params: OnSelectionChangeParams<Node<TableNodeData>, Edge<EdgeData>>) => {
      // A table from another schema is drawn from a foreign key and has no table id to show.
      const [node] = params.nodes
      const table =
        params.nodes.length === 1 && node && !node.data.isForeign
          ? { id: node.data.id, schema: node.data.schema, name: node.data.name }
          : undefined
      setDetailsTable((current) => (current?.id === table?.id ? current : table))
      if (table && detailsRef.current && !detailsRef.current.isOpen) {
        detailsRef.current.onOpenChange(true)
      }

      if (params.edges.length === 1) {
        setSelectedEdge(params.edges[0])
      } else {
        setSelectedEdge(undefined)
      }

      const selectedNodeIds = new Set(params.nodes.map((n) => n.id))
      const currentEdges = reactFlowInstance.getEdges()
      let hasChanges = false
      const nextEdges = currentEdges.map((edge) => {
        const shouldAnimate =
          selectedNodeIds.size > 0 &&
          (selectedNodeIds.has(edge.source) || selectedNodeIds.has(edge.target))
        if (edge.animated === shouldAnimate) return edge
        hasChanges = true
        return { ...edge, animated: shouldAnimate }
      })
      if (hasChanges) reactFlowInstance.setEdges(nextEdges)
    },
    [reactFlowInstance, setSelectedEdge, detailsRef]
  )

  const downloadImage = async (format: 'png' | 'svg') => {
    const reactflowViewport = document.querySelector('.react-flow__viewport') as HTMLElement
    if (!reactflowViewport) return
    if (!ref) return
    const { x, y, zoom } = reactFlowInstance.getViewport()
    track('database_schema_visualizer_image_download_clicked', { format })
    exportSchemaToImage({ element: reactflowViewport, format, x, y, zoom, projectRef: ref })
  }

  const copyAsSQL = () => {
    if (!tables) return
    copyToClipboard(tablesToSQL(tables))
    track('database_schema_visualizer_copied', { content: 'schema_sql' })
    setCopied(true)
    toast.success('Successfully copied as SQL')
  }

  const copyAsMarkdown = () => {
    if (isMarkdownDataLoading) return

    const tableNodes = reactFlowInstance
      .getNodes()
      .filter((node) => node.type === 'table')
      .map((node) => node.data as TableNodeData)

    let markdown = getSchemaAsMarkdown(selectedSchema, tableNodes)

    const enumsMarkdown = getEnumsAsMarkdown(
      selectedSchema,
      enumeratedTypes.map((e) => ({ name: e.name, schema: e.schema, enums: e.enums }))
    )
    if (enumsMarkdown) markdown += enumsMarkdown

    const policiesMarkdown = getPoliciesAsMarkdown(
      selectedSchema,
      policies.map((p) => ({
        name: p.name,
        schema: p.schema,
        table: p.table,
        command: p.command,
        roles: p.roles,
        action: p.action,
        definition: p.definition ? String(p.definition) : null,
        check: p.check ? String(p.check) : null,
      }))
    )
    if (policiesMarkdown) markdown += policiesMarkdown

    copyToClipboard(markdown)
    track('database_schema_visualizer_copied', { content: 'schema_markdown' })
    setCopied(true)
    toast.success('Successfully copied as Markdown')
  }

  const [schemaSelectorOpen, setSchemaSelectorOpen] = useState(false)
  const [findTableOpen, setFindTableOpen] = useState(false)
  const [autoLayoutDialogOpen, setAutoLayoutDialogOpen] = useState(false)

  const handleSelectSchema = (name: string) => {
    setFindTableOpen(false)
    setSelectedSchema(name)
    track('database_schema_selector_updated', {
      schemaType: getDatabaseSchemaType(name, protectedSchemas),
    })
  }

  const shortcutsEnabled = isSuccessSchemas && !hasNoTables

  useShortcut(SHORTCUT_IDS.SCHEMA_VISUALIZER_COPY_SQL, copyAsSQL, { enabled: shortcutsEnabled })
  useShortcut(SHORTCUT_IDS.SCHEMA_VISUALIZER_COPY_MARKDOWN, copyAsMarkdown, {
    enabled: shortcutsEnabled && !isMarkdownDataLoading,
  })
  useShortcut(SHORTCUT_IDS.SCHEMA_VISUALIZER_DOWNLOAD_PNG, () => downloadImage('png'), {
    enabled: shortcutsEnabled,
  })
  useShortcut(SHORTCUT_IDS.SCHEMA_VISUALIZER_DOWNLOAD_SVG, () => downloadImage('svg'), {
    enabled: shortcutsEnabled,
  })

  const isFirstLoad = useRef(true)
  const fitViewOnNextLayout = useRef(false)
  // Schema of the nodes currently on the canvas. Switching to a schema whose tables are cached
  // keeps the graph mounted, so the view must be fitted again or the new nodes can sit off-screen.
  const layoutSchemaRef = useRef<string | null>(null)
  const pendingFocusTableIdRef = useRef<string | null>(null)
  useEffect(() => {
    if (isSuccessTables && isSuccessSchemas && tables.length > 0) {
      const schema = schemas.find((s) => s.name === selectedSchema) as PGSchema
      getGraphDataFromTables(ref as string, schema, tables).then(({ nodes, edges }) => {
        reactFlowInstance.setNodes(nodes)
        reactFlowInstance.setEdges(edges)
        // Prevent resetting a view after first load to avoid layout changes after editing a column
        const isNewSchema = layoutSchemaRef.current !== selectedSchema
        layoutSchemaRef.current = selectedSchema
        if (isFirstLoad.current || fitViewOnNextLayout.current || isNewSchema) {
          isFirstLoad.current = false
          fitViewOnNextLayout.current = false
          // it needs to happen during next event tick
          setTimeout(() => reactFlowInstance.fitView(embedded ? EMBEDDED_FIT_OPTIONS : {}))
        }
        const pendingId = pendingFocusTableIdRef.current
        if (pendingId !== null && nodes.some((n) => n.id === pendingId)) {
          pendingFocusTableIdRef.current = null
          setTimeout(() =>
            reactFlowInstance.fitView({
              nodes: [{ id: pendingId }],
              duration: 300,
              maxZoom: 1.5,
            })
          )
        }
      })
    }
  }, [
    isSuccessTables,
    isSuccessSchemas,
    tables,
    reactFlowInstance,
    ref,
    schemas,
    selectedSchema,
    embedded,
  ])

  const handleFindTableSelect = async (table: SafePostgresTable) => {
    track('database_schema_visualizer_find_table_clicked')
    const targetId = String(table.id)
    if (reactFlowInstance.getNode(targetId)) {
      reactFlowInstance.fitView({
        nodes: [{ id: targetId }],
        duration: 300,
        maxZoom: 1.5,
      })
      return
    }
    // Selected table isn't loaded yet — queue the fitView and pull pages until
    // it shows up. The build-effect above will consume the pending id once the
    // node is mounted.
    pendingFocusTableIdRef.current = targetId
    let result = await fetchNextPage()
    while (
      result.hasNextPage &&
      !result.data?.pages.some((page) => page.some((t) => t.id === table.id))
    ) {
      result = await fetchNextPage()
    }
  }

  const schemaGraphContext = useMemo<SchemaGraphContextType>(
    () => ({
      selectedEdge,
      isDownloading,
      onEditColumn: (tableId, columnId) => {
        const table = tables.find((table) => table.id === tableId)
        if (!table || table.columns == null) return

        const column = table.columns.find((column) => column.id === columnId)
        if (!column) return

        setSelectedTable(table)
        snap.onEditColumn(column)
      },
      onEditTable: (tableId) => {
        void editTable(tableId)
      },
    }),
    [tables, snap, editTable, isDownloading, selectedEdge]
  )

  const graphRef = useRef<HTMLDivElement>(null)
  const refitOnResize = useEffectEvent(() => {
    if (reactFlowInstance.getNodes().length > 0) reactFlowInstance.fitView(EMBEDDED_FIT_OPTIONS)
  })
  useEffect(() => {
    const element = graphRef.current
    if (!embedded || !element) return
    const observer = new ResizeObserver(() => refitOnResize())
    observer.observe(element)
    return () => observer.disconnect()
  }, [embedded])

  const graph = (
    <div ref={graphRef} className="w-full h-full">
      <ReactFlow<Node<TableNodeData>, Edge<EdgeData>>
        // FIXME: https://github.com/xyflow/xyflow/issues/4876
        colorMode={'' as unknown as ColorMode}
        defaultNodes={[]}
        defaultEdges={[]}
        defaultEdgeOptions={{
          type: 'default',
          animated: false,
          deletable: false,
        }}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={embedded ? EMBEDDED_FIT_OPTIONS : undefined}
        minZoom={embedded ? EMBEDDED_MIN_ZOOM : 0.8}
        maxZoom={1.8}
        nodesDraggable={!embedded}
        panOnDrag={!embedded}
        zoomOnScroll={!embedded}
        zoomOnPinch={!embedded}
        zoomOnDoubleClick={!embedded}
        preventScrolling={!embedded}
        onlyRenderVisibleElements
        proOptions={{ hideAttribution: true }}
        onNodeDragStop={saveNodePositions}
        onSelectionChange={handleSelectionChange}
      >
        <Background
          gap={16}
          // Only the dots: the background's full-size rect would otherwise outline the canvas.
          className="[&>pattern]:stroke-foreground-muted opacity-25"
          variant={BackgroundVariant.Dots}
          color={'inherit'}
        />
        {/* Explorer's visualizer, the one with a details sidebar, goes without the minimap. */}
        {!details && !embedded && (
          <MiniMap
            pannable
            zoomable
            nodeColor={miniMapNodeColor}
            maskColor={miniMapMaskColor}
            className="border rounded-md shadow-xs mb-11!"
          />
        )}
        {!embedded && <SchemaGraphLegend />}
        {hasNextPage && (
          <Panel position="bottom-center" className="mb-11!">
            <Button
              size="tiny"
              loading={isFetchingNextPage}
              onClick={() => {
                fitViewOnNextLayout.current = true
                fetchNextPage()
              }}
            >
              Load more tables
            </Button>
          </Panel>
        )}
      </ReactFlow>
    </div>
  )

  return (
    <>
      {!embedded && (
        <div className="flex items-center justify-between p-4 border-b border-muted h-(--header-height)">
          {isLoadingSchemas && (
            <div className="h-[34px] w-[260px] bg-foreground-lighter rounded-sm shimmering-loader" />
          )}

          {isErrorSchemas && (
            <AlertError error={errorSchemas} subject="Failed to retrieve schemas" />
          )}

          {isSuccessSchemas && (
            <>
              <div className="flex items-center gap-x-2">
                {canSelectSchema && (
                  <Shortcut
                    id={SHORTCUT_IDS.SCHEMA_VISUALIZER_FOCUS_SCHEMA}
                    onTrigger={() => setSchemaSelectorOpen(true)}
                    options={{ enabled: isSuccessSchemas }}
                    side="bottom"
                    tooltipOpen={schemaSelectorOpen ? false : undefined}
                  >
                    <SchemaSelector
                      data-attr="schema-selector"
                      className="w-[180px]"
                      size="tiny"
                      showError={false}
                      selectedSchemaName={selectedSchema}
                      onSelectSchema={handleSelectSchema}
                      open={schemaSelectorOpen}
                      onOpenChange={setSchemaSelectorOpen}
                    />
                  </Shortcut>
                )}
                {!hasNoTables && (
                  <Shortcut
                    id={SHORTCUT_IDS.SCHEMA_VISUALIZER_FIND_TABLE}
                    onTrigger={() => setFindTableOpen(true)}
                    options={{ enabled: shortcutsEnabled }}
                    side="bottom"
                    tooltipOpen={findTableOpen ? false : undefined}
                  >
                    <FindTableSelector
                      projectRef={project?.ref}
                      connectionString={project?.connectionString}
                      schema={selectedSchema}
                      open={findTableOpen}
                      onOpenChange={setFindTableOpen}
                      onSelect={handleFindTableSelect}
                    />
                  </Shortcut>
                )}
              </div>
              {!hasNoTables && (
                <div className="flex items-center gap-x-2">
                  {details && (
                    <ButtonTooltip
                      className="w-7 px-0"
                      icon={<PanelRightIcon />}
                      aria-label={details.isOpen ? 'Hide details' : 'Show details'}
                      aria-pressed={details.isOpen}
                      onClick={() => details.onOpenChange(!details.isOpen)}
                      tooltip={{
                        content: {
                          side: 'bottom',
                          text: details.isOpen ? 'Hide details' : 'Show details',
                        },
                      }}
                    />
                  )}
                  <SplitButtonGroup className="items-center gap-0">
                    <ButtonTooltip
                      data-attr="schema-visualizer-copy-sql"
                      icon={copied ? <CheckIcon data-testid="copy-sql-ready" /> : <CopyIcon />}
                      onClick={copyAsSQL}
                      tooltip={{
                        content: {
                          side: 'bottom',
                          text: (
                            <div className="max-w-[180px] space-y-2 text-foreground-light">
                              <p className="text-foreground">Note</p>
                              <p>
                                This schema is for context or debugging only. Table order and
                                constraints may be invalid. Not meant to be run as-is.
                              </p>
                            </div>
                          ),
                        },
                      }}
                    >
                      Copy as SQL
                    </ButtonTooltip>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="tiny"
                          aria-label="Export options"
                          className="shrink-0 px-1 py-1.25"
                          icon={<ChevronDownIcon size={12} />}
                        />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem
                          data-attr="schema-visualizer-copy-markdown"
                          className="flex items-center space-x-2 whitespace-nowrap"
                          disabled={isMarkdownDataLoading}
                          onClick={(e) => {
                            e.stopPropagation()
                            copyAsMarkdown()
                          }}
                        >
                          {isMarkdownDataLoading ? (
                            <Loader2Icon size={12} className="animate-spin" />
                          ) : (
                            <CopyIcon size={12} />
                          )}
                          <span>Copy as Markdown</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          data-attr="schema-visualizer-download-image"
                          className="flex items-center space-x-2 whitespace-nowrap"
                          onClick={(e) => {
                            e.stopPropagation()
                            downloadImage('png')
                          }}
                        >
                          <DownloadIcon size={12} />
                          <span>Download as PNG</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          data-attr="schema-visualizer-download-image"
                          className="flex items-center space-x-2 whitespace-nowrap"
                          onClick={(e) => {
                            e.stopPropagation()
                            downloadImage('svg')
                          }}
                        >
                          <DownloadIcon size={12} />
                          <span>Download as SVG</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SplitButtonGroup>
                  <AlertDialog open={autoLayoutDialogOpen} onOpenChange={setAutoLayoutDialogOpen}>
                    <Shortcut
                      id={SHORTCUT_IDS.SCHEMA_VISUALIZER_AUTO_LAYOUT}
                      onTrigger={() => setAutoLayoutDialogOpen(true)}
                      options={{ enabled: shortcutsEnabled }}
                      side="bottom"
                      tooltipOpen={autoLayoutDialogOpen ? false : undefined}
                    >
                      <AlertDialogTrigger asChild>
                        <Button>Auto layout</Button>
                      </AlertDialogTrigger>
                    </Shortcut>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirm to rearrange all nodes</AlertDialogTitle>
                        <AlertDialogDescription>
                          Auto layout will rearrange all nodes in the graph. This cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          data-attr="schema-visualizer-auto-layout"
                          onClick={resetLayout}
                        >
                          Apply
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </>
          )}
        </div>
      )}
      {/* One placeholder across setting up, loading and empty, so its animation carries on */}
      {placeholder && (
        <SchemaGraphEmptyState
          label={placeholder.label}
          caption={placeholder.isWorking ? undefined : emptySchemaCaption}
          isWorking={placeholder.isWorking}
        >
          {!placeholder.isWorking && !embedded && canAddTables && (
            <Button asChild icon={<PlusIcon />} data-attr="schema-visualizer-new-table">
              <Link
                to="/project/$ref/editor"
                params={{ ref: ref ?? '_' }}
                search={{ create: 'table' }}
              >
                New table
              </Link>
            </Button>
          )}
        </SchemaGraphEmptyState>
      )}
      {isProjectReady && isLoadingTables && !embedded && (
        <div className="w-full h-full flex items-center justify-center gap-x-2">
          <Loader2Icon className="animate-spin text-foreground-light" size={16} />
          <p className="text-sm text-foreground-light">Loading tables</p>
        </div>
      )}
      {isErrorTables && (
        <div className="w-full h-full flex items-center justify-center px-20">
          <AlertError subject="Failed to retrieve tables" error={errorTables} />
        </div>
      )}
      {isSuccessTables && !hasNoTables && (
        <SchemaGraphContextProvider value={schemaGraphContext}>
          {details ? (
            <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
              <ResizablePanel id="schema-graph">{graph}</ResizablePanel>
              {details.isOpen && (
                <>
                  <ResizableHandle withHandle />
                  {/* Same bounds as the Explorer sidebar on the other side. */}
                  <ResizablePanel
                    id="schema-graph-details"
                    minSize={256}
                    maxSize={512}
                    defaultSize={288}
                  >
                    <aside aria-label="Details" className="h-full overflow-y-auto">
                      {details.render(detailsTable)}
                    </aside>
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          ) : (
            graph
          )}
        </SchemaGraphContextProvider>
      )}
      <SidePanelEditor selectedTable={selectedTable ?? undefined} includeColumns />
    </>
  )
}

function getEmptySchemaCaption({
  schema,
  isSchemaLocked,
  canUpdateTables,
}: {
  schema: string
  isSchemaLocked: boolean
  canUpdateTables: boolean
}) {
  if (isSchemaLocked) {
    return `The “${schema}” schema is managed by Supabase and is read-only through the dashboard.`
  }
  if (!canUpdateTables) return 'You need additional permissions to create tables'
  return 'No tables have been added'
}

/**
 * An empty grid in the middle of the canvas. A caption, when given, sits quietly along the
 * bottom with any action; otherwise the label is only for screen readers.
 */
const SchemaGraphEmptyState = ({
  label,
  caption,
  isWorking = false,
  children,
}: {
  label: string
  caption?: string
  /** While the project sets up or tables load, the grid ripples instead of floating still */
  isWorking?: boolean
  children?: ReactNode
}) => (
  <div role="status" aria-label={label} className="relative h-full w-full">
    <div className="absolute inset-0 flex items-center justify-center p-10">
      <WorkingIllustration shape="Canvas" isWorking={isWorking} className="h-32 w-48 max-h-full" />
    </div>
    {(caption || children) && (
      <div className="absolute inset-x-0 bottom-5 flex flex-col items-center gap-3 px-6 text-center">
        {caption && <p className="text-sm text-foreground-lighter">{caption}</p>}
        {children}
      </div>
    )}
  </div>
)

type Placeholder = { label: string; isWorking: boolean }

/**
 * What the canvas shows in place of a graph. The embedded view stays on the illustration from
 * setting up through loading to empty; the full view shows a spinner while tables load.
 */
function getPlaceholder({
  isProjectReady,
  isLoadingTables,
  embedded,
  hasNoTables,
}: {
  isProjectReady: boolean
  isLoadingTables: boolean
  embedded: boolean
  hasNoTables: boolean
}): Placeholder | undefined {
  if (!isProjectReady) return { label: 'Setting up your database', isWorking: true }
  if (isLoadingTables && embedded) return { label: 'Loading tables', isWorking: true }
  if (hasNoTables) return { label: 'No tables have been added', isWorking: false }
  return undefined
}
