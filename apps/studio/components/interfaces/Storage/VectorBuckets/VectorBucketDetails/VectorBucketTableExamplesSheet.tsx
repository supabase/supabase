import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from '@tanstack/react-router'
import { SqlEditor } from 'icons'
import { ChevronDownIcon, ListPlusIcon } from 'lucide-react'
import { useState } from 'react'
import {
  Button,
  cn,
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetSection,
  SheetTitle,
  SheetTrigger,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { CodeBlock } from 'ui-patterns/CodeBlock'

import { useS3VectorsWrapperExtension } from '../useS3VectorsWrapper'
import { useS3VectorsWrapperInstance } from '../useS3VectorsWrapperInstance'
import { ApiKeysAccessNote } from '@/components/ui/ApiKeysAccessNote'
import { DocsButton } from '@/components/ui/DocsButton'
import { apiKeysQueryOptions, getKeys } from '@/data/api-keys/api-keys-query'
import { VectorBucketIndex } from '@/data/storage/vector-buckets-indexes-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { DOCS_URL } from '@/lib/constants'
import { useGrant } from '@/lib/grants'
import { isGreaterThanOrEqual } from '@/lib/semver'

const { useSetQueryState } = createQueryHooks('/project/$ref/storage/vectors/buckets/$bucketId')

interface VectorBucketTableExamplesSheetProps {
  index: VectorBucketIndex
}

export const VectorBucketTableExamplesSheet = ({ index }: VectorBucketTableExamplesSheetProps) => {
  const metadataKeys = index.metadataConfiguration?.nonFilterableMetadataKeys ?? []
  const [open, setOpen] = useState(false)
  const [language, setLanguage] = useState<'javascript' | 'sql'>('sql')
  const [showLanguage, setShowLanguage] = useState(false)

  const setInitForeignSchema = useSetQueryState('initForeignSchema')

  const updateLanguage = (value: 'javascript' | 'sql') => {
    setLanguage(value)
    setShowLanguage(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {/* Move into overflow menu after vectors added */}
      <SheetTrigger asChild>
        <Button icon={<ListPlusIcon size={12} className="text-foreground-lighter" />}>
          Insert vectors
        </Button>
      </SheetTrigger>
      <SheetContent>
        <div className="flex flex-col h-full" tabIndex={-1}>
          <SheetHeader>
            <SheetTitle>
              Insert vectors into <code className="text-sm!">{index.indexName}</code>
            </SheetTitle>
          </SheetHeader>

          <div className="overflow-auto grow">
            <VectorBucketIndexExamples
              bucketName={index.vectorBucketName}
              indexName={index.indexName}
              dimension={index.dimension}
              metadataKeys={metadataKeys}
              language={language}
              showLanguage={showLanguage}
              onLanguageChange={updateLanguage}
              onShowLanguageChange={setShowLanguage}
              onSelectQueryFromPostgres={() => {
                setOpen(false)
                void setInitForeignSchema(true)
              }}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

const generateDimensionExample = (startValue: number, dimension: number) => {
  if (dimension >= 3) {
    // For 3+ dimensions, show only first 2 values with ellipsis
    return `${startValue.toFixed(1)}, ${(startValue + 0.1).toFixed(1)}, ...`
  } else if (dimension === 2) {
    // For 2 dimensions, show both values
    return `${startValue.toFixed(1)}, ${(startValue + 0.1).toFixed(1)}`
  } else {
    // For 1 dimension, show single value
    return startValue.toFixed(1)
  }
}

const generateDimensionComment = (dimension: number) => {
  // Only add comment for 3+ dimensions
  if (dimension >= 3) {
    return ` // Data should match ${dimension} dimensions`
  }
  return ''
}

interface VectorBucketIndexExamplesProps {
  bucketName: string
  indexName: string
  dimension: number
  metadataKeys: readonly string[]
  language: 'javascript' | 'sql'
  showLanguage: boolean
  onLanguageChange: (value: 'javascript' | 'sql') => void
  onShowLanguageChange: (show: boolean) => void
  onSelectQueryFromPostgres: () => void
}

function VectorBucketIndexExamples({
  bucketName,
  indexName,
  dimension,
  metadataKeys,
  language,
  showLanguage,
  onLanguageChange,
  onShowLanguageChange,
  onSelectQueryFromPostgres,
}: VectorBucketIndexExamplesProps) {
  const { ref: projectRef, bucketId } = useParams({
    from: '/project/$ref/storage/vectors/buckets/$bucketId',
  })

  const apiKeysGrant = useGrant('GET /v1/projects/{ref}/api-keys', { projectRef })
  const { data: apiKeysData } = useQuery(
    apiKeysQueryOptions(
      { projectRef, grant: apiKeysGrant.grant },
      {
        // A skipped query still returns cached data, so ignore it unless the grant is granted
        select: (data) => getKeys(apiKeysGrant.status === 'granted' ? data : []),
      }
    )
  )
  const { secretKey } = apiKeysData ?? {}

  const { data: wrapperInstance } = useS3VectorsWrapperInstance({ bucketId })
  const foreignTable = wrapperInstance?.tables?.find((x) => x.name === indexName)

  const { extension: wrappersExtension } = useS3VectorsWrapperExtension()
  const updatedImportForeignSchemaSyntax = !!wrappersExtension?.installed_version
    ? isGreaterThanOrEqual(wrappersExtension.installed_version, '0.5.7')
    : false

  const dimensionLabel = `Data should match ${dimension} dimension${dimension > 1 ? 's' : ''}`
  const startValue = 0.1
  const dimensionComment = generateDimensionComment(dimension)
  const dimensionExample = generateDimensionExample(startValue, dimension)
  const sqlComment = dimension >= 3 ? ` -- ${dimensionLabel}` : ''

  const sqlCode = `-- Insert multiple vectors
insert into
  "${foreignTable?.schema}"."${foreignTable?.name}" (key, data, metadata)
values
  (
    'doc-1',
    '[${dimensionExample}]'${updatedImportForeignSchemaSyntax ? '::s3vec' : '::embd'}${sqlComment},
    '{${metadataKeys.map((key) => `"${key}": "${key} value"`).join(', ')}}'::jsonb
  ),
  (
    'doc-2',
    '[${dimensionExample}]'${updatedImportForeignSchemaSyntax ? '::s3vec' : '::embd'}${sqlComment},
    '{${metadataKeys.map((key) => `"${key}": "${key} value"`).join(', ')}}'::jsonb
  );`

  const jsCode = `import { createClient } from '@supabase/supabase-js'

// Adding vector data requires a secret or service role key
// This code SHOULD NOT be run on the client side as you will be vulnerable to a data leak
const client = createClient(
  process.env.SUPABASE_URL,
  process.env.${secretKey ? 'SUPABASE_SECRET_KEY' : 'SUPABASE_SERVICE_ROLE_KEY'},
)

const index = client.storage.vectors
  .from('${bucketName}')
  .index('${indexName}')

const result = await index.putVectors({
  vectors: [
    {
      key: 'doc-1',
      data: { float32: [${dimensionExample}] }${dimensionComment},
      metadata: { ${metadataKeys.map((key) => `${key}: "${key} value"`).join(', ')} },
    },
    {
      key: 'doc-2',
      data: { float32: [${dimensionExample}] }${dimensionComment},
      metadata: { ${metadataKeys.map((key) => `${key}: "${key} value"`).join(', ')} },
    },
  ],
})`

  return (
    <SheetSection className="flex flex-col gap-6">
      <p className="text-sm text-foreground-light">
        Use the following code snippet to insert vectors into your table. The <code>data</code>{' '}
        property should contain all of your vector data.
      </p>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between">
          <Popover modal={false} open={showLanguage} onOpenChange={onShowLanguageChange}>
            <PopoverTrigger asChild>
              <div className="flex cursor-pointer">
                <span className="flex items-center text-foreground-lighter px-3 rounded-lg rounded-r-none text-xs border border-button border-r-0">
                  Language
                </span>
                <Button
                  iconRight={<ChevronDownIcon size={14} strokeWidth={2} />}
                  className="rounded-l-none"
                >
                  {language === 'javascript' ? 'JavaScript' : 'SQL'}
                </Button>
              </div>
            </PopoverTrigger>
            <PopoverContent className="p-0 w-32" side="bottom" align="end">
              <Command>
                <CommandList>
                  <CommandGroup>
                    <CommandItem
                      className="cursor-pointer"
                      onSelect={() => onLanguageChange('sql')}
                      onClick={() => onLanguageChange('sql')}
                    >
                      <p>SQL</p>
                    </CommandItem>
                    <CommandItem
                      className="cursor-pointer"
                      onSelect={() => onLanguageChange('javascript')}
                      onClick={() => onLanguageChange('javascript')}
                    >
                      <p>JavaScript</p>
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          <DocsButton
            href={`${DOCS_URL}/guides/storage/vector/storing-vectors?queryGroups=language&language=${language}#basic-vector-insertion`}
          />
        </div>
        {language === 'javascript' && (
          <ApiKeysAccessNote
            grant={apiKeysGrant}
            fallback="The example uses SUPABASE_SERVICE_ROLE_KEY. Use your own secret key instead."
          />
        )}
        {language === 'javascript' ? (
          <CodeBlock
            hideLineNumbers
            wrapperClassName={cn('[&_pre]:px-4 [&_pre]:py-3')}
            className="[&_code]:text-foreground"
            language="js"
            value={jsCode}
          />
        ) : !foreignTable ? (
          <Admonition
            type="default"
            title="Insert data via SQL with a Foreign Data Wrapper"
            description="Data from vector tables can be queried and inserted from Postgres with the S3 Vectors Wrapper as foreign tables."
            actions={<Button onClick={onSelectQueryFromPostgres}>Query from Postgres</Button>}
          />
        ) : (
          <>
            <CodeBlock
              hideLineNumbers
              wrapperClassName={cn('[&_pre]:px-4 [&_pre]:py-3')}
              className="[&_code]:text-foreground"
              language="sql"
              value={sqlCode}
            />
            <div className="flex justify-end">
              <Button asChild icon={<SqlEditor size={12} className="text-foreground-lighter" />}>
                <Link
                  target="_blank"
                  rel="noreferrer"
                  to="/project/$ref/sql/$id"
                  params={{ ref: projectRef, id: 'new' }}
                  search={{ content: sqlCode }}
                >
                  Query in SQL Editor
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </SheetSection>
  )
}
