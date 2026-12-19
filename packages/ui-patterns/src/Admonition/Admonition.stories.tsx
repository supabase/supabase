import preview from 'config/storybook/preview'
import { Button } from 'ui'
import { Admonition } from './Admonition'

const meta = preview.meta({
  title: 'UI Patterns/Admonition',
  component: Admonition,
  parameters: {
    a11y: {
      test: 'error',
    },
    controls: {
      exclude: ['children', 'actions', 'childProps', 'icon', 'className'],
    },
  },
  argTypes: {
    description: {
      control: 'text',
    },
  },
  args: {
    title: 'OAuth Server is disabled',
    description:
      'Enable OAuth Server to make your project act as an identity provider for third-party applications.',
  },
})

export const Basic = meta.story({
  render: (props) => <Admonition {...props} />,
})

export const Action = meta
  // Declare a story specific arg that is not an Admonition prop
  .type<{ args: { actionLabel: string } }>()
  .story({
    argTypes: {
      actionLabel: {
        control: 'text',
      },
    },
    args: {
      actionLabel: 'Do something',
    },
    render: ({ actionLabel, ...props }) => (
      <Admonition {...props} actions={<Button>{actionLabel}</Button>} />
    ),
  })
