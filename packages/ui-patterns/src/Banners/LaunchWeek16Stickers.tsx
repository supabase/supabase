import { cn } from 'ui'

interface LaunchWeek16StickersProps {
  className?: string
  spots: string[]
}

export const LaunchWeek16Stickers = ({ className, spots }: LaunchWeek16StickersProps) => {
  const stickers = [
    { file: 'day-1-database.svg', width: 52 },
    { file: 'day-1-restore-drive.svg', width: 48 },
    { file: 'day-1-versioning.webp', width: 78 },
    { file: 'day-1-v1.webp', width: 36 },
    { file: 'day-1-v2.webp', width: 39 },
  ].map((sticker, index) => (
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
      {stickers}
      <span className="absolute inset-0 mask-b-to-6 filter-[url(#lw16-sticker-edge)]">
        {stickers}
      </span>
    </span>
  )
}
