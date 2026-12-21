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

export const Warning = meta.story({
  render: (props) => (
    <Admonition
      type="warning"
      title="This is a warning"
      description="This is a warning description."
    />
  ),
})
