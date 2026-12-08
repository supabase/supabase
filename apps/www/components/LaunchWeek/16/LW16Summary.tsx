import { ArrowLeft, Lock } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Badge, cn } from 'ui'

import {
  LW16_DATES,
  LW16_MYSTERY_STICKERS,
  LW16_STICKER_ART,
  lw16Days,
  type LW16Sticker,
} from './data'
import { LW16Countdown } from './LW16Countdown'
import { LW16Logo } from './LW16Logo'
import styles from './LW16Summary.module.css'

type StickerSpot = { right: number; top: number; rotate: number }

// fixed spots keep the server and client renders the same
const SCATTER: StickerSpot[][] = [
  [
    { right: 70, top: -8, rotate: -12 },
    { right: 4, top: -14, rotate: 14 },
    { right: 108, top: 34, rotate: 8 },
    { right: 30, top: 34, rotate: -16 },
    { right: -12, top: 30, rotate: 24 },
  ],
  [
    { right: 10, top: 2, rotate: 10 },
    { right: 92, top: 26, rotate: -20 },
    { right: 64, top: -12, rotate: 14 },
    { right: 120, top: -6, rotate: -6 },
    { right: -8, top: 40, rotate: 18 },
  ],
  [
    { right: 82, top: 12, rotate: 6 },
    { right: -6, top: 2, rotate: 30 },
    { right: 34, top: 36, rotate: -16 },
    { right: 128, top: -10, rotate: 12 },
    { right: 40, top: -14, rotate: -22 },
  ],
  [
    { right: -14, top: -10, rotate: -18 },
    { right: 64, top: -4, rotate: 8 },
    { right: 104, top: 30, rotate: 6 },
    { right: 30, top: 38, rotate: -10 },
    { right: 136, top: -8, rotate: 20 },
  ],
  [
    { right: 40, top: 20, rotate: 16 },
    { right: 110, top: -12, rotate: -10 },
    { right: 2, top: -8, rotate: 22 },
    { right: 84, top: 40, rotate: -14 },
    { right: 140, top: 26, rotate: 8 },
  ],
]

const BAND_SCATTER: { left: string; top: number; rotate: number }[] = [
  { left: '50%', top: -10, rotate: -12 },
  { left: '76%', top: -8, rotate: 14 },
  { left: '20%', top: 16, rotate: 8 },
  { left: '64%', top: 30, rotate: -16 },
  { left: '88%', top: 22, rotate: 24 },
]

