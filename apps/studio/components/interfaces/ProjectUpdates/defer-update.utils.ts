import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

import { maintenanceMinutes, overlapsBackup } from './update-window.utils'

dayjs.extend(utc)

export function getDefaultDeferredTime(scheduledTime: string) {
  const slotMs = 30 * 60 * 1000
  const earliest = dayjs
    .utc(scheduledTime)
    .add(maintenanceMinutes + 30, 'minute')
    .valueOf()
  let candidate = dayjs.utc(Math.ceil(earliest / slotMs) * slotMs)
  while (overlapsBackup(candidate.format('HH:mm'))) candidate = candidate.add(30, 'minute')
  return candidate.toISOString()
}
