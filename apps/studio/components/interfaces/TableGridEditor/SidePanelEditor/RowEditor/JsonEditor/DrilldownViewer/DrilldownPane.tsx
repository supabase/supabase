import { isNull, noop } from 'lodash'
import { ChevronRightIcon } from 'lucide-react'
import { Button, cn } from 'ui'

interface DrilldownPaneProps {
  pane: number
  jsonData: Record<string, any>
  activeKey?: string
  onSelectKey: (key: string, pane: number) => void
}

const DrilldownPane = ({ pane, jsonData, activeKey, onSelectKey = noop }: DrilldownPaneProps) => {
  if (!jsonData) {
    return (
      <div className={`flex-1 ${pane === 2 ? 'border-l border-default' : ''}`}>
        <div className="flex space-x-2 py-2 px-5">
          <p className="text-sm">Invalid JSON</p>
        </div>
      </div>
    )
  }

  if (Object.keys(jsonData).length === 0) {
    return (
      <div className={`max-w-[50%] flex-1 ${pane === 2 ? 'border-l border-default' : ''}`}>
        <div className="flex space-x-2 py-2 px-5">
          <p className="text-sm opacity-50">No data available</p>
        </div>
      </div>
    )
  }

  const keysWithChildren = Object.keys(jsonData).filter(
    (key: string) => typeof jsonData[key] === 'object' && !isNull(jsonData[key])
  )

  const keysWithoutChildren = Object.keys(jsonData).filter(
    (key: string) => isNull(jsonData[key]) || typeof jsonData[key] !== 'object'
  )

  return (
    <div className={`max-w-[50%] flex-1 ${pane === 2 ? 'border-l border-default' : ''}`}>
      {keysWithChildren.map((key: string) => (
        <Button
          key={key}
          type="button"
          variant="text"
          aria-current={key === activeKey ? 'true' : undefined}
          className={cn(
            'h-auto w-full justify-between rounded-none border-0 px-5 py-2 text-left font-mono font-normal',
            'hover:bg-surface-200 focus-visible:ring-inset focus-visible:ring-offset-0',
            key === activeKey && 'bg-surface-300'
          )}
          iconRight={<ChevronRightIcon className="size-4!" />}
          onClick={() => onSelectKey(key, pane)}
        >
          <span className="break-all whitespace-normal">
            {key.trim() ? key : JSON.stringify(key)}
          </span>
        </Button>
      ))}
      {keysWithoutChildren.map((key: string) => (
        <div key={key} className="flex space-x-2 py-2 px-5">
          <p className="font-mono text-xs text-sky-800! dark:text-blue-900!">{key}:</p>
          <p
            className={`break-all font-mono text-xs ${
              typeof jsonData[key] !== 'string'
                ? 'text-purple-900! dark:text-green-900!'
                : 'text-lime-800! dark:text-yellow-900!'
            }`}
          >
            {isNull(jsonData[key])
              ? 'null'
              : typeof jsonData[key] === 'string'
                ? `"${jsonData[key]}"`
                : jsonData[key].toString()}
          </p>
        </div>
      ))}
    </div>
  )
}

export default DrilldownPane
