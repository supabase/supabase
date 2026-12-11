'use client'

import type { ContentListingGroup, ContentListingItem } from '~/lib/content-listings.schema'
import {
  filterContentListingItems,
  getContentListingById,
  getContentListingGroupLabel,
  isExternalContentListingHref,
} from '~/lib/content-listings.utils'
import { useSendTelemetryEvent } from '~/lib/telemetry'
import Link from 'next/link'
import { useCallback, useMemo, useRef, useState, type CSSProperties, type FocusEvent } from 'react'
import ReactMarkdown from 'react-markdown'
import { Badge, cn, Heading } from 'ui'
import { GlassPanel } from 'ui-patterns/GlassPanel'

import { resolveContentListingIcon } from './iconChip'

interface FillOffsets {
  connector: number
  step: number
}

const GRID_ITEM_CLASS = {
  // Stay 2-up until xl (~1280px) so cards aren't cramped beside the docs sidebar.
  2: 'col-span-12 md:col-span-6',
  3: 'col-span-12 md:col-span-6 xl:col-span-4',
  4: 'col-span-12 md:col-span-6 xl:col-span-3',
} as const

// the viewbox matches the elbow box at a 16px root font, so the stroke stays 1px wide
const ELBOW_PATH = 'M142.5 12V24A8 8 0 0 1 134.5 32H8.5A8 8 0 0 0 0.5 40V52'

// counts fill steps from the old active step, so a fill continues the path and a drain reverses it
const getFillOffsets = ({
  index,
  fromIndex,
  toIndex,
}: {
  index: number
  fromIndex: number
  toIndex: number
}): FillOffsets => {
  if (toIndex > fromIndex) {
    const firstConnector = Math.max(fromIndex, 0)
    return { connector: index - 1 - firstConnector, step: index - firstConnector }
  }
  return { connector: fromIndex - index, step: fromIndex - index }
}

const getFillDelayStyle = (offset: number): CSSProperties => ({
  transitionDelay: `calc(var(--fill-step) * ${offset})`,
})

function useContentListingClickHandler(group: ContentListingGroup) {
  const sendTelemetryEvent = useSendTelemetryEvent()
  const groupLabel = getContentListingGroupLabel(group)

  const trackClick = useCallback(
    (item: ContentListingItem) => {
      if (!item.href) return

      sendTelemetryEvent({
        action: 'docs_content_listing_clicked',
        properties: {
          targetPath: item.href,
          linkTitle: item.title,
          ...(groupLabel ? { groupTitle: groupLabel } : {}),
          listingId: group.id,
        },
      })
    },
    [sendTelemetryEvent, group.id, groupLabel]
  )

  return { trackClick }
}

function ContentListingProgression({ group }: { group: ContentListingGroup }) {
  const { trackClick } = useContentListingClickHandler(group)
  const items = filterContentListingItems(group.items).filter(
    (item): item is ContentListingItem & { href: string } => Boolean(item.href)
  )
  const [activeStep, setActiveStep] = useState({ index: -1, previousIndex: -1 })
  const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const activateStep = (index: number) =>
    setActiveStep((current) =>
      current.index === index ? current : { index, previousIndex: current.index }
    )
  const handleStepActivate = (index: number) => {
    clearTimeout(leaveTimeoutRef.current)
    activateStep(index)
  }
  const handleStepLeave = () => {
    clearTimeout(leaveTimeoutRef.current)
    // the wait lets the pointer cross a gap to the next step, so only the line between them fills
    leaveTimeoutRef.current = setTimeout(() => activateStep(-1), 100)
  }
  const handleListBlur = (event: FocusEvent<HTMLOListElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return
    handleStepActivate(-1)
  }

  return (
    <div className="@container">
      <ol
        aria-labelledby={group.labelledBy}
        aria-label={group.labelledBy ? undefined : (group.heading ?? 'Progression')}
        className={cn(
          'm-0 grid list-none grid-cols-1 gap-(--flow-gap) p-0 [--fill-step:120ms]',
          '[--flow-gap:3rem] @xl:grid-cols-2 @xl:[--flow-gap:4rem]'
        )}
        onBlur={handleListBlur}
      >
        {items.map((item, index) => (
          <ContentListingProgressionStep
            key={`${group.id}-${item.href}`}
            item={item}
            index={index}
            isOnActivePath={index <= activeStep.index}
            fillOffsets={getFillOffsets({
              index,
              fromIndex: activeStep.previousIndex,
              toIndex: activeStep.index,
            })}
            onItemClick={trackClick}
            onStepActivate={handleStepActivate}
            onStepLeave={handleStepLeave}
          />
        ))}
      </ol>
    </div>
  )
}

