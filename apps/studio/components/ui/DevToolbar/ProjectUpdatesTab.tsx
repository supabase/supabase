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
  isUpdateScenario,
  scenarios,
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

  return (
    <div className="max-w-sm space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="update-preview-scenario">Update state</Label>
        <Select
          value={preview.scenario}
          onValueChange={(scenario) => {
            if (!isUpdateScenario(scenario)) return
            preview.setScenario(scenario)
            setDismissed([])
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
      <div className="flex items-center gap-2">
        <Checkbox
          id="update-preview-empty-history"
          checked={!!preview.emptyHistory}
          onCheckedChange={(checked) => preview.patch({ emptyHistory: checked === true })}
        />
        <Label htmlFor="update-preview-empty-history">Empty history</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="update-preview-backup-overlap"
          checked={!!preview.backupOverlap}
          onCheckedChange={(checked) => preview.patch({ backupOverlap: checked === true })}
        />
        <Label htmlFor="update-preview-backup-overlap">Backup overlap</Label>
      </div>
      <Button
        size="small"
        disabled={!isSuccess || dismissed.length === 0}
        onClick={() => setDismissed([])}
      >
        Show dismissed banners
      </Button>
    </div>
  )
}
