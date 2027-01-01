function formatOtpExpiry(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)

  return [
    minutes > 0 ? `${minutes} minute${minutes > 1 ? 's' : ''}` : '',
    seconds > 0 ? `${seconds} second${seconds > 1 ? 's' : ''}` : '',
  ]
    .filter(Boolean)
    .join(' and ')
}

/** Returns undefined when the expiry is unknown or 0, so that no blank duration is shown. */
export function getOtpExpiryMessage(subject: string, expirySeconds?: number) {
  return expirySeconds ? `${subject} is valid for ${formatOtpExpiry(expirySeconds)}` : undefined
}