function ContentListingProgressionStep({
  item,
  index,
  isOnActivePath,
  fillOffsets,
  onItemClick,
  onStepActivate,
  onStepLeave,
}: {
  item: ContentListingItem & { href: string }
  index: number
  isOnActivePath: boolean
  fillOffsets: FillOffsets
  onItemClick: (item: ContentListingItem) => void
  onStepActivate: (index: number) => void
  onStepLeave: () => void
}) {
  const handleActivate = () => onStepActivate(index)

  return (
    <li className="relative flex">
      {index > 0 ? (
        <ProgressionConnector
          isFromLeft={index % 2 === 1}
          isActive={isOnActivePath}
          offset={fillOffsets.connector}
        />
      ) : null}
      <a
        href={item.href}
        className={cn(
          'group focus-ring relative flex w-full items-center gap-3',
          'border border-strong p-5 font-mono text-sm no-underline'
        )}
        onClick={() => onItemClick(item)}
        onPointerEnter={handleActivate}
        onPointerLeave={onStepLeave}
        onFocus={handleActivate}
      >
        <span className="absolute top-0 left-3 max-w-[calc(100%-3.75rem)] -translate-y-1/2 truncate bg-background px-2 text-foreground-light group-hover:text-foreground group-focus-visible:text-foreground">
          {item.subtitle ?? item.title}
        </span>
        <span
          aria-hidden
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-md border bg-surface-100',
            'shadow-(--shadow-codeblock) *:fill-current/30',
            'transition-colors duration-(--fill-step) motion-reduce:transition-none',
            isOnActivePath
              ? 'border-strong text-foreground'
              : 'border-default text-foreground-light'
          )}
          style={getFillDelayStyle(fillOffsets.step)}
        >
          {resolveContentListingIcon(item.icon)}
        </span>
        <span className="text-foreground">{item.title}</span>
      </a>
    </li>
  )
}

function ProgressionConnector({
  isFromLeft,
  isActive,
  offset,
}: {
  isFromLeft: boolean
  isActive: boolean
  offset: number
}) {
  const lineStyle = getFillDelayStyle(offset)
  const startStyle = getFillDelayStyle(isActive ? offset : offset + 1)
  const endStyle = getFillDelayStyle(isActive ? offset + 1 : offset)
  const markerClassName = cn(
    'shrink-0 transition-colors duration-75 motion-reduce:transition-none',
    isActive ? 'bg-foreground-muted' : 'bg-border-strong'
  )
  const lineFillClassName =
    'absolute inset-0 bg-foreground-muted transition-transform duration-(--fill-step) ease-linear motion-reduce:transition-none'

  return (
    <>
      <span
        aria-hidden
        className="absolute right-6 bottom-full flex h-(--flow-gap) translate-x-1/2 flex-col items-center py-1.5 @xl:hidden"
      >
        <span className={cn('size-1.5', markerClassName)} style={startStyle} />
        <span className="relative w-px flex-1 bg-border-strong">
          <span
            className={cn(lineFillClassName, 'origin-top', isActive ? 'scale-y-100' : 'scale-y-0')}
            style={lineStyle}
          />
        </span>
        <span
          className={cn('h-1.5 w-2 [clip-path:polygon(0_0,100%_0,50%_100%)]', markerClassName)}
          style={endStyle}
        />
      </span>
      {isFromLeft ? (
        <span
          aria-hidden
          className="absolute top-1/2 right-full hidden w-(--flow-gap) -translate-y-1/2 items-center px-1.5 @xl:flex"
        >
          <span className={cn('size-1.5', markerClassName)} style={startStyle} />
          <span className="relative h-px flex-1 bg-border-strong">
            <span
              className={cn(
                lineFillClassName,
                'origin-left',
                isActive ? 'scale-x-100' : 'scale-x-0'
              )}
              style={lineStyle}
            />
          </span>
          <span
            className={cn('h-2 w-1.5 [clip-path:polygon(0_0,100%_50%,0_100%)]', markerClassName)}
            style={endStyle}
          />
        </span>
      ) : (
        <span
          aria-hidden
          className="absolute bottom-full left-[calc(100%-2.375rem-1.5px)] hidden h-(--flow-gap) w-[calc(var(--flow-gap)+4.75rem+3px)] @xl:block"
        >
          <svg viewBox="0 0 143 64" fill="none" className="absolute inset-0 size-full">
            <path d={ELBOW_PATH} className="stroke-border-strong" />
            <path
              d={ELBOW_PATH}
              pathLength={1}
              strokeDasharray={1}
              className="stroke-foreground-muted transition-[stroke-dashoffset] duration-(--fill-step) ease-linear motion-reduce:transition-none"
              style={{ ...lineStyle, strokeDashoffset: isActive ? 0 : 1 }}
            />
          </svg>
          <span
            className={cn('absolute top-1.5 -right-[2.5px] size-1.5', markerClassName)}
            style={startStyle}
          />
          <span
            className={cn(
              'absolute bottom-1.5 -left-[3.5px] h-1.5 w-2 [clip-path:polygon(0_0,100%_0,50%_100%)]',
              markerClassName
            )}
            style={endStyle}
          />
        </span>
      )}
    </>
  )
}

