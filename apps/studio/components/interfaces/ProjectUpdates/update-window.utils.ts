export const maintenanceMinutes = 180
export const backupStart = 120
export const backupEnd = 150

export function timeToMinutes(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

export function formatMinutes(minutes: number) {
  const wrapped = minutes % 1440
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`
}

export function overlapsBackup(time: string) {
  const start = timeToMinutes(time)
  const end = start + maintenanceMinutes
  return [0, 1440].some((day) => start < backupEnd + day && end > backupStart + day)
}

export function nextAvailableStart(time: string) {
  let start = timeToMinutes(time)
  while (overlapsBackup(formatMinutes(start))) start += 30
  return formatMinutes(start)
}

export function isInWeeklyWindow(
  day: number,
  time: string,
  schedule: { day: number; start: string }
) {
  const elapsed =
    (day * 1440 +
      timeToMinutes(time) -
      schedule.day * 1440 -
      timeToMinutes(schedule.start) +
      10080) %
    10080
  return elapsed < maintenanceMinutes
}
