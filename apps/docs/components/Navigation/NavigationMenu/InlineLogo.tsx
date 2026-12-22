import { useId } from 'react'
import { cn } from 'ui'

import darkLogo from '~/public/supabase-dark.svg?raw'
import lightLogo from '~/public/supabase-light.svg?raw'

interface InlineLogoProps {
  className?: string
}

interface LogoVariantProps {
  svg: string
  idPrefix: string
  className: string
  isLabelled?: boolean
}

// ids are document-wide and a gradient inside a display:none svg does not paint,
// so each copy needs its own ids for the visible one to find its gradients
const withUniqueIds = (svg: string, prefix: string) =>
  svg.replace(/paint(\d+)_linear/g, `${prefix}-paint$1`)

const LogoVariant = ({ svg, idPrefix, className, isLabelled }: LogoVariantProps) => (
  <span
    {...(isLabelled ? { role: 'img', 'aria-label': 'Supabase wordmark' } : { 'aria-hidden': true })}
    className={cn('shrink-0 [&>svg]:size-full', className)}
    dangerouslySetInnerHTML={{ __html: withUniqueIds(svg, idPrefix) }}
  />
)

/**
 * The Supabase wordmark with its svg in the svg, so there is no image to load and the theme
 * attribute on <html> decides which of the two copies shows. The svg is the repo's own files.
 */
export const InlineLogo = ({ className }: InlineLogoProps) => {
  const id = useId()

  return (
    <>
      <LogoVariant
        svg={lightLogo}
        idPrefix={`${id}-light`}
        className={cn('block h-[18px] w-24 dark:hidden', className)}
        isLabelled
      />
      <LogoVariant
        svg={darkLogo}
        idPrefix={`${id}-dark`}
        className={cn('hidden h-[18px] w-24 dark:block', className)}
      />
    </>
  )
}