export const LW16Summary = ({ currentPath }: { currentPath: string }) => {
  const nextDayId = lw16Days.find((day) => !day.shipped)?.id
  // The post being read keeps its day's stickers on show. Other launched days reveal theirs on hover.
  const currentDayId = lw16Days.find((day) =>
    day.posts.some((post) => post.blog === currentPath)
  )?.id

  return (
    <div className="mt-12 w-full overflow-hidden rounded-md border bg-alternative text-foreground-lighter">
      <div className="flex items-center justify-between p-4">
        <a
          href="/launch-week"
          className="text-foreground transition-opacity hover:opacity-80 focus-visible:opacity-80"
        >
          <LW16Logo />
        </a>
        <span className="font-mono text-xs uppercase tracking-wide">{LW16_DATES}</span>
      </div>

      <ul className="divide-y border-y">
        {lw16Days.map((day, i) => {
          const isNext = day.id === nextDayId
          const isCurrent = day.id === currentDayId

          if (!day.shipped && !isNext) {
            return (
              <li
                key={day.id}
                className="flex items-center justify-between px-4 py-1.5 font-mono text-xs uppercase tracking-wide text-foreground-muted"
              >
                <span className="flex items-center gap-2">
                  Day {i + 1}
                  <span aria-hidden="true" className="size-0.75 shrink-0 bg-foreground-muted/50" />
                  {day.label}
                </span>
                <SealedBadge />
              </li>
            )
          }

          return (
            <li
              key={day.id}
              className={cn(
                'group relative flex min-h-18 items-center overflow-hidden px-4 py-3',
                day.shipped &&
                  !isCurrent &&
                  'transition-colors hover:bg-surface-75 focus-within:bg-surface-75'
              )}
            >
              <div
                className={cn(
                  'relative z-10 flex min-w-0 flex-1 flex-col gap-1',
                  isCurrent && 'pt-14 sm:pt-0'
                )}
              >
                <span className="flex items-center justify-between gap-2 font-mono text-xs uppercase tracking-wide">
                  <span className="flex items-center gap-2">
                    Day {i + 1}
                    <span
                      aria-hidden="true"
                      className="size-0.75 shrink-0 bg-foreground-muted/50"
                    />
                    {day.label}
                  </span>
                  {!day.shipped && <SealedBadge />}
                </span>
                {day.shipped ? (
                  <ul className="flex flex-col gap-1 sm:pr-44">
                    {day.posts.map((post) => (
                      <li key={post.blog}>
                        {post.blog === currentPath ? (
                          // the post being read: plain text, since a link would go nowhere
                          <span
                            aria-current="page"
                            className="inline-flex items-center gap-2 text-foreground"
                          >
                            {post.title}
                            <ArrowLeft
                              aria-hidden="true"
                              className="size-3.5 shrink-0 text-brand-600"
                            />
                            <span className="sr-only">(this post)</span>
                          </span>
                        ) : (
                          <Link
                            href={post.blog}
                            className="text-foreground underline-offset-4 hover:underline focus-visible:underline"
                          >
                            {post.title}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="w-full text-brand-600">
                    <LW16Countdown launchAt={day.launchAt} />
                  </span>
                )}
              </div>
              <Stickers
                row={i}
                stickers={day.shipped ? day.stickers : LW16_MYSTERY_STICKERS}
                mode={isCurrent ? 'current' : day.shipped ? 'hover' : 'mystery'}
              />
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col gap-3 bg-surface-75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-foreground">Get your own Launch Week 16 card.</p>
        {/* button asChild breaks hydration of the blog post here, so this is a plain link */}
        <a
          href="/launch-week"
          className="group inline-flex shrink-0 items-center gap-1 self-start rounded-md border border-strong bg-surface-100 px-2.5 py-1 text-xs text-foreground transition-colors hover:border-stronger hover:bg-surface-200 focus-visible:border-stronger focus-visible:bg-surface-200 sm:self-auto"
        >
          Make your card
          <svg
            viewBox="0 0 10 10"
            fill="none"
            aria-hidden="true"
            className="relative -top-0.5 size-2 shrink-0 transition-transform duration-160 ease-out group-hover:translate-x-px group-hover:-translate-y-px group-focus-visible:translate-x-px group-focus-visible:-translate-y-px motion-reduce:transition-none"
          >
            <path
              d="M2 8 8 2M3.5 2H8v4.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </div>
  )
}

const StickerImage = ({
  sticker,
  style,
  className,
}: {
  sticker: LW16Sticker
  style: CSSProperties
  className?: string
}) => (
  // the art comes from the card app through a rewrite, so next/image does not optimize it
  <Image
    src={`${LW16_STICKER_ART}/${sticker.file}`}
    alt=""
    width={sticker.width}
    height={sticker.height}
    unoptimized
    className={cn('absolute', className)}
    style={style}
  />
)

// Where each hover sticker starts its toss: off to the right, alternating above and below, spun the other way.
const tossFrom = (i: number) =>
  ({
    '--dx': `${16 + i * 6}px`,
    '--dy': `${i % 2 ? 10 : -10}px`,
    '--spin': `${i % 2 ? 12 : -12}deg`,
  }) as CSSProperties

const Stickers = ({
  row,
  stickers,
  mode,
}: {
  row: number
  stickers: LW16Sticker[]
  // current: the day of the post being read. hover: another launched day. mystery: the next sealed day.
  mode: 'current' | 'hover' | 'mystery'
}) => {
  const spots = SCATTER[row % SCATTER.length]

  return (
    <>
      {mode === 'current' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 sm:hidden"
        >
          {stickers.map((sticker, i) => {
            const { left, top, rotate } = BAND_SCATTER[i % BAND_SCATTER.length]
            return (
              <StickerImage
                key={sticker.file}
                sticker={sticker}
                style={{ left, top, rotate: `${rotate}deg` }}
              />
            )
          })}
        </span>
      )}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 w-48',
          mode === 'mystery' ? 'opacity-40' : 'hidden sm:block'
        )}
      >
        {stickers.map((sticker, i) => {
          const { right, top, rotate } = spots[i % spots.length]
          if (mode === 'hover') {
            return (
              <StickerImage
                key={sticker.file}
                sticker={sticker}
                className={styles.hoverSticker}
                style={{
                  right,
                  top,
                  ['--rotate' as string]: `${rotate}deg`,
                  ...tossFrom(i),
                  transitionDelay: `${i * 40}ms`,
                }}
              />
            )
          }
          return (
            <StickerImage
              key={sticker.file}
              sticker={sticker}
              style={{ right, top, rotate: `${rotate}deg` }}
            />
          )
        })}
      </span>
    </>
  )
}

const SealedBadge = () => (
  <Badge className="border-default bg-surface-75 text-foreground-muted">
    <Lock className="size-2.5" aria-hidden="true" />
    Sealed
  </Badge>
)
