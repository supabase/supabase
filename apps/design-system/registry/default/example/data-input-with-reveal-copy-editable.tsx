import { useState } from 'react'
import { Input } from 'ui-patterns/DataInputs/Input'

export default function DataInputWithRevealCopy() {
  const [value, setValue] = useState('1234567890')

  return (
    <Input
      aria-label="API key"
      containerClassName="w-full max-w-sm"
      reveal
      copy
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  )
}
