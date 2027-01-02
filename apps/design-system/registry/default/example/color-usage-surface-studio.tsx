'use client'

import { Check, Database } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Badge, Button, Card, CardContent, cn, copyToClipboard } from 'ui'

const page = 'bg-background'
const card = 'bg-card'
const inset = 'bg-muted'

type Surface = typeof page | typeof card | typeof inset

export default function StudioSurfaces() {
  const [hovered, setHovered] = useState<Surface>()
  const [focused, setFocused] = useState<Surface>()
  const [copied, setCopied] = useState<Surface>()
  const copiedTimeout = useRef<number>(undefined)
  const selected = copied ?? hovered ?? focused

  function copyButton(surface: Surface, label: string) {
    return (
      <Button
        variant="text"
        className="absolute inset-0 size-full cursor-copy rounded-md border-0 p-0 hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-inset focus-visible:ring-offset-0"
        onPointerEnter={(event) => {
          if (event.pointerType === 'touch') return
          // update before paint so the inset does not flash when the pointer crosses the card edge
          flushSync(() => {
            setHovered(surface)
            setCopied(undefined)
          })
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'touch') return
          setHovered(undefined)
          setCopied(undefined)
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) {
            setHovered(undefined)
            setFocused(surface)
          }
        }}
        onBlur={() => {
          setFocused(undefined)
          setCopied(undefined)
        }}
        onClick={({ currentTarget, nativeEvent }) => {
          const touch = nativeEvent instanceof PointerEvent && nativeEvent.pointerType === 'touch'
          copyToClipboard(surface, () => {
            if (!touch && !currentTarget.matches(':hover, :focus-visible')) return
            setCopied(surface)
            window.clearTimeout(copiedTimeout.current)
            copiedTimeout.current = window.setTimeout(() => setCopied(undefined), 1500)
          })
        }}
      >
        <span className="sr-only">
          Copy {label} class {surface}
        </span>
      </Button>
    )
  }

  return (
    <div className={cn('relative flex w-full justify-center px-6 py-14', page)}>
      {copyButton(page, 'page')}
      <Card className={cn('relative w-full max-w-sm', card, selected === page && 'opacity-45')}>
        <CardContent className="space-y-4">
          {copyButton(card, 'card')}
          <div
            className={cn(
              'pointer-events-none flex items-center gap-2 text-sm font-medium',
              selected === inset && 'opacity-45'
            )}
          >
            <Database aria-hidden="true" size={16} className="shrink-0" />
            Database backups
          </div>
          <div
            className={cn(
              'relative flex flex-col gap-1 rounded-md p-3',
              inset,
              selected === card && 'opacity-45'
            )}
          >
            {copyButton(inset, 'inset')}
            <span className="text-xs">Last successful backup</span>
            <time className="text-sm" dateTime="2026-03-16T08:30:00Z">
              16 Mar 2026, 08:30 UTC
            </time>
          </div>
        </CardContent>
      </Card>

      {selected && (
        <Badge
          className={cn(
            'pointer-events-none absolute bottom-3.5 h-7 gap-2 px-3 font-mono text-xs font-normal tracking-normal normal-case text-foreground',
            selected
          )}
        >
          {copied === selected ? (
            <Check aria-hidden="true" size={14} />
          ) : (
            <span
              aria-hidden="true"
              className="size-3.5 overflow-hidden rounded border border-input bg-card"
            >
              <span className={cn('block size-full', selected)} />
            </span>
          )}
          {selected}
        </Badge>
      )}
      <span className="sr-only" role="status">
        {copied && `Copied ${copied}`}
      </span>
    </div>
  )
}
