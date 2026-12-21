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

export const Success = meta.story({
  render: (props) => (
    <Admonition
      type="success"
      title="Connection confirmed"
      description="You can now close this tab."
    />
  ),
})
