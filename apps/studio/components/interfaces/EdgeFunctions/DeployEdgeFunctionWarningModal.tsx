import { Admonition } from 'ui-patterns/Admonition'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

interface DeployEdgeFunctionWarningModalProps {
  visible: boolean
  onCancel: () => void
  onConfirm: () => void
  isDeploying: boolean
  /** The file that must import the files listed in `unimportedFiles` */
  entrypointFileName: string
  unimportedFiles?: string[]
}

export const DeployEdgeFunctionWarningModal = ({
  visible,
  onCancel,
  onConfirm,
  isDeploying,
  entrypointFileName,
  unimportedFiles = [],
}: DeployEdgeFunctionWarningModalProps) => {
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
      {unimportedFiles.length === 1 && (
        <Admonition type="note" className="mt-4">
          <p>
            <code>{entrypointFileName}</code> must import <code>{unimportedFiles[0]}</code> for it
            to be deployed with your Edge Function. You can still deploy without it.
          </p>
        </Admonition>
      )}
      {unimportedFiles.length > 1 && (
        <Admonition type="note" className="mt-4">
          <p>
            The following files are missing imports in <code>{entrypointFileName}</code>, so they
            won’t be deployed:
          </p>
          <ul>
            {unimportedFiles.map((name) => (
              <li key={name}>
                <code>{name}</code>
              </li>
            ))}
          </ul>
          <p>
            Add <code>import</code> statements for your files to deploy them with your Edge
            Function. You can still deploy without them.
          </p>
        </Admonition>
      )}
    </ConfirmationModal>
  )
}
