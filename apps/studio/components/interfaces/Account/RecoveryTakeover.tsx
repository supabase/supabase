import type { PropsWithChildren } from 'react'
import { Dialog, DialogContent, DialogTitle } from 'ui'

export const RecoveryTakeover = ({
  children,
  restoreFocusTo,
  title = 'Secure your account',
  onDismiss,
}: PropsWithChildren<{
  restoreFocusTo: HTMLElement | null
  title?: string
  onDismiss?: () => void
}>) => {
  return (
    <Dialog open>
      <DialogContent
        hideClose
        aria-label={title}
        aria-describedby={undefined}
        className="w-full max-w-none sm:max-w-none md:max-w-none border-0 rounded-none sm:rounded-none shadow-none outline-none data-[state=open]:animate-none data-[state=closed]:animate-none"
        dialogOverlayProps={{
          className:
            'block p-0 bg-studio backdrop-blur-none motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0 duration-100 ease-enter motion-reduce:animate-none',
        }}
        onKeyDown={(event) => event.stopPropagation()}
        onKeyUp={(event) => event.stopPropagation()}
        onEscapeKeyDown={(event) => {
          event.preventDefault()
          onDismiss?.()
        }}
        onInteractOutside={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          event.currentTarget instanceof HTMLElement && event.currentTarget.focus()
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (restoreFocusTo?.isConnected) restoreFocusTo.focus()
        }}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <div className="motion-safe:animate-in fade-in-0 duration-250 delay-100 fill-mode-both ease-enter motion-reduce:animate-none">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
