import { useParams } from '@tanstack/react-router'

import { InlineLink } from '@/components/ui/InlineLink'

export const TracesPreview = () => {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref }) ?? '_'

  return (
    <div className="space-y-2">
      <p className="text-sm text-foreground-light mb-4">
        Adds a Trace tab to a request's log details, showing the spans the request produced as a
        waterfall. Use it to see which service a request spent its time in.
      </p>

      <div className="space-y-2 mt-4!">
        <p className="text-sm">Enabling this preview will:</p>
        <ul className="list-disc pl-6 text-sm text-foreground-light space-y-1">
          <li>
            Add a Trace tab beside Timeline when you select a request in{' '}
            <InlineLink href={`/project/${ref}/logs`}>Logs</InlineLink>
          </li>
          <li>Show each span's service, duration, and status, nested by parent</li>
          <li>Show a span's attributes when you select it</li>
        </ul>
        <p className="text-sm text-foreground-light">
          Traces are in alpha. A request only has a trace when its logs carry a trace ID, and a
          trace can be incomplete while spans are still being collected.
        </p>
      </div>
    </div>
  )
}
