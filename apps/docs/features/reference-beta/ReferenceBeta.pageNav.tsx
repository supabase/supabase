import Link from 'next/link'
import { cn } from 'ui'

interface PageLink {
  name: string
  url: string
}

interface ReferenceBetaPageNavProps {
  previous?: PageLink
  next?: PageLink
  className?: string
}

export const ReferenceBetaPageNav = ({ previous, next, className }: ReferenceBetaPageNavProps) => (
  <nav aria-label="Previous and next definitions" className={cn('not-prose flex', className)}>
    {previous ? (
      <PageLinkColumn label="Prev" link={previous} />
    ) : (
      <span aria-hidden className="flex h-7 flex-1 basis-0 items-end">
        <span className="h-0.5 w-full groove-page" />
      </span>
    )}
    {next ? (
      <PageLinkColumn label="Next" link={next} isEnd />
    ) : (
      <span aria-hidden className="flex h-7 flex-1 basis-0 items-end">
        <span className="h-0.5 w-full groove-page" />
      </span>
    )}
  </nav>
)

const PageLinkColumn = ({
  label,
  link,
  isEnd = false,
}: {
  label: string
  link: PageLink
  isEnd?: boolean
}) => (
  <Link
    href={link.url}
    className={cn(
      'group relative isolate flex min-w-0 flex-1 basis-0 flex-col pb-3 focus-inset',
      isEnd && 'items-end'
    )}
  >
    <span
      aria-hidden
      className={cn(
        'absolute inset-0 -z-10 bg-muted opacity-0 reference-page-tab transition-opacity',
        'group-hover:opacity-100 group-focus-visible:opacity-100',
        isEnd && '-scale-x-100'
      )}
    />
    <span className={cn('flex h-7 w-full', isEnd && 'flex-row-reverse')}>
      <span
        className={cn(
          'flex w-11 shrink-0 items-end pb-0.5 text-sm leading-none text-tertiary-foreground groove-page',
          'group-hover:text-muted-foreground group-focus-visible:text-muted-foreground',
          isEnd ? 'justify-end pe-3' : 'ps-3'
        )}
      >
        {label}
      </span>
      <svg
        aria-hidden
        viewBox="0 0 40 28"
        fill="none"
        className={cn('h-7 w-10 shrink-0', isEnd && '-scale-x-100')}
      >
        <path
          d="M0 1.5Q4 1.5 6.83 4.33L27.17 24.67Q30 27.5 34 27.5H40"
          className="stroke-(--groove-light)"
        />
        <path
          d="M0 .5Q4 .5 6.83 3.33L27.17 23.67Q30 26.5 34 26.5H40"
          className="stroke-(--groove-shade)"
        />
      </svg>
      <span aria-hidden className="h-0.5 flex-1 self-end groove-page" />
    </span>
    <span
      className={cn(
        'max-w-full truncate px-3 pt-4 text-base font-normal text-muted-foreground',
        'transition-colors group-hover:text-foreground group-focus-visible:text-foreground'
      )}
    >
      {link.name}
    </span>
  </Link>
)
