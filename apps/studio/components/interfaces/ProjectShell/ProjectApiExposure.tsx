import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { CheckIcon, MinusIcon } from 'lucide-react'
import {
  Badge,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { API_ROLES, formatTableGrant, parseExposedSchemas } from './ProjectApiPage.utils'
import { AlertError } from '@/components/ui/AlertError'
import { useProjectPostgrestConfigQuery } from '@/data/config/project-postgrest-config-query'
import { useApiFunctionPrivilegesQuery } from '@/data/privileges/api-function-privileges-query'
import { useTablePrivilegesQuery } from '@/data/privileges/table-privileges-query'
import { useUnsafeApiEntitiesQuery } from '@/data/privileges/unsafe-api-entities-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useGrant } from '@/lib/grants'

/**
 * What the Data API serves, table by table and function by function, with what each API role
 * may do. Grants decide whether a request reaches a table at all; RLS then decides which rows.
 */
export const ApiExposureSection = () => {
  const { ref: projectRef } = useParams()
  const {
    data: config,
    error,
    isPending,
    isError,
  } = useProjectPostgrestConfigQuery({
    projectRef,
  })
  const schemas = parseExposedSchemas(config?.db_schema)

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>What's exposed</PageSectionTitle>
          <PageSectionDescription>
            {schemas.length > 0
              ? `Tables and functions in ${schemas.join(', ')}, and what each API role can do`
              : 'Tables and functions the API serves, and what each API role can do'}
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        {isPending && <GenericSkeletonLoader />}
        {isError && <AlertError error={error} subject="Failed to retrieve API settings" />}
        {!isPending && !isError && schemas.length === 0 && (
          <Card>
            <CardContent>
              <p className="text-sm text-foreground-light">
                The Data API is off, so nothing is exposed.
              </p>
            </CardContent>
          </Card>
        )}
        {schemas.length > 0 && (
          <Tabs defaultValue="tables">
            <TabsList className="mb-4 gap-x-4">
              <TabsTrigger value="tables">Tables</TabsTrigger>
              <TabsTrigger value="functions">Functions</TabsTrigger>
            </TabsList>
            <TabsContent value="tables">
              <ExposedTables schemas={schemas} />
            </TabsContent>
            <TabsContent value="functions">
              <ExposedFunctions schemas={schemas} />
            </TabsContent>
          </Tabs>
        )}
      </PageSectionContent>
    </PageSection>
  )
}

const RoleHeads = () => (
  <>
    {API_ROLES.map((role) => (
      <TableHead key={role} className="w-36 font-mono">
        {role}
      </TableHead>
    ))}
  </>
)

const ExposedTables = ({ schemas }: { schemas: string[] }) => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const connectionString = project?.connectionString
  const {
    data: tables = [],
    error,
    isPending,
    isError,
  } = useTablePrivilegesQuery({
    projectRef: project?.ref,
    connectionString,
    includedSchemas: schemas,
  })
  const { data: unsafeEntities = [] } = useUnsafeApiEntitiesQuery({
    projectRef: project?.ref,
    connectionString,
    schemas,
  })
  const showSchema = new Set(tables.map((table) => table.schema)).size > 1

  if (isPending) return <GenericSkeletonLoader />
  if (isError) return <AlertError error={error} subject="Failed to retrieve table permissions" />
  if (tables.length === 0) return <EmptyCard>No tables yet</EmptyCard>

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Table</TableHead>
            <RoleHeads />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tables.map((table) => {
            const unsafe = unsafeEntities.find(
              (entity) => entity.schema === table.schema && entity.name === table.name
            )
            const label = showSchema ? `${table.schema}.${table.name}` : table.name
            return (
              <TableRow key={table.relation_id}>
                <TableCell>
                  <span className="flex items-center gap-2">
                    {ref ? (
                      <Link
                        to="/project/$ref/data/$schema/$name"
                        params={{ ref, schema: table.schema, name: table.name }}
                        className="truncate text-foreground hover:underline"
                      >
                        {label}
                      </Link>
                    ) : (
                      <span className="truncate">{label}</span>
                    )}
                    {unsafe && (
                      <Badge variant="warning">
                        {unsafe.type === 'table' ? 'No RLS' : 'Bypasses RLS'}
                      </Badge>
                    )}
                  </span>
                </TableCell>
                {API_ROLES.map((role) => (
                  <TableCell key={role} className="text-foreground-light">
                    {formatTableGrant(table.privileges, role)}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}

const ExposedFunctions = ({ schemas }: { schemas: string[] }) => {
  const { data: project } = useSelectedProjectQuery()
  const { grant } = useGrant(
    'POST /platform/pg-meta/{ref}/query',
    { projectRef: project?.ref },
    { variant: 'read' }
  )
  const {
    data: functions = [],
    error,
    isPending,
    isError,
  } = useApiFunctionPrivilegesQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    schemas,
    grant,
  })
  const showSchema = new Set(functions.map((fn) => fn.schema)).size > 1

  if (isPending) return <GenericSkeletonLoader />
  if (isError) return <AlertError error={error} subject="Failed to retrieve function permissions" />
  if (functions.length === 0) return <EmptyCard>No functions yet</EmptyCard>

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Function</TableHead>
            <RoleHeads />
          </TableRow>
        </TableHeader>
        <TableBody>
          {functions.map((fn) => (
            <TableRow key={`${fn.schema}.${fn.name}`}>
              <TableCell className="font-mono text-foreground">
                {showSchema ? `${fn.schema}.${fn.name}` : fn.name}
              </TableCell>
              {API_ROLES.map((role) => (
                <TableCell key={role}>
                  {fn[role] ? (
                    <CheckIcon size={14} className="text-foreground" aria-label="Can execute" />
                  ) : (
                    <MinusIcon
                      size={14}
                      className="text-foreground-muted"
                      aria-label="Cannot execute"
                    />
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

const EmptyCard = ({ children }: { children: string }) => (
  <Card>
    <CardContent>
      <p className="text-sm text-foreground-light">{children}</p>
    </CardContent>
  </Card>
)
