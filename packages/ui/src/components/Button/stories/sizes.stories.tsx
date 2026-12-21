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

export const Sizes = meta.story({
  render: (props) => (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="tiny">Tiny</Button>
      <Button size="small">Small</Button>
      <Button size="medium">Medium</Button>
      <Button size="large">Large</Button>
      <Button size="xlarge">Extra large</Button>
    </div>
  ),
})
