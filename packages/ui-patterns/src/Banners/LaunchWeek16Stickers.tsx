import { cn } from 'ui'

interface LaunchWeek16StickersProps {
  className?: string
  day?: keyof typeof STICKERS
  spots: string[]
}

const STICKERS = {
  1: [
    { file: 'day-1-database.svg', width: 52 },
    { file: 'day-1-restore-drive.svg', width: 48 },
    { file: 'day-1-versioning.webp', width: 78 },
    { file: 'day-1-v1.webp', width: 36 },
    { file: 'day-1-v2.webp', width: 39 },
  ],
  2: [
    { file: 'mcp-key.webp', width: 60 },
    { file: 'mcp-foil.svg', width: 50 },
    { file: 'mcp-read-only.webp', width: 84 },
    { file: 'mcp-mcp.webp', width: 46 },
    { file: 'mcp-scoped.webp', width: 78 },
  ],
  3: [
    { file: 'day-3-locked-database.svg', width: 54 },
    { file: 'day-3-foil-check-badge.svg', width: 50 },
    { file: 'day-3-signed-token.svg', width: 78 },
    { file: 'day-3-isometric-cube.svg', width: 50 },
  ],
  4: [
    { file: 'day-4-bug-catcher.webp', width: 54 },
    { file: 'day-4-terminal.svg', width: 50 },
    { file: 'day-4-matching-ids.svg', width: 78 },
    { file: 'day-4-live-logs.svg', width: 40 },
  ],
  5: [
    { file: 'day-5-go.svg', width: 40 },
    { file: 'day-5-cassette.svg', width: 70 },
    { file: 'day-5-official-sdk.svg', width: 78 },
    { file: 'day-5-ga-seal.svg', width: 50 },
  ],
}

export const LaunchWeek16StickerEdge = () => (
  <svg className="absolute size-0">
    <filter id="lw16-sticker-edge" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" />
      <feOffset dx="-1.5" dy="-1" result="red" />
      <feColorMatrix
        in="SourceGraphic"
        values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0"
        result="green"
      />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" />
      <feOffset dx="1.5" dy="1" result="blue" />
      <feBlend in="red" in2="green" mode="screen" />
      <feBlend in2="blue" mode="screen" />
      <feColorMatrix type="hueRotate" values="60" />
      <feColorMatrix type="saturate" values="1.4" />
    </filter>
  </svg>
)

export const LaunchWeek16Stickers = ({ className, day = 1, spots }: LaunchWeek16StickersProps) => {
  const stickers = STICKERS[day].map((sticker, index) => (
    <img
      key={sticker.file}
      src={`https://supabase.com/launch-week/sticker-pack-art/${sticker.file}`}
      alt=""
      width={sticker.width}
      className={cn('absolute', spots[index])}
    />
  ))

  return (
    <span aria-hidden="true" className={cn('pointer-events-none absolute inset-0', className)}>
      <LaunchWeek16StickerEdge />
      {stickers}
      <span className="absolute inset-0 mask-b-to-6 filter-[url(#lw16-sticker-edge)]">
        {stickers}
      </span>
    </span>
  )
}
