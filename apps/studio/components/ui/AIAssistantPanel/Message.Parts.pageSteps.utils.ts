import { getToolName, isToolUIPart, type UIMessage } from 'ai'

type MessagePart = UIMessage['parts'][number]

/**
 * Plain names for the UI agent's page tool calls, e.g. "Pressed Save" or "Typed in SQL editor",
 * read from each call's input. Inputs come from the model, so every field is checked.
 */

const MAX_NAME_LENGTH = 32

const getField = (value: unknown, key: string): unknown =>
  typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

/** A control's label, or undefined for bare snapshot refs like "c3" that mean nothing to a reader. */
function readableName(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const name = value.trim()
  if (!name || /^[a-z]{1,2}\d+$/i.test(name)) return undefined
  return name.length > MAX_NAME_LENGTH ? `${name.slice(0, MAX_NAME_LENGTH - 1)}…` : name
}

function describeStep(step: unknown): string {
  const action = getField(step, 'action')
  const name = readableName(getField(step, 'ref'))
  const rawArgs = getField(step, 'args')
  const args: unknown[] = Array.isArray(rawArgs) ? rawArgs : []
  const target = name ?? 'a control'

  switch (action) {
    case 'press': {
      // Pressing a menu with an item's text picks that item
      const item = readableName(args[0])
      if (item) return `Chose ${item}`
      return name ? `Pressed ${name}` : 'Pressed a button'
    }
    case 'setValue':
      return name && /sql editor/i.test(name) ? 'Typed in SQL editor' : `Filled in ${target}`
    case 'activate':
      return `Opened ${target}`
    case 'setChecked':
      return args[0] === false ? `Unchecked ${target}` : `Checked ${target}`
    case 'editCell': {
      const column = readableName(args[1])
      return column ? `Edited ${column}` : 'Edited a cell'
    }
    case 'addFilter':
      return 'Added a filter'
    case 'clearFilters':
      return 'Cleared filters'
    case 'run': {
      const item = readableName(args[0])
      return item ? `Picked ${item}` : `Used ${target}`
    }
    default:
      return `Used ${target}`
  }
}

/** One `ui_act` call, e.g. "Typed in SQL editor and pressed Run". */
export function describeUiAct(input: unknown): string | undefined {
  const steps = getField(input, 'steps')
  if (!Array.isArray(steps) || steps.length === 0) return undefined

  const [first, second, ...rest] = steps.map(describeStep)
  if (second === undefined) return first
  if (rest.length === 0) return `${first} and ${lowerFirst(second)}`
  return `${first}, ${lowerFirst(second)}, and ${rest.length} more`
}

/** One `ui_query` call, e.g. `Looked for "int8"`. */
export function describeUiQuery(input: unknown): string | undefined {
  const within = readableName(getField(input, 'within'))
  const text = getField(input, 'text')
  if (typeof text === 'string' && text.trim()) return `Looked for "${text.trim()}"`
  if (within) return `Listed choices in ${within}`
  return undefined
}

/** Components a page tool returned: snapshot and query lists, and menus a step opened. */
function collectComponents(output: unknown): unknown[] {
  if (Array.isArray(output)) return output
  const open = getField(output, 'open')
  return Array.isArray(open) ? open : []
}

/**
 * Swaps the bare refs in `ui_act` steps ("c5") for the labels the page reported for them, so a
 * step reads "Pressed Save" rather than "Pressed a button". Display only: the copies never go
 * back to the model.
 */
export function withPageLabels(parts: MessagePart[]): MessagePart[] {
  const labels = new Map<string, string>()
  parts.forEach((part) => {
    if (!isToolUIPart(part) || part.state !== 'output-available') return
    collectComponents(part.output).forEach((component) => {
      const ref = getField(component, 'ref')
      const label = getField(component, 'label')
      if (typeof ref === 'string' && typeof label === 'string' && label.trim()) {
        labels.set(ref, label.trim())
      }
    })
  })
  if (labels.size === 0) return parts

  return parts.map((part) => {
    if (!isToolUIPart(part) || getToolName(part) !== 'ui_act') return part
    const steps = getField(part.input, 'steps')
    if (!Array.isArray(steps)) return part
    const labeledSteps = steps.map((step) => {
      const ref = getField(step, 'ref')
      const label = typeof ref === 'string' ? labels.get(ref) : undefined
      return label && typeof step === 'object' ? { ...step, ref: label } : step
    })
    return { ...part, input: { steps: labeledSteps } }
  })
}
