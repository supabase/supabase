import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'

dayjs.extend(utc)

/**
 * Formats a blog date as an RFC 822 `pubDate` in UTC.
 *
 * Date-only frontmatter values are treated as UTC midnight so builds are
 * deterministic regardless of the machine's timezone.
 *
 * @param {string | number | Date | import('dayjs').Dayjs} input
 * @param {{ startOfDay?: boolean }} [options]
 */
export function formatRssDate(input, { startOfDay = false } = {}) {
  let date = dayjs.utc(input)
  if (startOfDay) date = date.startOf('day')
  return date.format('ddd, DD MMM YYYY HH:mm:ss ZZ')
}
