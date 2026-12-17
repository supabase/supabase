import { type PropsWithChildren } from 'react'
import { Button, type ButtonProps } from 'ui'

import { InlineLinkClassName } from '@/components/ui/InlineLink'
import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { useOpenLogsQuery } from '@/hooks/analytics/useOpenLogsQuery'

interface OpenLogsQueryProps {
  sql: string
  timeRange?: TimeRange
}

/** Render only behind `useCanOpenLogsQuery`. */
export const OpenLogsQueryButton = ({
  sql,
  timeRange,
  ...props
}: OpenLogsQueryProps & Omit<ButtonProps, 'onClick'>) => {
  const { openLogsQuery } = useOpenLogsQuery()
  return <Button {...props} onClick={() => openLogsQuery({ sql, timeRange })} />
}

/** For a link inside a sentence. Render only behind `useCanOpenLogsQuery`. */
export const OpenLogsQueryInlineLink = ({
  sql,
  timeRange,
  children,
}: PropsWithChildren<OpenLogsQueryProps>) => {
  const { openLogsQuery } = useOpenLogsQuery()
  return (
    <button
      type="button"
      tabIndex={0}
      className={InlineLinkClassName}
      onClick={() => openLogsQuery({ sql, timeRange })}
    >
      {children}
    </button>
  )
}
