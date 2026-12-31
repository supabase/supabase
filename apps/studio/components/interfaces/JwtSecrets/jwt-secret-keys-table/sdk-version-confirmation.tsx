import { ChevronRightIcon } from 'lucide-react'
import {
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'

import type { JWTAlgorithm } from '@/data/jwt-signing-keys/jwt-signing-keys-query'

const MINIMUM_SDK_VERSIONS = [
  { sdk: 'supabase-js', version: '2.121.0' },
  { sdk: 'supabase-csharp', version: '8.19.0' },
  { sdk: 'supabase-py', version: '2.34.3' },
  { sdk: 'supabase-swift', version: '2.55.9' },
  { sdk: 'supabase-flutter', version: '2.18.6' },
  { sdk: 'supabase-kt', version: '4.0.0-alpha-2' },
]

export function SdkVersionConfirmation({
  algorithm,
  isConfirmed,
  onConfirmedChange,
}: {
  algorithm: JWTAlgorithm
  isConfirmed: boolean
  onConfirmedChange: (isConfirmed: boolean) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="understands-sdk-versions" className="flex items-start gap-4">
        <Checkbox
          id="understands-sdk-versions"
          className="mt-0.5"
          checked={isConfirmed}
          onCheckedChange={(value) => onConfirmedChange(!!value)}
        />
        <span className="text-sm text-foreground-light">
          All Supabase SDKs used by my applications are on versions that support {algorithm}.
        </span>
      </Label>

      <Collapsible className="pl-8">
        <CollapsibleTrigger className="group flex items-center gap-1 text-sm text-foreground-light hover:text-foreground">
          <ChevronRightIcon
            aria-hidden
            className="size-4 transition-transform group-data-[state=open]:rotate-90"
          />
          Minimum versions
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Table containerProps={{ className: 'mt-2 rounded-md border' }}>
            <TableHeader>
              <TableRow>
                <TableHead className="h-8">SDK</TableHead>
                <TableHead className="h-8">Version</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MINIMUM_SDK_VERSIONS.map(({ sdk, version }) => (
                <TableRow key={sdk}>
                  <TableCell className="py-1.5">{sdk}</TableCell>
                  <TableCell className="py-1.5 font-mono">{version}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="mt-2 text-sm text-foreground-lighter">
            supabase-kt 4.0.0-alpha-2 is a pre-release. No 3.x version supports {algorithm}.
          </p>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
