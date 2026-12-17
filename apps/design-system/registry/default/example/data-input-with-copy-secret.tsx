import { TooltipProvider } from 'ui'
import { CodeCopyButton } from 'ui-patterns/CodeBlock/CodeBlockControls'
import { Input } from 'ui-patterns/DataInputs/Input'

export default function DataInputWithCopySecret() {
  const actualValue = 'sb_secret_1234567890'
  const maskedValue = 'sb_secret_123•••••••'

  return (
    <TooltipProvider>
      <Input
        aria-label="Masked API key"
        containerClassName="w-full max-w-sm"
        readOnly
        value={maskedValue}
        actions={
          <CodeCopyButton
            content={actualValue}
            label="Copy full API key"
            copiedLabel="Full API key copied"
          />
        }
      />
    </TooltipProvider>
  )
}
