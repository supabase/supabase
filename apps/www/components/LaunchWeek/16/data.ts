export interface LW16Sticker {
  file: string
  width: number
  height: number
}

interface LW16Post {
  title: string
  blog: string
}

interface LW16Day {
  id: string
  label: string
  launchAt: string
  shipped: boolean
  posts: LW16Post[]
  stickers: LW16Sticker[]
}

export const LW16_DATES = 'Dec 7 — 11'

// www forwards /launch-week to the card app, so the art is not in this repo
export const LW16_STICKER_ART = '/launch-week/sticker-pack-art'

export const LW16_MYSTERY_STICKERS: LW16Sticker[] = [
  { file: 'mystery-question.svg', width: 55, height: 62 },
  { file: 'mystery-burst.svg', width: 34, height: 34 },
  { file: 'mystery-tab.svg', width: 40, height: 28 },
]

// set shipped by hand after the posts merge, so the footer never links a 404. launchAt is 7:00 am PT
// copy the sticker files from /launch-week after the pack opens. each post needs launchweek: '16'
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
    shipped: true,
    posts: [
      {
        title: 'Secure database access for Trusted Partners',
        blog: '/blog/secure-database-access-for-trusted-partners',
      },
    ],
    stickers: [
      { file: 'day-3-locked-database.svg', width: 54, height: 54 },
      { file: 'day-3-foil-check-badge.svg', width: 50, height: 50 },
      { file: 'day-3-signed-token.svg', width: 78, height: 26 },
      { file: 'day-3-isometric-cube.svg', width: 50, height: 51 },
    ],
  },
  {
    id: 'day-4',
    label: 'Thu 10 Dec',
    launchAt: '2026-12-10T15:00:00Z',
    shipped: true,
    posts: [
      {
        title: 'Supabase CLI v3 with agentic debugging',
        blog: '/blog/supabase-cli-v3-agentic-debugging',
      },
      { title: 'Connected Logs', blog: '/blog/connected-logs-find-the-root-cause-faster' },
    ],
    stickers: [
      { file: 'day-4-bug-catcher.webp', width: 56, height: 53 },
      { file: 'day-4-terminal.svg', width: 52, height: 52 },
      { file: 'day-4-matching-ids.svg', width: 78, height: 26 },
      { file: 'day-4-live-logs.svg', width: 42, height: 53 },
    ],
  },
  {
    id: 'day-5',
    label: 'Fri 11 Dec',
    launchAt: '2026-12-11T15:00:00Z',
    shipped: true,
    posts: [
      {
        title: 'Official Supabase SDKs for Flutter, Swift, Python, Kotlin, Go, and Terraform',
        blog: '/blog/official-supabase-sdks',
      },
      {
        title: 'Realtime Replay is now generally available',
        blog: '/blog/realtime-replay-generally-available',
      },
    ],
    stickers: [
      { file: 'day-5-official-sdk.svg', width: 78, height: 29 },
      { file: 'day-5-go.svg', width: 42, height: 54 },
      { file: 'day-5-cassette.svg', width: 72, height: 43 },
      { file: 'day-5-ga-seal.svg', width: 50, height: 44 },
    ],
  },
]
