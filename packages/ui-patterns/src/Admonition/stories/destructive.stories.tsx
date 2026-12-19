import preview from 'config/storybook/preview'
import { Admonition } from '../Admonition'

const meta = preview.meta({
  title: 'UI Patterns/Admonition/Documentation',
  parameters: {
    a11y: {
      test: 'error',
    },
    controls: {
      include: [],
    },
  },
})

export const Destructive = meta.story({
  render: (props) => (
    <Admonition
      type="destructive"
      title="This is a destructive admonition"
      description="This is a destructive admonition description."
    />
  ),
})
