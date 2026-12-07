import { ArrowUpRight, Lock } from 'lucide-react'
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
import styles from './LW16Summary.module.css'

type StickerSpot = { right: number; top: number; rotate: number }

// One hand-placed layout per day, so the scatter looks random but renders the same on the
// server and the client. Each spot is in px from the row's top-right corner, in sticker order.
// Negative values let a sticker spill past the row, where the row's overflow-hidden cuts it.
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

// Phone layout for launched days. The side layout squeezes post titles into a narrow column
// at phone widths, so the stickers spread across the top of the row and the links sit below.
const BAND_SCATTER: { left: string; top: number; rotate: number }[] = [
  { left: '50%', top: -10, rotate: -12 },
  { left: '76%', top: -8, rotate: 14 },
  { left: '20%', top: 16, rotate: 8 },
  { left: '64%', top: 30, rotate: -16 },
  { left: '88%', top: 22, rotate: 24 },
]

const StickerImage = ({ sticker, style }: { sticker: LW16Sticker; style: CSSProperties }) => (
  // `unoptimized`: the art comes from the card app through a rewrite, so it is served as is.
  <Image
    src={`${LW16_STICKER_ART}/${sticker.file}`}
    alt=""
    width={sticker.width}
    height={sticker.height}
    unoptimized
    className="absolute"
    style={style}
  />
)

const Stickers = ({
  row,
  stickers,
  muted = false,
  band = false,
}: {
  row: number
  stickers: LW16Sticker[]
  muted?: boolean
  band?: boolean
}) => {
  const spots = SCATTER[row % SCATTER.length]

  return (
    <>
      {band && (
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
                style={{ left, top, transform: `rotate(${rotate}deg)` }}
              />
            )
          })}
        </span>
      )}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 w-48',
          band && 'hidden sm:block',
          muted && 'opacity-40'
        )}
      >
        {stickers.map((sticker, i) => {
          const { right, top, rotate } = spots[i % spots.length]
          return (
            <StickerImage
              key={sticker.file}
              sticker={sticker}
              style={{ right, top, transform: `rotate(${rotate}deg)` }}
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

export const LW16Summary = () => {
  // Only the next sealed day gets the countdown and mystery stickers. Later days collapse
  // to a thin row so the box doesn't fill up with locked days.
  const nextDayId = lw16Days.find((day) => !day.shipped)?.id

  return (
    <div className="mt-12 w-full overflow-hidden rounded-md border bg-alternative text-foreground-lighter">
      <div className="flex items-center justify-between p-4">
        <a
          href="/launch-week"
          aria-label="Launch Week 16"
          className={cn(
            styles.pixel,
            'text-2xl leading-none text-foreground transition-opacity hover:opacity-80'
          )}
        >
          LW 16
        </a>
        <span className="font-mono text-xs uppercase tracking-wide">{LW16_DATES}</span>
      </div>

      <ul className="divide-y border-t">
        {lw16Days.map((day, i) => {
          const isNext = day.id === nextDayId

          if (!day.shipped && !isNext) {
            return (
              <li
                key={day.id}
                className="flex items-center justify-between px-4 py-1.5 font-mono text-xs uppercase tracking-wide text-foreground-muted"
              >
                <span>
                  Day {i + 1} · {day.label}
                </span>
                <SealedBadge />
              </li>
            )
          }

          return (
            <li
              key={day.id}
              className="relative flex min-h-[4.5rem] items-center overflow-hidden px-4 py-3"
            >
              {/* z-10 keeps the text and links above the sticker art. pt-14 leaves room
                  for the phone sticker strip on launched days. */}
              <div
                className={cn(
                  'relative z-10 flex min-w-0 flex-1 flex-col gap-1',
                  day.shipped && 'pt-14 sm:pt-0'
                )}
              >
                <span className="flex items-center justify-between gap-2 font-mono text-xs uppercase tracking-wide">
                  Day {i + 1} · {day.label}
                  {!day.shipped && <SealedBadge />}
                </span>
                {day.shipped ? (
                  <ul className="flex flex-col gap-1 sm:pr-44">
                    {day.posts.map((post) => (
                      <li key={post.blog}>
                        <Link
                          href={post.blog}
                          className="text-foreground underline-offset-4 hover:underline"
                        >
                          {post.title}
                        </Link>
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
                muted={!day.shipped}
                band={day.shipped}
              />
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col gap-3 border-t bg-surface-75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-foreground">Get your own Launch Week 16 card.</p>
        {/* A plain link, not Button from 'ui': Button asChild renders different markup on the
            server and the client here, which breaks hydration of the blog post. */}
        <a
          href="/launch-week"
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-md border border-strong bg-surface-100 px-2.5 py-1 text-xs text-foreground transition-colors hover:border-stronger hover:bg-surface-200 sm:self-auto"
        >
          Make your card
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
