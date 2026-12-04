import { createChange, definePrimitive } from '@ui-sdk/core'

/**
 * The descriptions and errors linked to the field's control through `aria-describedby`, like the
 * region warning or "Password not secure enough", so the agent reads what a person reads.
 */
export function readNote(root: HTMLElement): string | null {
  const ids = new Set<string>()
  const controls = [root, ...root.querySelectorAll('[aria-describedby]')].filter((element) =>
    element.hasAttribute('aria-describedby')
  )
  for (const control of controls) {
    for (const id of control.getAttribute('aria-describedby')?.split(/\s+/) ?? []) {
      if (id) ids.add(id)
    }
  }
  const linked = [...ids].map((id) => document.getElementById(id))
  // Some controls, like a Select whose trigger sits under a non-DOM root, don't carry the link.
  // Fall back to the description and error of the closest form item that holds only this field.
  const elements = linked.some(Boolean) ? linked : formItemNotes(root)
  const text = elements
    .map((element) =>
      (element instanceof HTMLElement ? element.innerText : element?.textContent)
        ?.replace(/\s+/g, ' ')
        .trim()
    )
    .filter(Boolean)
    .join(' ')
  return text || null
}

const FORM_ITEM_NOTES = '[id$="-form-item-description"], [id$="-form-item-message"]'

function formItemNotes(root: HTMLElement): Element[] {
  for (let node = root.parentElement; node && node.tagName !== 'FORM'; node = node.parentElement) {
    const otherFields = [...node.querySelectorAll('[data-slot^="agent-"]')].filter(
      (field) => field !== root && !root.contains(field) && !field.contains(root)
    )
    if (otherFields.length > 0) return []
    const notes = [...node.querySelectorAll(FORM_ITEM_NOTES)]
    if (notes.length > 0) return notes
  }
  return []
}

/** Keeps a field's `note` in step with its description and errors as the form changes. */
function bindNote(
  el: HTMLElement,
  part: {
    store: { get: () => { note: string | null }; set: (next: { note: string | null }) => void }
  }
) {
  const update = () => {
    const note = readNote(el)
    if (part.store.get().note !== note) part.store.set({ note })
  }
  update()
  const observer = new MutationObserver(update)
  observer.observe(el.closest('form') ?? document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  })
  return () => observer.disconnect()
}

/**
 * Wraps an existing Studio button or link so an agent can use it. `activate` clicks the first
 * button or link inside, so the control keeps its own handlers, styles and routing. It isn't named
 * `press`: the bridge handles `press` itself and only clicks a root that is a button.
 */
export const agentPressable = definePrimitive({
  name: 'agent-pressable',
  state: () => ({}),
  api: (context) => ({
    activate: () => {
      const root = context.element('root')
      const target = root?.querySelector<HTMLElement>('button, a[href]') ?? root
      if (!target) return 'Nothing to press'
      if (target instanceof HTMLButtonElement && target.disabled) return 'It is disabled'
      target.click()
      return undefined
    },
  }),
  slots: (slot) => ({
    root: slot({ role: 'group' }),
  }),
  agent: { actions: ['activate'] },
})

export type AgentChoiceItem = { value: string; label: string }

type AgentChoiceOptions = {
  items?: AgentChoiceItem[]
  value?: string | null
  onValueChange?: (value: string) => void
}

/**
 * Wraps a list Studio renders itself, like the virtualized table list, so an agent can choose
 * one of its items by name. The items come from data, so the agent can pick one that's scrolled
 * out of view; the parent decides what choosing means, such as opening the table.
 */
export const agentChoice = definePrimitive({
  name: 'agent-choice',
  options: { items: 'value', value: 'string', onValueChange: 'callback' },
  // `note` is listed so the snapshot shows it; it's read from the page, never set by the agent.
  controlled: ['value', 'note'],
  state: (options: AgentChoiceOptions) => ({
    value: options.value ?? null,
    note: null as string | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context)
    return {
      items: () => context.options().items ?? [],
      setValue: (value: string) => change('value', value, { reason: 'item-press' }),
    }
  },
  slots: (slot) => ({
    root: slot({ role: 'group', bind: bindNote }),
  }),
  agent: { actions: ['setValue'], closed: true, items: (api) => api.items() },
})

