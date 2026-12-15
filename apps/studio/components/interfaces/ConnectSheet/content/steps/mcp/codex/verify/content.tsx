import { CodeBlock } from 'ui-patterns/CodeBlock'

import type { StepContentProps } from '@/components/interfaces/ConnectSheet/Connect.types'
import { useTrackConnectCopy } from '@/components/interfaces/ConnectSheet/useTrackConnectCopy'

function CodexVerifyContent({ state }: StepContentProps) {
  const trackCopy = useTrackConnectCopy(state)

  return (
    <div className="space-y-2">
      <CodeBlock
        className="[&_code]:text-foreground"
        value="/mcp"
        hideLineNumbers
        language="bash"
        onCopyCallback={() => trackCopy('Command Line')}
      />
      <p className="text-sm text-foreground-lighter">
        Run this inside Codex to verify authentication.
      </p>
    </div>
  )
}

export default CodexVerifyContent
