import type { UseFormReturn } from 'react-hook-form'

import { AdvancedSettings } from '../DestinationPanel/DestinationForm/AdvancedSettings'
import type { DestinationPanelSchemaType } from '../DestinationPanel/DestinationForm/DestinationForm.schema'
import { PublicationSelection } from '../DestinationPanel/DestinationForm/PublicationSelection'
import { TableCopySelection } from '../DestinationPanel/DestinationForm/TableCopySelection'
import type { DestinationType } from '../DestinationPanel/DestinationPanel.types'

export const PipelineDataSection = ({
  type,
  form,
  clusterId,
  onSelectNewPublication,
  revealInvalidSettings = false,
  showLoadError = true,
}: {
  type: DestinationType
  form: UseFormReturn<DestinationPanelSchemaType>
  clusterId?: string
  onSelectNewPublication: () => void
  revealInvalidSettings?: boolean
  showLoadError?: boolean
}) => (
  <section aria-label="Data">
    <div className="p-5 flex flex-col gap-y-6">
      <h3 className="font-sans text-sm font-medium text-foreground">Data</h3>
      <div className="flex flex-col gap-y-4">
        <PublicationSelection
          form={form}
          clusterId={clusterId}
          onSelectNewPublication={onSelectNewPublication}
          showLoadError={showLoadError}
        />
        <TableCopySelection
          form={form}
          isEditing={false}
          clusterId={clusterId}
          showLoadError={showLoadError}
        />
      </div>
    </div>
    <AdvancedSettings
      type={type}
      form={form}
      group="data"
      clusterId={clusterId}
      revealInvalidSettings={revealInvalidSettings}
      showLoadError={showLoadError}
    />
  </section>
)
