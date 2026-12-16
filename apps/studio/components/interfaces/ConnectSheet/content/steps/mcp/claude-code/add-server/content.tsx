import { CodeBlock } from 'ui-patterns/CodeBlock'

import type { StepContentProps } from '@/components/interfaces/ConnectSheet/Connect.types'
import { useMcpUrl } from '@/components/interfaces/ConnectSheet/useMcpUrl'
import { useTrackConnectCopy } from '@/components/interfaces/ConnectSheet/useTrackConnectCopy'

function ClaudeAddServerContent({ state, projectKeys }: StepContentProps) {
  const trackCopy = useTrackConnectCopy(state)
  const mcpUrl = useMcpUrl(state, projectKeys)
  const command = `claude mcp add --scope project --transport http supabase "${mcpUrl}"`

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

export default ClaudeAddServerContent
