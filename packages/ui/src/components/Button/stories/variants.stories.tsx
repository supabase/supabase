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

export const Variants = meta.story({
  render: (props) => (
    <div className="flex flex-wrap gap-2">
      <Button variant="default">Default</Button>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="dashed">Dashed</Button>
      <Button variant="text">Text</Button>
      <Button variant="link">Link</Button>
      <Button variant="warning">Warning</Button>
      <Button variant="danger">Danger</Button>
    </div>
  ),
})
