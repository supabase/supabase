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

export const FocusableWhenDisabled = meta.story({
  render: (props) => (
    <Button disabled focusableWhenDisabled>
      Upgrade plan
    </Button>
  ),
})
