import { AccessibilityIcon } from 'lucide-react'
import { Button } from 'ui'
import preview from 'config/storybook/preview'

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
  args: {
    title: 'OAuth Server is disabled',
    description:
      'Enable OAuth Server to make your project act as an identity provider for third-party applications.',
  },
})

export const Basic = meta.story()

export const Action = meta.story({
  render: (props) => <Admonition {...props} actions={<Button>OAuth Server Settings</Button>} />,
})

export const Icon = meta.story({
  render: (props) => <Admonition {...props} icon={<AccessibilityIcon />} />,
})
