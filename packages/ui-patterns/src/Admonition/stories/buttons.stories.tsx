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

export const Buttons = meta.story({
  render: (props) => (
    <div className="flex flex-col gap-2">
      <Admonition
        type="warning"
        layout="horizontal"
        title="Set up custom SMTP"
        description="You’re using the built-in email service. This service has rate limits and is not meant to be
              used for production apps."
        actions={<Button>Set up SMTP</Button>}
      />
      <Admonition
        type="destructive"
        layout="horizontal"
        title="Deleting this organization will also remove its projects"
        description="Make sure you have made a backup of your projects if you want to keep your data."
        actions={<Button variant="danger">Delete organization</Button>}
      />
    </div>
  ),
})
