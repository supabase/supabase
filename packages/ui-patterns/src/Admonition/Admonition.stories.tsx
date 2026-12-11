import { AccessibilityIcon, ChevronDownIcon } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  SplitButtonGroup,
} from 'ui'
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
  render: (props) => (
    <Admonition {...props} layout="horizontal" actions={<Button>OAuth Server Settings</Button>} />
  ),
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

export const SplitButtonWithDropdown = meta.story({
  render: () => (
    <Admonition
      type="default"
      layout="responsive"
      title="Your report is ready"
      description="Export the report in the format you need."
      actions={
        <SplitButtonGroup className="w-full @lg:w-auto">
          <Button type="button" className="flex-1 px-3 @lg:flex-none">
            Export CSV
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                aria-label="More export formats"
                className="shrink-0 px-1 py-1.25"
                icon={<ChevronDownIcon />}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem>Export JSON</DropdownMenuItem>
              <DropdownMenuItem>Export TSV</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SplitButtonGroup>
      }
    />
  ),
})

export const Responsive = meta.story({
  render: () => (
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

export const Warning = meta.story({
  render: () => (
    <Admonition
      type="warning"
      title="This is a warning"
      description="This is a warning description."
    />
  ),
})

export const Success = meta.story({
  render: () => (
    <Admonition
      type="success"
      title="Connection confirmed"
      description="You can now close this tab."
    />
  ),
})

export const Destructive = meta.story({
  render: () => (
    <Admonition
      type="destructive"
      title="This is a destructive admonition"
      description="This is a destructive admonition description."
    />
  ),
})

export const DescriptionOnly = meta.story({
  render: () => (
    <Admonition
      type="default"
      description="Changes to these settings can take a few minutes to appear across all projects."
    />
  ),
})

export const Sandwiched = meta.story({
  render: () => (
    <Card>
      <CardHeader className="border-b-0">
        <CardTitle>Card with Admonition</CardTitle>
      </CardHeader>
      <Admonition
        type="warning"
        layout="horizontal"
        title="Sandwiched Admonition"
        description="This Admonition is sandwiched between other content in a Card component. Note how the top border and all radii are reset."
        className="mb-0 rounded-none border-x-0"
      />
      <CardContent>
        <p className="text-foreground-light text-sm">
          This is the subsequent content of this Card.
        </p>
      </CardContent>
      <CardContent>
        <p className="text-foreground-light text-sm">
          It might be disabled due some condition that the Admonition above explains.
        </p>
      </CardContent>
    </Card>
  ),
})

export const Icon = meta.story({
  render: (props) => <Admonition {...props} icon={<AccessibilityIcon />} />,
})
