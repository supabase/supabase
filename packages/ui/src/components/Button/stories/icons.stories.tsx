import preview from 'config/storybook/preview'
import { ArrowRight, Plus } from 'lucide-react'
import { Button } from '../Button'

const meta = preview.meta({
  title: 'UI/Button/Documentation',
  parameters: {
    a11y: {
      test: 'error',
    },
    controls: {
      include: [],
    },
  },
})

export const Icons = meta.story({
  render: (props) => (
    <div className="flex flex-wrap gap-2">
      <Button iconLeft={<Plus />}>Add column</Button>
      <Button iconRight={<ArrowRight />}>Continue</Button>
    </div>
  ),
})