function ContentListingGroupHeading({ group }: { group: ContentListingGroup }) {
  if (!group.heading) return null

  return (
    <Heading tag={group.headingLevel ?? 'h2'} customAnchor={group.headingAnchor}>
      {group.heading}
    </Heading>
  )
}

function ContentListingsGroup({ group }: { group: ContentListingGroup }) {
  const { trackClick } = useContentListingClickHandler(group)
  const items = useMemo(() => filterContentListingItems(group.items), [group.items])
  const isGrid = group.type === 'grid'
  const listClassName = isGrid ? 'grid md:grid-cols-12 gap-4' : 'list-disc pl-6 space-y-2'
  const gridItemClassName = isGrid ? GRID_ITEM_CLASS[group.columns ?? 3] : undefined

  if (!items.length) return null

  // Heading stays outside `not-prose` so it inherits the surrounding MDX prose
  // typography. The list itself opts out so its explicit Tailwind layout wins.
  return (
    <section className="space-y-4">
      <ContentListingGroupHeading group={group} />
      <div className="not-prose space-y-4">
        {group.description && (
          <div className="text-foreground-light [&_a]:text-foreground [&_a]:underline [&_p]:m-0">
            <ReactMarkdown>{group.description}</ReactMarkdown>
          </div>
        )}
        <ul className={listClassName}>
          {items.map((item) => {
            const key = `${group.id}-${item.href ?? item.title}`
            const panel = (
              <GlassPanel
                title={item.title}
                icon={resolveContentListingIcon(item.icon)}
                hasLightIcon={item.hasLightIcon ?? typeof item.icon === 'string'}
                className={item.href ? undefined : 'cursor-default'}
                badge={
                  item.badge && item.badgePosition !== 'below' ? (
                    <Badge variant="success">{item.badge}</Badge>
                  ) : undefined
                }
              >
                {item.badge && item.badgePosition === 'below' && (
                  <Badge variant="success" className="mb-3 block w-fit">
                    {item.badge}
                  </Badge>
                )}
                {item.subtitle && (
                  <span className="mb-2 block text-tertiary-foreground">{item.subtitle}</span>
                )}
                {item.description}
              </GlassPanel>
            )
            const listContent = (
              <>
                <strong>{item.title}</strong>: {item.description}
              </>
            )

            if (!item.href) {
              return (
                <li key={key} className={gridItemClassName}>
                  {isGrid ? panel : listContent}
                </li>
              )
            }

            const external = isExternalContentListingHref(item.href)

            if (isGrid) {
              return (
                <li key={key} className={gridItemClassName}>
                  <Link
                    href={item.href}
                    passHref
                    className="block h-full"
                    onClick={() => trackClick(item)}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                  >
                    {panel}
                  </Link>
                </li>
              )
            }

            return (
              <li key={key}>
                <Link
                  href={item.href}
                  onClick={() => trackClick(item)}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                >
                  {listContent}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function ContentListings({ id }: { id: string }) {
  const group = getContentListingById(id)
  if (!group || !filterContentListingItems(group.items).length) return null
  if (group.type === 'progression') {
    return (
      <div className="not-prose my-10">
        <ContentListingProgression group={group} />
      </div>
    )
  }

  return (
    <div className="my-10 space-y-10">
      <ContentListingsGroup group={group} />
    </div>
  )
}
