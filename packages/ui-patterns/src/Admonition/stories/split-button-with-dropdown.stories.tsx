import { ChevronDownIcon } from 'lucide-react'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  SplitButtonGroup,
} from 'ui'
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
export const SplitButtonWithDropdown = meta.story({
  render: (props) => (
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
