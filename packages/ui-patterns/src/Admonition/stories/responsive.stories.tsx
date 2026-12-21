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

export const Responsive = meta.story({
  render: (props) => (
    <Admonition
      type="default"
      layout="responsive"
      title="Disk management has moved"
      description="Disk management is now handled alongside Project Compute on the Compute and Disk page."
      actions={
        <>
          <Button>Go to Compute and Disk</Button>
          <Button>Learn more</Button>
        </>
      }
    />
  ),
})
