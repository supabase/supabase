import { NamedCodeBlock } from '~/features/directives/CodeTabs.components'
import { CodeBlock } from '~/features/ui/CodeBlock/CodeBlock'
import { PageCrumbs } from '~/layouts/PageCrumbs'
import Link from 'next/link'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Heading,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import {
  FieldList,
  TypeText,
  type HiddenLabels,
  type SummaryOf,
  type TypeLinks,
} from './ReferenceBeta.fieldList'
import { HoverDetails } from './ReferenceBeta.hoverDetails'
import { ReferenceBetaMarkdown } from './ReferenceBeta.markdown'
import { ReferenceBetaPageNav } from './ReferenceBeta.pageNav'
import { ReferenceBetaPageTemplate } from './ReferenceBeta.pageTemplate'
import type { Method } from './ReferenceBeta.schema'
import type { TypeInfo } from './ReferenceBeta.typeCard'
import {
  buildNavigationMenu,
  definitionLabels,
  getDefinitions,
  getNeighborLinks,
  referenceBetaHref,
  splitDeprecationNotice,
  type Definition,
} from './ReferenceBeta.utils'

/**
 * How parameters are grouped depends on the kind of definition. Everything in
 * a library gets a single list; commands and endpoints split by where the value
 * is passed.
 */
const PARAMETER_GROUPS: Record<Definition['meta']['kind'], [location: string, label: string][]> = {
  method: [],
  function: [],
  class: [],
  interface: [],
  enum: [],
  extension: [],
  type: [],
  constant: [],
  command: [
    ['positional', 'Arguments'],
    ['flag', 'Flags'],
  ],
  endpoint: [
    ['path', 'Path parameters'],
    ['query', 'Query parameters'],
    ['header', 'Headers'],
    ['body', 'Body'],
  ],
}

function groupParameters({ kind, parameters }: Body) {
  if (PARAMETER_GROUPS[kind].length === 0) {
    const label = kind === 'class' ? 'Constructor parameters' : 'Parameters'
    return [{ label, parameters }].filter((group) => group.parameters.length > 0)
  }

  const known = PARAMETER_GROUPS[kind].map(([location]) => location)
  return [
    ...PARAMETER_GROUPS[kind].map(([location, label]) => ({
      label,
      parameters: parameters.filter((p) => p.location === location),
    })),
    {
      label: 'Other parameters',
      parameters: parameters.filter((p) => !p.location || !known.includes(p.location)),
    },
  ].filter((group) => group.parameters.length > 0)
}

const slugify = (label: string) => label.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')

/**
 * Heading levels and anchor prefix for a body. A definition's own sections are
 * h2 (examples h3); the sections of a method inside it sit two levels down, with
 * the method's id in their anchors so they stay unique on the page.
 */
interface Level {
  section: string
  sub: string
  prefix: string
}

const PAGE_LEVEL: Level = { section: 'h2', sub: 'h3', prefix: '' }

const Section = ({
  title,
  anchor = title,
  level,
  children,
}: {
  title: string
  anchor?: string
  level: Level
  children: React.ReactNode
}) => (
  <section className="[&>h2]:mt-12 [&>h2]:text-xl!">
    <Heading tag={level.section} customAnchor={level.prefix + slugify(anchor)}>
      {title}
    </Heading>
    {level.section === 'h2' ? <div aria-hidden className="h-0.5 groove-page" /> : null}
    {children}
  </section>
)

/** What a body renders: a whole definition, or a method listed inside one. */
type Body = Pick<
  Method,
  | 'description'
  | 'signature'
  | 'type_params'
  | 'requires'
  | 'parameters'
  | 'returns'
  | 'throws'
  | 'examples'
> & { kind: Definition['meta']['kind'] } & Partial<
    Pick<Definition['meta'], 'http' | 'usage' | 'auth' | 'properties' | 'responses'>
  >

/**
 * Description, signature, parameters, returns, throws and examples. `children`
 * go after the throws, before the examples.
 */
