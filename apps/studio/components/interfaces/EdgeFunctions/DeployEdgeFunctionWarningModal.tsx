import { Admonition } from 'ui-patterns/Admonition'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

interface DeployEdgeFunctionWarningModalProps {
  visible: boolean
  onCancel: () => void
  onConfirm: () => void
  isDeploying: boolean
  unimportedFiles?: string[]
}

export const DeployEdgeFunctionWarningModal = ({
  visible,
  onCancel,
  onConfirm,
  isDeploying,
  unimportedFiles = [],
}: DeployEdgeFunctionWarningModalProps) => {
  const pronoun = unimportedFiles.length === 1 ? 'it' : 'them'

  return (
    <ConfirmationModal
      visible={visible}
      size="medium"
      title="Confirm to deploy updates"
      confirmLabel="Deploy updates"
      confirmLabelLoading="Deploying updates"
      variant="warning"
      loading={isDeploying}
      onCancel={onCancel}
      onConfirm={onConfirm}
    >
      <p className="text-sm text-foreground-light">
        Deploying will immediately update your live Edge Function for this project and cannot be
        rolled back automatically. Are you sure you want to deploy the changes?
      </p>
      {unimportedFiles.length > 0 && (
        <Admonition
          type="warning"
          className="mt-4"
          title={`${unimportedFiles.length === 1 ? 'This file isn’t' : 'These files aren’t'} imported and won’t be deployed`}
        >
          <ul>
            {unimportedFiles.map((name) => (
              <li key={name}>
                <code>{name}</code>
              </li>
            ))}
          </ul>
          <p>{`Import ${pronoun} from your entrypoint file to include ${pronoun}.`}</p>
        </Admonition>
      )}
    </ConfirmationModal>
  )
}
