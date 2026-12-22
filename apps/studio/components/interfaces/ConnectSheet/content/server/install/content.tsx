import { Tabs, TabsContent, TabsList, TabsTrigger } from 'ui'

import { useTrackConnectCopy } from '@/components/interfaces/ConnectSheet/useTrackConnectCopy'
import CopyButton from '@/components/ui/CopyButton'

const INSTALL_OPTIONS = [
  { name: 'npm', command: 'npm install @supabase/server' },
  { name: 'pnpm', command: 'pnpm add @supabase/server' },
  { name: 'bun', command: 'bun add @supabase/server' },
  { name: 'Deno', command: 'import { withSupabase } from "npm:@supabase/server"' },
]

function ServerInstallContent() {
  const trackCopy = useTrackConnectCopy({ mode: 'server' })

  return (
    <div className="flex flex-col gap-y-2">
      <Tabs defaultValue="npm" className="overflow-hidden rounded-lg border">
        <TabsList className="gap-5 border-0 border-b bg-surface-75 px-4">
          {INSTALL_OPTIONS.map((option) => (
            <TabsTrigger
              key={option.name}
              value={option.name}
              className="px-0 py-2.5 text-xs data-[state=active]:bg-transparent"
            >
              {option.name}
            </TabsTrigger>
          ))}
        </TabsList>
        {INSTALL_OPTIONS.map((option) => (
          <TabsContent
            key={option.name}
            value={option.name}
            className="m-0 data-[state=inactive]:hidden"
          >
            <div className="flex items-center gap-x-2 bg-surface-75 py-3 pl-4 pr-2">
              <code
                data-code-style="plain"
                className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm text-foreground"
              >
                {option.command}
              </code>
              <CopyButton
                variant="default"
                size="tiny"
                iconOnly
                text={option.command}
                aria-label={`Copy ${option.name} command`}
                onCopied={() => trackCopy('Install command')}
              />
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <p className="text-sm text-foreground-lighter">
        On Edge Functions you can import it directly, no install needed.
      </p>
    </div>
  )
}

export default ServerInstallContent
