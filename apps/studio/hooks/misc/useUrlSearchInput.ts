import { useOnChange } from 'common'
import { useState } from 'react'

/**
 * State for a search input backed by a URL param. Use this instead of controlling the input
 * with the URL value directly: URL updates are asynchronous, while an input needs its value
 * to update as the user types to keep the cursor in place.
 */
export function useUrlSearchInput(urlValue: string, setUrlValue: (value: string) => unknown) {
  const [value, setValue] = useState(urlValue)

  useOnChange(urlValue, () => setValue(urlValue))

  const onChange = (next: string) => {
    setValue(next)
    void setUrlValue(next)
  }

  return [value, onChange] as const
}
