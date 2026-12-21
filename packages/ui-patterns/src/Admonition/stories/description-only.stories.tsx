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

export const DescriptionOnly = meta.story({
  render: (props) => (
    <Admonition
      type="default"
      description="Changes to these settings can take a few minutes to appear across all projects."
    />
  ),
})
