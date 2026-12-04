import { ConfirmFooter } from '@/components/ui/AIAssistantPanel/Confirm'
import { useUiAgentHighlightSnapshot } from '@/lib/ui-agent/ui-agent-highlight-state'

/**
 * The same approval the page shows at the control, in the chat where the person is reading what
 * the Assistant does. Answering here or on the page settles the one request.
 */
export const UiAgentConfirmCard = () => {
  const { confirm } = useUiAgentHighlightSnapshot()
  if (!confirm) return null

  return (
    <ConfirmFooter
      className="mx-0 mt-4 rounded-md border"
      message={`The Assistant wants to ${confirm.message}.`}
      confirmLabel="Allow"
      onCancel={() => confirm.resolve(false)}
      onConfirm={() => confirm.resolve(true)}
    />
  )
}