function DefinitionBody({
  body,
  library,
  hidden,
  typeLinks,
  summaryOf,
  level,
  children,
}: {
  body: Body
  library: Definition['library']
  hidden: HiddenLabels
  typeLinks: TypeLinks
  summaryOf: SummaryOf
  level: Level
  children?: React.ReactNode
}) {
  const properties = (body.properties ?? []).filter((member) => member.location !== 'case')
  const cases = (body.properties ?? []).filter((member) => member.location === 'case')

  return (
    <>
      {body.description && <ReferenceBetaMarkdown>{body.description}</ReferenceBetaMarkdown>}

      {body.http && (
        <CodeBlock lang="http" contents={`${body.http.method} ${body.http.path}`} hideControls />
      )}
      {body.signature && (
        <Section title="Signature" level={level}>
          <CodeBlock lang={library.meta.code_lang} contents={body.signature} />
        </Section>
      )}
      {body.usage && <CodeBlock lang="sh" contents={body.usage} />}

      {body.type_params && body.type_params.length > 0 && (
        <Section title="Type parameters" level={level}>
          <ul>
            {body.type_params.map((param) => {
              const {
                name,
                constraint,
                default: fallback,
              } = typeof param === 'string' ? { name: param } : (param as Record<string, string>)
              return (
                <li key={name}>
                  <code>{name}</code>
                  {constraint && (
                    <>
                      {' — constraint '}
                      <code>{constraint}</code>
                    </>
                  )}
                  {fallback && (
                    <>
                      {' — default '}
                      <code>{fallback}</code>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </Section>
      )}

      {body.requires && body.requires.length > 0 && (
        <Section title="Requirements" level={level}>
          <ul>
            {body.requires.map((requirement) => (
              <li key={requirement}>{requirement}</li>
            ))}
          </ul>
        </Section>
      )}

      {body.auth && (
        <Section title="Authorization" level={level}>
          <ul>
            {body.auth.scopes.length > 0 && <li>OAuth scopes: {body.auth.scopes.join(', ')}</li>}
            {body.auth.permissions.length > 0 && (
              <li>Token permissions: {body.auth.permissions.join(', ')}</li>
            )}
          </ul>
        </Section>
      )}

      {groupParameters(body).map(({ label, parameters }) => (
        <Section key={label} title={label} level={level}>
          <FieldList
            fields={parameters}
            hidden={hidden}
            typeLinks={typeLinks}
            summaryOf={summaryOf}
          />
        </Section>
      ))}

      {properties.length > 0 && (
        <Section title="Properties" level={level}>
          <FieldList
            fields={properties}
            hidden={hidden}
            typeLinks={typeLinks}
            summaryOf={summaryOf}
          />
        </Section>
      )}

      {cases.length > 0 && (
        <Section title="Cases" level={level}>
          <FieldList fields={cases} hidden={hidden} typeLinks={typeLinks} summaryOf={summaryOf} />
        </Section>
      )}

      {body.returns && (
        <Section title="Returns" level={level}>
          <HoverDetails>
            <p>
              <TypeText
                type={body.returns.type}
                summary={summaryOf(body.returns.type)}
                typeLinks={typeLinks}
              />
            </p>
          </HoverDetails>
          {body.returns.description && (
            <div className="reference-description">
              <ReferenceBetaMarkdown>{body.returns.description}</ReferenceBetaMarkdown>
            </div>
          )}
          {body.returns.children && body.returns.children.length > 0 && (
            <FieldList
              fields={body.returns.children}
              hidden={hidden}
              typeLinks={typeLinks}
              summaryOf={summaryOf}
            />
          )}
        </Section>
      )}

      {body.responses && body.responses.length > 0 && (
        <Section title="Responses" level={level}>
          <ul>
            {body.responses.map((response) => (
              <li key={response.status}>
                <code>{response.status}</code>
                {response.description && ` ${response.description}`}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {body.throws.length > 0 && (
        <Section title="Throws" level={level}>
          <ul>
            {body.throws.map((thrown, i) => (
              <li key={thrown.type ?? i}>
                {thrown.type && <code>{thrown.type}</code>}
                {thrown.description &&
                  (thrown.type ? (
                    ` ${thrown.description}`
                  ) : (
                    <ReferenceBetaMarkdown>{thrown.description}</ReferenceBetaMarkdown>
                  ))}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {children}

      {body.examples.length > 0 && (
        <Section
          title={body.examples.length === 1 ? 'Example' : 'Examples'}
          anchor="Examples"
          level={level}
        >
          {body.examples.map((example) => (
            <div key={example.id}>
              <NamedCodeBlock
                name={
                  <Heading
                    tag={level.sub}
                    customAnchor={`${level.prefix}example-${example.id}`}
                    className="scroll-mt-24 font-sans! font-normal! *:[a]:absolute *:[a]:top-0.5 *:[a]:left-full"
                  >
                    {example.title}
                  </Heading>
                }
              >
                <CodeBlock lang={example.lang} contents={example.code} />
              </NamedCodeBlock>
              {example.description && (
                <ReferenceBetaMarkdown>{example.description}</ReferenceBetaMarkdown>
              )}
              {example.response && (
                <>
                  <p>Response</p>
                  <CodeBlock
                    lang={/^\s*[{[]/.test(example.response) ? 'json' : 'plaintext'}
                    contents={example.response}
                    hideControls
                  />
                </>
              )}
            </div>
          ))}
        </Section>
      )}
    </>
  )
}

/** A single definition: signature, parameters, returns, methods, notes and examples. */
export async function ReferenceBetaDefinitionLayout({ definition }: { definition: Definition }) {
  const { library, meta, content } = definition
  const hidden: HiddenLabels = new Set(library.meta.hidden_labels)
  const definitions = await getDefinitions(library)
  const typeLinks: TypeLinks = new Map([
    ...Object.entries(library.meta.type_links ?? {}),
    ...definitions.map((other): [string, TypeInfo] => [
      other.meta.title,
      { href: referenceBetaHref(library.slug, other.meta.id), summary: other.meta.summary },
    ]),
  ])
  const summaries = new Map(Object.entries(library.meta.type_summaries ?? {}))
  const summaryOf: SummaryOf = (type) => summaries.get(type)
  const { previous, next } = getNeighborLinks({
    menu: buildNavigationMenu(library, definitions),
    url: referenceBetaHref(library.slug, meta.id),
  })
  const symbolLabel = meta.symbol && meta.symbol !== meta.title
  const isDeprecated = meta.deprecated && !hidden.has('deprecated')
  const labels = definitionLabels(meta, hidden).filter((label) => label !== 'deprecated')
  const { notice, notes } = isDeprecated
    ? splitDeprecationNotice(content)
    : { notice: undefined, notes: content }
  // Where the definition comes from. Each entry is shown only when it has a value.
  const origin = (
    [
      ['Artifact', meta.artifact ? [meta.artifact] : []],
      ['Namespace', meta.namespace ? [meta.namespace] : []],
      ['Also exported from', meta.exported_from ?? []],
      ['Receiver', meta.receiver ? [meta.receiver] : []],
      ['Platforms', meta.platforms ?? []],
    ] as [string, string[]][]
  ).filter(([, values]) => values.length > 0)

  return (
    <ReferenceBetaPageTemplate
      title={meta.title}
      backdrop={isDeprecated && <div aria-hidden className="reference-deprecated-band" />}
      header={
        <header className="mb-12 [anchor-name:--reference-header]">
          <PageCrumbs
            crumbs={[
              { name: 'Reference', url: '/reference-beta' },
              {
                name: library.meta.title,
                url: referenceBetaHref(library.slug),
                icon: library.meta.icon,
              },
              { name: meta.title, url: referenceBetaHref(library.slug, meta.id) },
            ]}
          />
          <div className="not-prose mb-8 lg:hidden">
            <Breadcrumb>
              <BreadcrumbList className="text-foreground-lighter p-0">
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/reference-beta">Reference</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={referenceBetaHref(library.slug)}>{library.meta.title}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{meta.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <h1 className="mt-0 mb-0">{meta.title}</h1>
          <p className="mt-3 mb-0 text-xl leading-7 text-foreground-light">{meta.summary}</p>
          {symbolLabel || meta.construct || labels.length > 0 || meta.since ? (
            <p className="mt-3 mb-0 text-sm text-foreground-lighter">
              {symbolLabel && <code>{meta.symbol}</code>}
              {meta.construct && ` ${meta.construct}`}
              {labels.map((label) => ` ${label}`)}
              {meta.since && ` since ${meta.since}`}
            </p>
          ) : null}
          {origin.length > 0 && (
            <p className="mt-2 mb-0 text-sm text-foreground-lighter">
              {origin.map(([label, values], i) => (
                <span key={label}>
                  {i > 0 && ' · '}
                  {label}:{' '}
                  {values.map((value, j) => (
                    <span key={value}>
                      {j > 0 && ', '}
                      <code>{value}</code>
                    </span>
                  ))}
                </span>
              ))}
            </p>
          )}
          {isDeprecated && (
            <Admonition
              type="deprecation"
              title="Deprecated"
              className="mt-6 wrap-anywhere [anchor-name:--reference-notice]"
            >
              {notice && <ReferenceBetaMarkdown>{notice}</ReferenceBetaMarkdown>}
            </Admonition>
          )}
        </header>
      }
    >
      <DefinitionBody
        body={meta}
        library={library}
        hidden={hidden}
        typeLinks={typeLinks}
        summaryOf={summaryOf}
        level={PAGE_LEVEL}
      >
        {meta.methods.length > 0 && (
          <Section title="Methods" level={PAGE_LEVEL}>
            {meta.methods.map((method) => {
              const id = method.id ?? slugify(method.title)
              const methodLabels = definitionLabels(method, hidden)
              return (
                <div key={id}>
                  <Heading tag="h3" customAnchor={`method-${id}`}>
                    {method.title}
                  </Heading>
                  <p>
                    {method.summary}
                    {methodLabels.length > 0 && ` — ${methodLabels.join(', ')}`}
                  </p>
                  <DefinitionBody
                    body={{ ...method, kind: 'method' }}
                    library={library}
                    hidden={hidden}
                    typeLinks={typeLinks}
                    summaryOf={summaryOf}
                    level={{ section: 'h4', sub: 'h5', prefix: `method-${id}-` }}
                  />
                </div>
              )
            })}
          </Section>
        )}

        {notes && (
          <Section title="Notes" level={PAGE_LEVEL}>
            <ReferenceBetaMarkdown>{notes}</ReferenceBetaMarkdown>
          </Section>
        )}
      </DefinitionBody>
      <ReferenceBetaPageNav previous={previous} next={next} className="mt-16" />
    </ReferenceBetaPageTemplate>
  )
}
