import { AnimatePresence, motion } from 'motion/react'
import type { PropsWithChildren, ReactNode } from 'react'

interface FloatingActionBarProps {
  visible: boolean
  status: ReactNode
}

export const FloatingActionBar = ({
  children,
  status,
  visible,
}: PropsWithChildren<FloatingActionBarProps>) => {
  // Keep the horizontal position in the content layout so it follows sidebar resizing.
  return (
    <div className="flex justify-center">
      <AnimatePresence>
        {visible && (
          <div className="fixed bottom-12 z-50">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.4 }}
            >
              <div className="flex items-center gap-x-4 rounded-lg border bg-surface-100 py-2 pr-2 pl-4 shadow-lg sm:gap-x-12">
                <p className="max-w-40 truncate text-xs text-foreground-light">{status}</p>
                <div className="flex shrink-0 items-center gap-x-2">{children}</div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
