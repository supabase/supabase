import { CodeBlock } from 'ui-patterns/CodeBlock'

import { INSTALL_COMMANDS } from '@/components/interfaces/ConnectSheet/connect.schema'
import type { StepContentProps } from '@/components/interfaces/ConnectSheet/Connect.types'
import { useTrackConnectCopy } from '@/components/interfaces/ConnectSheet/useTrackConnectCopy'

const command = [
  INSTALL_COMMANDS.supabasedotnet,
  'dotnet add package Supabase.Extensions.DependencyInjection',
].join('\n')

const InstallContent = ({ state }: StepContentProps) => {
  const trackCopy = useTrackConnectCopy(state)

  return (
    <CodeBlock
      className="[&_code]:text-foreground"
      value={command}
      hideLineNumbers
      language="bash"
      onCopyCallback={() => trackCopy('Install command')}
    >
      {command}
    </CodeBlock>
  )
}

// Used as a dynamic import
export default InstallContent
