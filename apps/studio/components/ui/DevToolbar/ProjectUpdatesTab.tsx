import { useParams } from 'common'
import {
  Button,
  Checkbox,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'

import {
  historyOptions,
  isUpdateScenario,
  scenarios,
  scheduleChangeModes,
  useUpdateDismissals,
  useUpdatePreview,
} from '@/components/interfaces/ProjectUpdates/preview'

export function ProjectUpdatesTab() {
  const { ref } = useParams()

  if (!ref) {
    return <p className="p-6 text-sm text-foreground-light">Open a project to preview updates.</p>
  }

  return <ProjectUpdateControls projectRef={ref} />
}

function ProjectUpdateControls({ projectRef }: { projectRef: string }) {
  const preview = useUpdatePreview(projectRef)
  const [dismissed, setDismissed, { isSuccess }] = useUpdateDismissals()
  const dismissalPrefix = `${projectRef}:`
  const hasDismissed = dismissed.some((key) => key.startsWith(dismissalPrefix))
  const restoreBanners = () =>
    setDismissed((keys) => keys.filter((key) => !key.startsWith(dismissalPrefix)))

  return (
    <div className="max-w-sm space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="update-preview-scenario">Update state</Label>
        <Select
          value={preview.scenario}
          onValueChange={(scenario) => {
            if (!isUpdateScenario(scenario)) return
            preview.setScenario(scenario)
            restoreBanners()
          }}
        >
          <SelectTrigger id="update-preview-scenario" size="small" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(scenarios).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="update-preview-cutoff">Schedule cutoff</Label>
        <Select
          value={preview.scheduleChangeMode}
          onValueChange={(value) => {
            const mode = scheduleChangeModes.find((mode) => mode.value === value)
            if (mode) {
              preview.setScheduleChangeMode(mode.value)
              restoreBanners()
            }
          }}
        >
          <SelectTrigger id="update-preview-cutoff" size="small" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {scheduleChangeModes.map((mode) => (
              <SelectItem key={mode.value} value={mode.value}>
                {mode.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="update-preview-access">Access</Label>
        <Select
          value={preview.access}
          onValueChange={(access) => {
            if (access === 'editable' || access === 'read-only' || access === 'free') {
              preview.patch({ access })
            }
          }}
        >
          <SelectTrigger id="update-preview-access" size="small" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="editable">Paid, can edit</SelectItem>
            <SelectItem value="read-only">Paid, view only</SelectItem>
            <SelectItem value="free">Free</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="update-preview-history">History</Label>
        <Select
          value={preview.history}
          onValueChange={(value) => {
            const option = historyOptions.find((option) => option.value === value)
            if (option) preview.patch({ history: option.value })
          }}
        >
          <SelectTrigger id="update-preview-history" size="small" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {historyOptions.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="update-preview-postgres-upgrade"
          checked={!!preview.postgresUpgradeAvailable}
          onCheckedChange={(checked) =>
            preview.patch({ postgresUpgradeAvailable: checked === true })
          }
        />
        <Label htmlFor="update-preview-postgres-upgrade">Postgres upgrade available</Label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="small" disabled={!isSuccess || !hasDismissed} onClick={restoreBanners}>
          Show dismissed banners
        </Button>
        <Button
          size="small"
          onClick={() => {
            preview.reset()
            restoreBanners()
          }}
        >
          Reset prototype
        </Button>
      </div>
    </div>
  )
}
