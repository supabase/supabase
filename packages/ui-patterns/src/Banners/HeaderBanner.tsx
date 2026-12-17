'use client'

import { useReducedMotion } from 'common'
import { XIcon } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Button, cn, CriticalIcon, WarningIcon } from 'ui'

interface HeaderBannerProps {
  variant: 'danger' | 'warning' | 'note'
  title: ReactNode
  description: ReactNode
  onDismiss?: () => void
}

const bannerMotionProps = {
  layout: 'position',
  initial: { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.2, delay: 0.5 },
} as const

const linkStyles =
  '[&_a]:underline [&_a]:underline-offset-2 [&_a]:decoration-tertiary-foreground/80 [&_a]:hover:decoration-foreground [&_a]:hover:text-foreground [&_a]:focus-visible:decoration-foreground [&_a]:focus-visible:text-foreground [&_a]:motion-safe:transition-colors'

const variantStyles = {
  danger: {
    banner: 'bg-destructive-200 border-destructive-400',
    icon: 'text-destructive-200 bg-destructive-600',
  },
  warning: {
    banner: 'bg-warning-200 border-warning-400',
    icon: 'text-warning-200 bg-warning-600',
  },
  note: {
    banner: 'bg-muted/25 border-border',
    icon: 'text-background bg-foreground',
  },
} as const

export const HeaderBanner = ({ variant, title, description, onDismiss }: HeaderBannerProps) => {
  const reduceMotion = useReducedMotion()
  const { banner: bannerStyles, icon: iconStyles } = variantStyles[variant]
  const Icon = variant === 'danger' ? CriticalIcon : WarningIcon

  return (
    <motion.div
      {...(reduceMotion ? {} : bannerMotionProps)}
      className={cn(
        // keyboard focus can arrive before the delayed entrance starts
        'relative border-b overflow-hidden focus-within:h-auto! focus-within:opacity-100!',
        bannerStyles
      )}
    >
      <div className="px-4 py-4 md:py-3 flex items-center md:justify-center">
        <div
          className="absolute inset-0 opacity-[1.6%] dark:opacity-[0.8%]"
          style={{
            background: `repeating-linear-gradient(
              45deg,
              currentColor,
              currentColor 10px,
              transparent 10px,
              transparent 20px
            )`,
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 90%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 90%)',
          }}
        />

        <div
          className={cn(
            'relative items-start md:items-center flex flex-row gap-3 min-w-0',
            onDismiss && 'pr-7 md:px-7'
          )}
        >
          <Icon className={cn('shrink-0 w-5 h-5 md:w-4 md:h-4', iconStyles)} />
          <div className="flex flex-col md:flex-row gap-0.5 md:gap-1.5 text-balance wrap-anywhere min-w-0 flex-1">
            <p className="text-sm text-foreground font-medium">{title}</p>

            <div className="flex flex-row items-center gap-1.5 min-w-0 text-sm">
              <span className="hidden md:inline text-tertiary-foreground">·</span>
              {typeof description === 'string' ? (
                <p className="text-muted-foreground">{description}</p>
              ) : (
                <div className={cn('text-muted-foreground', linkStyles)}>{description}</div>
              )}
            </div>
          </div>
        </div>

        {onDismiss && (
          <Button
            variant="text"
            size="tiny"
            className="opacity-75 z-1 shrink-0 p-0.5 h-auto absolute right-5 md:right-4 top-1/2 -translate-y-1/2"
            onClick={onDismiss}
            aria-label="Dismiss banner"
          >
            <XIcon size={16} className="text-foreground" />
          </Button>
        )}
      </div>
    </motion.div>
  )
}
