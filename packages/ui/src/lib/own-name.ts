'use client'

import { useCallback, useId, useLayoutEffect, useState, type Ref } from 'react'

type NameProps = { 'aria-label'?: string; 'aria-labelledby'?: string }

/**
 * ui-sdk's Field names each control by the field's visible label with `aria-labelledby`, which
 * outranks `aria-label` and the control's own `<label>`. A control given its own `aria-label`
 * should keep that name, as it did with Radix. An empty `aria-labelledby` points at nothing, so
 * the `aria-label` names the control, and tells the Field the control has labelling of its own.
 */
export function useOwnName({ 'aria-label': label, 'aria-labelledby': labelledBy }: NameProps) {
  if (!label || labelledBy !== undefined) return {}
  return { 'aria-labelledby': '' }
}

/**
 * Like `useOwnName`, and also keeps a control named by its own `<label>`, wrapping it or pointing
 * at it with `for`, as in a field holding a list of checkboxes. Returns a ref to put on the control.
 */
export function useOwnLabel<T extends HTMLElement>(props: NameProps, ref?: Ref<T>) {
  const ownName = useOwnName(props)
  const idPrefix = useId()
  const [labelIds, setLabelIds] = useState<string>()
  const [element, setElement] = useState<T | null>(null)

  useLayoutEffect(() => {
    const labels =
      element && 'labels' in element
        ? (element.labels as NodeListOf<HTMLLabelElement> | null)
        : null
    if (!labels?.length) return
    const ids = [...labels].map((label, index) => {
      if (!label.id) label.id = `${idPrefix}-label-${index}`
      return label.id
    })
    setLabelIds(ids.join(' '))
  }, [element, idPrefix])

  const mergedRef = useCallback(
    (node: T | null) => {
      setElement(node)
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  const hasOwnLabelling = props['aria-label'] || props['aria-labelledby'] !== undefined
  return {
    ref: mergedRef,
    ...(hasOwnLabelling ? ownName : labelIds ? { 'aria-labelledby': labelIds } : {}),
  }
}
