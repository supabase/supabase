import preview from 'config/storybook/preview'
import { ExternalLink } from 'lucide-react'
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

export const IconOnly = meta.story({
  render: (props) => <Button variant="outline" icon={<ExternalLink />} aria-label="View logs" />,
})
