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

export const AsChild = meta.story({
  render: (props) => (
    <Button asChild>
      <a href="https://supabase.com/docs">Read the docs</a>
    </Button>
  ),
})
