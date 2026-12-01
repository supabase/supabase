import { CodeBlock } from 'ui-patterns/CodeBlock'

import type { StepContentProps } from '@/components/interfaces/ConnectSheet/Connect.types'
import { useMcpUrl } from '@/components/interfaces/ConnectSheet/useMcpUrl'
import { useTrack } from '@/lib/telemetry/track'

function ClaudeAddServerContent({ state, projectKeys }: StepContentProps) {
  const track = useTrack()
  const mcpUrl = useMcpUrl(state, projectKeys)
  const command = `claude mcp add --scope project --transport http supabase "${mcpUrl}"`

  return (
    <CodeBlock
      className="[&_code]:text-foreground"
      value={command}
      hideLineNumbers
      language="bash"
      onCopyCallback={() =>
        track('connection_string_copied', {
          connectionTab: 'MCP',
          selectedItem: 'Claude Code',
          connectionType: 'Command Line',
          source: 'studio',
        })
      }
    />
  )
}

export default ClaudeAddServerContent
