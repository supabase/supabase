export interface LW16Sticker {
  // File name in the card app's sticker art folder, as used on supabase.com/launch-week.
  file: string
  // Display size in px. The source art is larger and is scaled down to fit a footer row.
  width: number
  height: number
}

export interface LW16Post {
  title: string
  blog: string
}

export interface LW16Day {
  id: string
  label: string
  // Countdown target. Launches go live at 7:00 am PT, which is 15:00 UTC in December (PST).
  launchAt: string
  // Set by hand, not from `launchAt`, so the footer never links a post before it is merged.
  shipped: boolean
  // A day can announce more than one thing; each post gets its own link.
  posts: LW16Post[]
  // The card app reveals each day's stickers only when that day's pack opens,
  // so copy the file names from supabase.com/launch-week after launch.
  stickers: LW16Sticker[]
}

export const LW16_DATES = 'Dec 7 — 11'

// www forwards /launch-week/* to the LW16 card app, so the art loads from there and is not
// copied into this repo. If that app moves, update this path.
export const LW16_STICKER_ART = '/launch-week/sticker-pack-art'

// The art the card app shows on a sealed pack. Used on the next day to launch.
export const LW16_MYSTERY_STICKERS: LW16Sticker[] = [
  { file: 'mystery-question.svg', width: 55, height: 62 },
  { file: 'mystery-burst.svg', width: 34, height: 34 },
  { file: 'mystery-tab.svg', width: 40, height: 28 },
]

// To ship a day:
// 1. Set `shipped: true`.
// 2. Add each post to `posts`.
// 3. Add the day's sticker files to `stickers`.
// 4. Add `launchweek: '16'` to each post's front matter so the post shows this footer.
// The countdown and mystery stickers then move to the next sealed day on their own.
export const lw16Days: LW16Day[] = [
  {
    id: 'day-1',
    label: 'Mon 7 Dec',
    launchAt: '2026-12-07T15:00:00Z',
    shipped: true,
    posts: [{ title: 'Supabase Storage: Versioning', blog: '/blog/storage-versioning' }],
    stickers: [
      { file: 'day-1-database.svg', width: 52, height: 58 },
      { file: 'day-1-restore-drive.svg', width: 48, height: 48 },
      { file: 'day-1-versioning.webp', width: 78, height: 22 },
      { file: 'day-1-v1.webp', width: 34, height: 25 },
      { file: 'day-1-v2.webp', width: 38, height: 22 },
    ],
  },
  {
    id: 'day-2',
    label: 'Tue 8 Dec',
    launchAt: '2026-12-08T15:00:00Z',
    shipped: true,
    posts: [
      { title: 'Scoped access for Supabase MCP', blog: '/blog/scoped-access-for-supabase-mcp' },
    ],
    stickers: [
      { file: 'mcp-key.webp', width: 60, height: 52 },
      { file: 'mcp-foil.svg', width: 50, height: 50 },
      { file: 'mcp-read-only.webp', width: 84, height: 22 },
      { file: 'mcp-mcp.webp', width: 46, height: 23 },
      { file: 'mcp-scoped.webp', width: 78, height: 22 },
    ],
  },
  {
    id: 'day-3',
    label: 'Wed 9 Dec',
    launchAt: '2026-12-09T15:00:00Z',
    shipped: false,
    posts: [],
    stickers: [],
  },
  {
    id: 'day-4',
    label: 'Thu 10 Dec',
    launchAt: '2026-12-10T15:00:00Z',
    shipped: false,
    posts: [],
    stickers: [],
  },
  {
    id: 'day-5',
    label: 'Fri 11 Dec',
    launchAt: '2026-12-11T15:00:00Z',
    shipped: false,
    posts: [],
    stickers: [],
  },
]
