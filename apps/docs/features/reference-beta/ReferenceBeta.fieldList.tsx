import { cn, Table } from 'ui'

import { FieldFold } from './ReferenceBeta.fieldFold'
import { HoverDetails } from './ReferenceBeta.hoverDetails'
import { ReferenceBetaMarkdown } from './ReferenceBeta.markdown'
import type { Field } from './ReferenceBeta.schema'
import { TypeCard, type TypeInfo } from './ReferenceBeta.typeCard'
import { parameterLabels, passingLabel } from './ReferenceBeta.utils'

export type HiddenLabels = ReadonlySet<string>

export type TypeLinks = ReadonlyMap<string, TypeInfo>

export type SummaryOf = (type: string) => string | undefined

// an empty string keeps its quotes, or it shows as nothing
const formatValue = (value: unknown) =>
  typeof value === 'string' && value !== '' ? value : JSON.stringify(value)

/** Parameters, properties and enum cases are listed the same way. */
export function FieldList({
  fields,
  hidden,
  typeLinks,
  summaryOf,
  path = [],
}: {
  fields: Field[]
  hidden: HiddenLabels
  typeLinks: TypeLinks
  summaryOf: SummaryOf
  path?: string[]
}) {
  const depth = path.length

  const list = (
    <ul
      data-property-tree={depth > 0 ? '' : undefined}
      className={cn(
        depth === 0
          ? [
              'list-none pl-0 [--tree-indent:24px] [--tree-spine:3px]',
              '[&>li]:my-0 [&>li]:ps-0 [&>li]:before:hidden',
              '[&>li+li]:mt-5 [&>li+li]:pt-5 [&>li+li]:groove-page',
            ]
          : [
              'relative mt-4 mb-0 list-none pl-(--tree-indent)',
              '[&>li]:relative [&>li]:my-0 [&>li]:ps-0 [&>li]:pt-2',
              '*:not-last:flow-root',
            ]
      )}
    >
      {fields.map((f) => {
        const fieldLabels = parameterLabels(f, hidden)
        const isOptional = fieldLabels.includes('optional')
        const labels = [...fieldLabels, passingLabel(f)].filter(
          (label): label is string => Boolean(label) && label !== 'optional'
        )
        const fallback = f.default === undefined ? undefined : formatValue(f.default)
        const label = `${f.short ? `${f.short}, ` : ''}${f.name}`
        const header = (
          <>
            <code
              data-code-style="plain"
              data-detail={depth > 0 ? [...path, f.name].join('.') : undefined}
              data-detail-path={depth > 0 ? '' : undefined}
              className="font-mono text-sm font-medium text-foreground"
            >
              {label}
              {isOptional ? (
                <>
                  <span aria-hidden>?</span>
                  <span className="sr-only"> optional</span>
                </>
              ) : null}
              {f.variadic ? ' …' : ''}
            </code>
            {f.type ? (
              <>
                {' '}
                <TypeText
                  type={f.type}
                  summary={summaryOf(f.type)}
                  typeLinks={typeLinks}
                  className="ms-1"
                />
              </>
            ) : null}
            {f.value !== undefined && (
              <>
                {' = '}
                <code>{formatValue(f.value)}</code>
              </>
            )}
            {labels.length > 0 || fallback !== undefined ? (
              <span className="ms-2 inline-flex items-baseline gap-2 text-sm">
                {labels.map((label) => (
                  <span
                    key={label}
                    className={
                      label === 'required' || label === 'deprecated'
                        ? 'text-warning'
                        : 'text-tertiary-foreground'
                    }
                  >
                    {label}
                  </span>
                ))}
                {fallback !== undefined ? (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border border-border',
                      'py-0.5 ps-1.5 pe-0.5 leading-none text-tertiary-foreground'
                    )}
                  >
                    default
                    <code
                      data-code-style="plain"
                      className="not-prose rounded-sm bg-muted px-1.5 py-0.5 text-blue-1100"
                    >
                      {fallback}
                    </code>
                  </span>
                ) : null}
              </span>
            ) : null}
          </>
        )
        const body = (
          <>
            {f.description && (
              <div className="reference-description">
                <ReferenceBetaMarkdown>{f.description}</ReferenceBetaMarkdown>
              </div>
            )}
            <FieldValues field={f} />
            {f.label && (
              <p>
                Call-site label: <code>{f.label}</code>
              </p>
            )}
            {f.env && (
              <p>
                Environment variable: <code>{f.env}</code>
              </p>
            )}
            {f.platforms && f.platforms.length > 0 && <p>Platforms: {f.platforms.join(', ')}</p>}
            {f.replaced_by && (
              <p>
                Use <code>{f.replaced_by}</code> instead.
              </p>
            )}
          </>
        )

        return (
          <li key={f.name}>
            {header}
            {f.children?.length ? (
              <FieldFold
                name={f.name}
                childNames={f.children.map((child) => child.name)}
                description={body}
              >
                <FieldList
                  fields={f.children}
                  hidden={hidden}
                  typeLinks={typeLinks}
                  summaryOf={summaryOf}
                  path={[...path, f.name]}
                />
              </FieldFold>
            ) : (
              body
            )}
          </li>
        )
      })}
    </ul>
  )

  return depth === 0 ? <HoverDetails>{list}</HoverDetails> : list
}

export function TypeText({
  type,
  summary,
  typeLinks,
  className,
}: {
  type: string
  summary?: string
  typeLinks: TypeLinks
  className?: string
}) {
  const nameOf = (name: string, key: number) => {
    const info = typeLinks.get(name)
    return info ? <TypeCard key={key} name={name} {...info} /> : name
  }

  if (summary) {
    // backticks mark the type names in a summary
    return (
      <span data-detail={type} className={cn('text-sm text-tertiary-foreground', className)}>
        {[...summary.matchAll(/`([^`]+)`|[^`]+/g)].map((match) =>
          match[1] ? (
            <span key={match.index} className="font-mono">
              {nameOf(match[1], match.index)}
            </span>
          ) : (
            match[0]
          )
        )}
        <span className="sr-only">{` (${type})`}</span>
      </span>
    )
  }

  // names and the text between them, so each name in a compound type like `Claims | null` can link
  const parts = [...type.matchAll(/[A-Za-z_$][\w$.]*|[^A-Za-z_$]+/g)]

  return (
    <span className={cn('text-sm text-tertiary-foreground', className)}>
      <span className="font-mono">{parts.map((match) => nameOf(match[0], match.index))}</span>
    </span>
  )
}

const FieldValues = ({ field }: { field: Field }) => {
  if (!field.allowed_values?.length) return null

  return (
    <Table prose>
      <thead>
        <tr>
          <th>Value</th>
          <th className="relative">
            <span className="sr-only">Default</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {field.allowed_values.map((value) => (
          <tr key={`${typeof value}-${value}`}>
            <td className="w-px">
              <code>{formatValue(value)}</code>
            </td>
            <td className="text-tertiary-foreground">{value === field.default ? 'Default' : ''}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