export type AgentFilter = { column: string; operator: string; value: string }

type AgentFiltersOptions = {
  value?: AgentFilter[]
  onAdd?: (filter: AgentFilter) => void
  onClear?: () => void
}

/**
 * The Table Editor's row filters, for a filter bar that's driven by typing and suggestions. An
 * agent adds a filter by column, operator and value; the parent checks it and applies it.
 */
export const agentFilters = definePrimitive({
  name: 'agent-filters',
  options: { value: 'value', onAdd: 'callback', onClear: 'callback' },
  controlled: ['value'],
  state: (options: AgentFiltersOptions) => ({ value: options.value ?? [] }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => ({
    addFilter: (column: string, operator: string, value: unknown) => {
      context.options().onAdd?.({ column, operator, value: value == null ? '' : String(value) })
    },
    clearFilters: () => {
      context.options().onClear?.()
    },
  }),
  slots: (slot) => ({
    root: slot({ role: 'group' }),
  }),
  agent: { actions: ['addFilter', 'clearFilters'] },
})

type AgentToggleOptions = {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

/** Wraps a Studio checkbox or switch so an agent can read and set it. The parent owns `checked`. */
export const agentToggle = definePrimitive({
  name: 'agent-toggle',
  options: { checked: 'boolean', onCheckedChange: 'callback' },
  controlled: ['checked', 'note'],
  state: (options: AgentToggleOptions) => ({
    checked: options.checked ?? false,
    note: null as string | null,
  }),
  sync: (options) => (options.checked === undefined ? {} : { checked: options.checked }),
  api: (context) => {
    const change = createChange(context)
    return {
      setChecked: (checked: boolean) => change('checked', checked, { reason: 'item-press' }),
    }
  },
  slots: (slot) => ({
    root: slot({ role: 'group', bind: bindNote }),
  }),
  agent: { actions: ['setChecked'] },
})

type AgentTextOptions = {
  value?: string
  onValueChange?: (value: string) => void
}

/**
 * Wraps a text surface ui-sdk doesn't render, like the Monaco SQL editor, so an agent can read
 * and replace its text. The parent owns the text: `value` mirrors it, and `onValueChange` writes
 * the agent's text back into the editor.
 */
export const agentText = definePrimitive({
  name: 'agent-text',
  options: { value: 'string', onValueChange: 'callback' },
  controlled: ['value', 'note'],
  state: (options: AgentTextOptions) => ({
    value: options.value ?? '',
    note: null as string | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context)
    return {
      setValue: (value: string) => change('value', value, { reason: 'input' }),
    }
  },
  slots: (slot) => ({
    root: slot({ role: 'group', bind: bindNote }),
  }),
  agent: { actions: ['setValue'] },
})

export type AgentCellEdit = { row: string; column: string; value: unknown }

type AgentCellsOptions = {
  /** Saves the edit the way typing into the cell does; returns why it can't, if it can't. */
  onEdit?: (edit: AgentCellEdit) => string | undefined
}

/**
 * The Table Editor grid's cells. An agent edits one by naming its row by a value in it, and its
 * column; the grid selects the cell and saves it through the same path as typing into it.
 */
export const agentCells = definePrimitive({
  name: 'agent-cells',
  options: { onEdit: 'callback' },
  state: (_options: AgentCellsOptions) => ({}),
  api: (context) => ({
    editCell: (row: unknown, column: unknown, value: unknown) =>
      context.options().onEdit?.({ row: String(row ?? ''), column: String(column ?? ''), value }),
  }),
  slots: (slot) => ({
    root: slot({ role: 'group' }),
  }),
  agent: { actions: ['editCell'] },
})
