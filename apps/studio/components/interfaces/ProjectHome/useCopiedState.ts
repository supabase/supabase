import { useEffect, useState } from 'react'

const COPIED_FEEDBACK_MS = 2000

/** Tracks the brief "copied" confirmation a copy button shows after a successful copy. */
export function useCopiedState() {
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (!isCopied) return
    const timer = setTimeout(() => setIsCopied(false), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [isCopied])

  return { isCopied, markCopied: () => setIsCopied(true) }
}
