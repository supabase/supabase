export const scheduleCutoffMinutes = 10

export function isInsideScheduleCutoff(scheduledTime: string, now: number) {
  return Date.parse(scheduledTime) - now <= scheduleCutoffMinutes * 60 * 1000
}
