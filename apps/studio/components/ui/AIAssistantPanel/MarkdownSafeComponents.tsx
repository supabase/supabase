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

import { defaultUrlTransform, getFirstPartyLink } from './Message.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'

const LINK_CLASSNAME = cn(
  'm-0! text-foreground cursor-pointer transition',
  'underline underline-offset-2 decoration-foreground-muted hover:decoration-foreground-lighter'
)

export const Hyperlink = memo(({ href, children }: { href?: string; children?: ReactNode }) => {
  const safeUrl = defaultUrlTransform(href ?? '')
  const isSafeUrl = safeUrl.length > 0

  if (!isSafeUrl) {
    return <span className="text-foreground">{children}</span>
  }

  // Links to Supabase's own site are trusted, so they skip the confirmation dialog.
  const firstPartyLink = getFirstPartyLink(safeUrl)

  if (firstPartyLink?.kind === 'dashboard') {
    return (
      <DynamicLink href={firstPartyLink.href} className={LINK_CLASSNAME}>
        {children}
      </DynamicLink>
    )
  }

  if (firstPartyLink) {
    return (
      <a
        href={firstPartyLink.href}
        target="_blank"
        rel="noreferrer noopener"
        className={LINK_CLASSNAME}
      >
        {children}
      </a>
    )
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <span className={LINK_CLASSNAME}>{children}</span>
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
