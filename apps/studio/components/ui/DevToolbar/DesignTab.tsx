import { useDevToolbar } from 'dev-tools'
import { CopyIcon, RotateCcwIcon } from 'lucide-react'
import { Button, Label, Switch } from 'ui'
import { useSnapshot } from 'valtio'

import { designPanelState, setDesignPanelOpen } from './DesignPanel.state'
import {
  copyDesignOverridesAsCss,
  designOverridesState,
  resetAllDesignOverrides,
} from './DesignTab.state'
import { countAllOverrides } from './DesignTab.utils'
import { pluralize } from '@/lib/helpers'

const SWITCH_ID = 'dev-toolbar-design-panel-switch'

export const DesignTab = () => {
  const { setIsOpen: setIsToolbarOpen } = useDevToolbar()
  const { isOpen } = useSnapshot(designPanelState)
  const { overrides } = useSnapshot(designOverridesState)
  const overrideCount = countAllOverrides(overrides)

  const handleTogglePanel = (checked: boolean) => {
    setDesignPanelOpen(checked)
    // The panel is meant to be used with the toolbar out of the way.
    if (checked) setIsToolbarOpen(false)
  }

  return (
    <div className="flex max-w-3xl flex-col gap-y-6 p-6">
      <div className="flex items-start justify-between gap-6">
        <div className="flex flex-col gap-y-1">
          <Label htmlFor={SWITCH_ID}>Design panel</Label>
          <p className="text-sm text-foreground-light">
            A floating panel with live controls for colors, typography, spacing and radius. It stays
            open when the toolbar is closed: drag it by its header, double-click the header to
            collapse it, and resize it from the bottom-right corner.
          </p>
        </div>
        <Switch
          id={SWITCH_ID}
          aria-label="Design panel visibility"
          checked={isOpen}
          onCheckedChange={handleTogglePanel}
        />
      </div>

      <div className="flex items-center justify-between gap-6 border-t pt-6">
        <p className="text-sm text-foreground-light">
          {overrideCount > 0
            ? `${overrideCount} ${pluralize(overrideCount, 'token')} overridden. Overrides stay applied after reloads and while the panel is closed.`
            : 'No tokens overridden.'}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="default"
            icon={<CopyIcon />}
            disabled={overrideCount === 0}
            onClick={copyDesignOverridesAsCss}
          >
            Copy CSS
          </Button>
          <Button
            variant="default"
            icon={<RotateCcwIcon />}
            disabled={overrideCount === 0}
            onClick={resetAllDesignOverrides}
          >
            Reset all
          </Button>
        </div>
      </div>
    </div>
  )
}
