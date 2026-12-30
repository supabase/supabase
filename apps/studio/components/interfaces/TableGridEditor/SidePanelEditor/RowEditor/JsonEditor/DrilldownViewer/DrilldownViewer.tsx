import { useState } from 'react'

import { DrilldownBreadCrumbs } from './DrilldownBreadCrumbs'
import DrilldownPane from './DrilldownPane'
import { EMPTY_OBJ } from '@/lib/void'

interface DrilldownViewerProps {
  jsonData: Record<string, unknown>
}

const isContainer = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object'

const getChild = (data: Record<string, unknown>, key: string) => {
  const child = data?.[key]
  return isContainer(child) ? child : EMPTY_OBJ
}

export const DrilldownViewer = ({ jsonData = EMPTY_OBJ }: DrilldownViewerProps) => {
  const [breadcrumbs, setBreadcrumbs] = useState<string[]>([])
  const parentPath = breadcrumbs.slice(0, -1)
  const activeKey = breadcrumbs.at(-1)
  const jsonPane1 = parentPath.reduce(getChild, jsonData)
  const jsonPane2 = activeKey === undefined ? EMPTY_OBJ : getChild(jsonPane1, activeKey)

  const handleSelectKey = (key: string, pane: number) => {
    const path = pane === 1 ? parentPath : breadcrumbs
    setBreadcrumbs([...path, key])
  }

  return (
    <div className="border border-x-0 border-t-0 border-muted">
      <div className="h-10 px-3 flex-initial flex items-center justify-between">
        <DrilldownBreadCrumbs breadcrumbs={breadcrumbs} onSelectBreadcrumb={setBreadcrumbs} />
      </div>
      <div className="flex items-stretch flex-auto justify-between border-t border-muted">
        <DrilldownPane
          pane={1}
          jsonData={jsonPane1}
          onSelectKey={handleSelectKey}
          activeKey={activeKey}
        />
        <DrilldownPane pane={2} jsonData={jsonPane2} onSelectKey={handleSelectKey} />
      </div>
    </div>
  )
}
