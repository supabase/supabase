import preview from 'config/storybook/preview'
import { Button } from 'ui'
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

export const Action = meta.story({
  render: (props) => (
    <Admonition
      title="OAuth Server is disabled"
      layout="horizontal"
      description="Enable OAuth Server to make your project act as an identity provider for third-party applications."
      actions={<Button> OAuth Server Settings</Button>}
    />
  ),
})
