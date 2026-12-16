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

export const Block = meta.story({
  render: (props) => (
    <div className="w-80">
      <Button variant="primary" block>
        Sign in
      </Button>
    </div>
  ),
})
