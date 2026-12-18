import { CodeBlock } from 'ui-patterns/CodeBlock'

import type { StepContentProps } from '@/components/interfaces/ConnectSheet/Connect.types'
import { useTrackConnectCopy } from '@/components/interfaces/ConnectSheet/useTrackConnectCopy'

function ClaudeAuthenticateContent({ state }: StepContentProps) {
  const trackCopy = useTrackConnectCopy(state)

  return (
    <div className="space-y-2">
      <CodeBlock
        className="[&_code]:text-foreground"
        value="claude /mcp"
        hideLineNumbers
        language="bash"
        onCopyCallback={() => trackCopy('Command Line')}
      />
      <p className="text-sm text-foreground-lighter">
        Select the <code>supabase</code> server, then <code>Authenticate</code> to begin the flow.
      </p>
    </div>
  )
}

export default ClaudeAuthenticateContent
