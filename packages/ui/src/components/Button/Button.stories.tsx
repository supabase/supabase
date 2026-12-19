import preview from 'config/storybook/preview'
import { ArrowRight, ExternalLink, Plus } from 'lucide-react'
import { expect, fn } from 'storybook/test'

import { Button } from './Button'

const meta = preview.meta({
  title: 'UI/Button',
  component: Button,
  parameters: {
    a11y: {
      test: 'error',
    },
    controls: {
      exclude: ['icon', 'iconLeft', 'iconRight', 'asChild', 'className', 'overlay', 'onClick'],
    },
  },
  argTypes: {
    children: {
      control: 'text',
    },
  },
  args: {
    children: 'Save changes',
    onClick: fn(),
  },
})

export const Basic = meta.story({
  render: (props) => <Button {...props} />,
})

Basic.test('calls onClick when clicked', async ({ args, canvas, userEvent }) => {
  await userEvent.click(await canvas.findByRole('button', { name: 'Save changes' }))
  await expect(args.onClick).toHaveBeenCalledTimes(1)
})

Basic.test('can be activated with the keyboard', async ({ args, canvas, userEvent }) => {
  await userEvent.tab()
  await expect(await canvas.findByRole('button', { name: 'Save changes' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect(args.onClick).toHaveBeenCalledTimes(1)
})

export const Disabled = meta.story({
  args: {
    disabled: true,
  },
  render: (props) => <Button {...props} />,
})

Disabled.test('is removed from the tab order', async ({ canvas, userEvent }) => {
  const button = await canvas.findByRole('button', { name: 'Save changes' })
  await expect(button).toBeDisabled()
  await userEvent.tab()
  await expect(button).not.toHaveFocus()
})

export const Loading = meta.story({
  args: {
    loading: true,
  },
  render: (props) => <Button {...props} />,
})

Loading.test('is disabled while loading', async ({ canvas }) => {
  await expect(await canvas.findByRole('button', { name: 'Save changes' })).toBeDisabled()
})

export const FocusableWhenDisabled = meta.story({
  args: {
    disabled: true,
    focusableWhenDisabled: true,
  },
  render: (props) => <Button {...props} />,
})

FocusableWhenDisabled.test('can be focused when disabled', async ({ canvas, userEvent }) => {
  await userEvent.tab()
  const button = await canvas.findByRole('button', { name: 'Save changes' })
  await expect(button).toHaveFocus()
  await expect(button).toHaveAttribute('aria-disabled', 'true')
})

FocusableWhenDisabled.test(
  'does not call onClick when disabled',
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Save changes' }))
    await expect(args.onClick).not.toHaveBeenCalled()
  }
)

export const IconLeft = meta.story({
  args: {
    children: 'Add column',
  },
  render: (props) => <Button {...props} iconLeft={<Plus />} />,
})

export const IconRight = meta.story({
  args: {
    children: 'Continue',
  },
  render: (props) => <Button {...props} iconRight={<ArrowRight />} />,
})

export const IconOnly = meta.story({
  argTypes: {
    'aria-label': {
      control: 'text',
    },
  },
  args: {
    children: undefined,
    'aria-label': 'View logs',
  },
  render: (props) => <Button {...props} icon={<ExternalLink />} />,
})

IconOnly.test('is exposed with its accessible name', async ({ canvas }) => {
  await expect(await canvas.findByRole('button', { name: 'View logs' })).toBeVisible()
})

export const AsChild = meta.story({
  args: {
    children: 'Read the docs',
  },
  render: ({ children, ...props }) => (
    <Button {...props} asChild>
      <a href="https://supabase.com/docs">{children}</a>
    </Button>
  ),
})

AsChild.test('renders as a link', async ({ canvas }) => {
  await expect(await canvas.findByRole('link', { name: 'Read the docs' })).toHaveAttribute(
    'href',
    'https://supabase.com/docs'
  )
})
