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

export function isAvailableStart(time: string, minimumStart = 0) {
  return timeToMinutes(time) >= minimumStart && !overlapsBackup(time)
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

export function getWeeklyWindowSegments(schedule: { day: number; start: string }) {
  const start = schedule.day * 1440 + timeToMinutes(schedule.start)
  const duration = Math.min(maintenanceMinutes, 10080 - start)
  const segments = [{ start, duration }]
  if (duration < maintenanceMinutes)
    segments.push({ start: 0, duration: maintenanceMinutes - duration })
  return segments
}

export function getDayWindowSegments(schedule: { day: number; start: string }, day: number) {
  const dayStart = day * 1440
  return getWeeklyWindowSegments(schedule).flatMap((segment) => {
    const start = Math.max(segment.start, dayStart)
    const end = Math.min(segment.start + segment.duration, dayStart + 1440)
    return end > start ? [{ start: start - dayStart, duration: end - start }] : []
  })
}

export function getSharedWindowDay(schedules: { day: number; start: string }[]) {
  const first = schedules[0]
  if (!first) return undefined
  return schedules.every(
    (schedule) =>
      schedule.day === first.day && timeToMinutes(schedule.start) + maintenanceMinutes <= 1440
  )
    ? first.day
    : undefined
}
