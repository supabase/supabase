'use client'

import { useReducedMotion } from 'common'
import { XIcon } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Button, cn, CriticalIcon, InfoIcon, WarningIcon } from 'ui'

interface BannerProps {
  variant: 'danger' | 'warning' | 'note'
  title: ReactNode
  description: ReactNode
  onDismiss?: () => void
}

const variantStyles = {
  danger: {
    banner: 'bg-destructive-200 border-destructive-400',
    icon: 'text-destructive-200 bg-destructive-600',
    Icon: CriticalIcon,
  },
  warning: {
    banner: 'bg-warning-200 border-warning-400',
    icon: 'text-warning-200 bg-warning-600',
    Icon: WarningIcon,
  },
  note: {
    banner: 'bg-muted/25 border-border',
    icon: 'text-background bg-foreground',
    Icon: InfoIcon,
  },
} as const

export const Banner = ({ variant, title, description, onDismiss }: BannerProps) => {
  const reduceMotion = useReducedMotion()
  const { banner: bannerStyles, icon: iconStyles, Icon } = variantStyles[variant]
  const Description = typeof description === 'string' ? 'p' : 'div'

  return (
    <motion.div
      animate={{ height: 'auto', opacity: 1 }}
      {...(reduceMotion
        ? { initial: false, transition: { duration: 0 } }
        : {
            layout: 'position',
            initial: { height: 0, opacity: 0 },
            exit: { height: 0, opacity: 0 },
            transition: { duration: 0.2, delay: 0.5 },
          })}
      className={cn(
        'relative border-b overflow-hidden',
        'motion-reduce:h-auto! motion-reduce:opacity-100! focus-within:h-auto! focus-within:opacity-100!',
        bannerStyles
      )}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center p-3">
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

        <div className="relative col-start-2 flex min-w-0 items-start gap-1">
          <Icon className={cn('mt-0.5 size-4 shrink-0', iconStyles)} />
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-5 gap-y-0.5 overflow-x-clip px-1 text-sm wrap-anywhere">
            <p className="text-foreground font-medium">{title}</p>
            <Description className="relative text-muted-foreground [&_a]:underline [&_a]:underline-offset-2 [&_a]:decoration-tertiary-foreground/80 [&_a]:hover:decoration-foreground [&_a]:hover:text-foreground [&_a]:focus-visible:decoration-foreground [&_a]:focus-visible:text-foreground [&_a]:motion-safe:transition-colors">
              <span
                aria-hidden="true"
                className="absolute -start-5 top-0 w-5 text-center text-tertiary-foreground"
              >
                ·
              </span>
              {description}
            </Description>
          </div>
        </div>

        {onDismiss && (
          <Button
            variant="text"
            size="tiny"
            className="z-1 ml-1 h-auto justify-self-end p-0.5 opacity-75"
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
