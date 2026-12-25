export function formatOtpExpiry(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)

  return [
    minutes > 0 ? `${minutes} minute${minutes > 1 ? 's' : ''}` : '',
    seconds > 0 ? `${seconds} second${seconds > 1 ? 's' : ''}` : '',
  ]
    .filter(Boolean)
    .join(' and ')
}
