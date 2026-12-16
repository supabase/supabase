import preview from 'config/storybook/preview'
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

export const States = meta.story({
  render: (props) => (
    <div className="flex flex-wrap gap-2">
      <Button loading>Save changes</Button>
      <Button disabled>Save changes</Button>
    </div>
  ),
})
