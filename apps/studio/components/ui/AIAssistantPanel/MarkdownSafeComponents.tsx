import { useHydrated } from '@tanstack/react-router'
import { memo, type JSX, type ReactNode } from 'react'
import {
  Button,
  cn,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogTitle,
  DialogTrigger,
} from 'ui'

import { classifyAssistantLink, defaultUrlTransform, type AssistantLink } from './Message.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { BASE_PATH } from '@/lib/constants'

const LINK_CLASSNAME = cn(
  'm-0! text-foreground cursor-pointer transition-colors',
  'underline underline-offset-2 decoration-foreground-muted hover:decoration-foreground-lighter'
)

// `window` is unavailable on the server, so the origin is only read once hydrated.
function useStudioOrigin(): string | undefined {
  const isHydrated = useHydrated()
  return isHydrated ? window.location.origin : undefined
}

/**
 * This Studio's base URL with a trailing slash, so relative links resolve under the base path.
 * Undefined until hydrated.
 */
export function useStudioBaseUrl(): string | undefined {
  const origin = useStudioOrigin()
  return origin === undefined ? undefined : `${origin}${BASE_PATH}/`
}

export const Hyperlink = memo(({ href, children }: { href?: string; children?: ReactNode }) => {
  const origin = useStudioOrigin()
  const safeUrl = defaultUrlTransform(href ?? '')
  const isSafeUrl = safeUrl.length > 0

  if (!isSafeUrl) {
    return <span className="text-foreground">{children}</span>
  }

  const link: AssistantLink =
    origin === undefined
      ? { kind: 'external' }
      : classifyAssistantLink(safeUrl, { origin, basePath: BASE_PATH })

  if (link.kind === 'in-app') {
    return (
      <DynamicLink href={link.href} className={LINK_CLASSNAME}>
        {children}
      </DynamicLink>
    )
  }

  if (link.kind === 'trusted') {
    return (
      <a href={link.href} target="_blank" rel="noreferrer noopener" className={LINK_CLASSNAME}>
        {children}
      </a>
    )
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          tabIndex={0}
          className={cn(LINK_CLASSNAME, 'inline text-left focus-ring')}
        >
          {children}
        </button>
      </DialogTrigger>
      <DialogContent size="small">
        <DialogHeader className="border-b">
          <DialogTitle>Verify the link before navigating</DialogTitle>
        </DialogHeader>

        <DialogSection className="flex flex-col">
          <p className="text-sm text-foreground-light">
            This link will take you to the following URL:
          </p>
          <p className="text-sm text-foreground">{safeUrl}</p>
          <p className="text-sm text-foreground-light mt-2">Are you sure you want to head there?</p>
        </DialogSection>

        <DialogFooter>
          <DialogClose asChild>
            <Button className="opacity-100">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button asChild variant="primary" className="opacity-100">
              <a href={safeUrl} target="_blank" rel="noreferrer noopener">
                Head to link
              </a>
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
})
Hyperlink.displayName = 'Hyperlink'

// Model-authored image URLs are shown as text so that rendering never fetches them.
export const MarkdownImagePlaceholder = ({ src }: JSX.IntrinsicElements['img']) => (
  <span className="text-foreground-light font-mono">[Image: {src?.toString()}]</span>
)
