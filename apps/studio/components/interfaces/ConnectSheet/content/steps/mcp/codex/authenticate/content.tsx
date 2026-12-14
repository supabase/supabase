import { CodeBlock } from 'ui-patterns/CodeBlock'

import type { StepContentProps } from '@/components/interfaces/ConnectSheet/Connect.types'
import { useTrackConnectCopy } from '@/components/interfaces/ConnectSheet/useTrackConnectCopy'

function CodexAuthenticateContent({ state }: StepContentProps) {
  const trackCopy = useTrackConnectCopy(state)
  const command = 'codex mcp login supabase'

  return (
    <CodeBlock
      className="[&_code]:text-foreground"
      value={command}
      hideLineNumbers
      language="bash"
      onCopyCallback={() => trackCopy('Command Line')}
    />
  )
}

export default CodexAuthenticateContent
