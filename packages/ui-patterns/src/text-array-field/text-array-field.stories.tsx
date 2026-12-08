import preview from 'config/storybook/preview'
import { z } from 'zod'
import { Button, Form, FormControl, FormField } from 'ui'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { expect } from 'storybook/test'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormItemLayout } from '../form/FormItemLayout/FormItemLayout'
import {
  preventDuplicates,
  TextArrayField,
  TextArrayFieldInput,
  TextArrayFieldValues,
} from './text-array-field'

const meta = preview.meta({
  title: 'UI Patterns/TextArrayField',
  parameters: {
    controls: {
      include: ['size'],
    },
    a11y: {
      test: 'error',
    },
  },
  args: {
    size: 'small',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['tiny', 'small', 'medium', 'large', 'xlarge'],
    },
  },
})

export const Basic = meta.story({
  render: (props) => (
    <TextArrayField {...props}>
      <TextArrayFieldValues />
      <TextArrayFieldInput name="fruits" aria-label="Fruits" placeholder="Enter fruits" />
    </TextArrayField>
  ),
})

Basic.test(
  'allow users to enter multiple values by pressing Enter',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple{Enter}Banana{Enter}')
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
  }
)

Basic.test(
  'does not allow empty values nor separator only value',
  async ({ canvas, userEvent }) => {
    await userEvent.type(
      await canvas.findByRole('textbox'),
      'Apple{Enter}Banana{Enter}{Enter},{Enter}'
    )
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
    await expect(canvas.queryAllByRole('button').length).toEqual(2)
  }
)

Basic.test(
  'allow users to enter multiple values by pressing the separator key',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple,Banana,')
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
  }
)

Basic.test(
  'automatically adds the last entered text as value on blur',
  async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple,Banana,Citrus')
    await userEvent.click(canvasElement)
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
    await canvas.findByText('Citrus')
  }
)

Basic.test(
  'allow users to remove the last value by pressing Backspace',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple,Banana{Enter}')
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
    await userEvent.type(await canvas.findByRole('textbox'), '{Backspace}')
    await expect(canvas.queryByText('Banana')).not.toBeInTheDocument()
    await userEvent.type(await canvas.findByRole('textbox'), '{Backspace}')
    await expect(canvas.queryByText('Apple')).not.toBeInTheDocument()
  }
)

Basic.test(
  'allow users to remove the a value by clicking its delete button',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple,Banana{Enter}')
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
    await userEvent.click(await canvas.findByRole('button', { name: 'Delete Apple' }))
    await expect(canvas.queryByText('Apple')).not.toBeInTheDocument()
    await canvas.findByText('Banana')
  }
)

export const WrapBadges = meta.story({
  args: {
    wrapBadges: true,
  },
  render: (props) => (
    <TextArrayField {...props} className="max-w-100">
      <TextArrayFieldValues />
      <TextArrayFieldInput name="fruits" aria-label="Fruits" placeholder="Enter fruits" />
    </TextArrayField>
  ),
})

export const BadgesLimit = meta.story({
  render: (props) => (
    <TextArrayField {...props} className="max-w-100">
      <TextArrayFieldValues badgeLimit={2} />
      <TextArrayFieldInput name="fruits" aria-label="Fruits" placeholder="Enter fruits" />
    </TextArrayField>
  ),
})

BadgesLimit.test(
  'shows a +X badge when there are more badges than the limit',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple,Banana,Citrus{Enter}')
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
    await canvas.findByText('+1')
    await expect(canvas.queryByText('Citrus')).not.toBeInTheDocument()
    await userEvent.type(await canvas.findByRole('textbox'), 'Orange{Enter}')
    await expect(canvas.queryByText('Orange')).not.toBeInTheDocument()
    await canvas.findByText('+2')
  }
)

export const CanAddValue = meta.story({
  render: (props) => (
    <TextArrayField {...props}>
      <TextArrayFieldValues />
      <TextArrayFieldInput
        name="emails"
        aria-label="Emails"
        placeholder="Enter emails"
        canAddValue={(value) => z.string().email().safeParse(value).success}
        autoComplete="off"
        data-1p-ignore // 1Password
        data-lpignore="true" // LastPass
        data-form-type="other" // Dashlane
        data-bwignore // Bitwarden
      />
    </TextArrayField>
  ),
})

CanAddValue.test('only add a value if canAddValue returns true', async ({ canvas, userEvent }) => {
  await userEvent.type(await canvas.findByRole('textbox'), 'john{Enter}')
  await expect(canvas.queryByText('john')).not.toBeInTheDocument()
  await userEvent.type(await canvas.findByRole('textbox'), '@acme{Enter}')
  await expect(canvas.queryByText('john@acme')).not.toBeInTheDocument()
  await userEvent.type(await canvas.findByRole('textbox'), '.com{Enter}')
  await canvas.findByText('john@acme.com')
})

export const Disabled = meta.story({
  render: (props) => (
    <TextArrayField {...props} disabled values={['Apple', 'Oranges']}>
      <TextArrayFieldValues />
      <TextArrayFieldInput name="fruits" aria-label="Fruits" placeholder="Enter fruits" />
    </TextArrayField>
  ),
})

Disabled.test(
  'does not allow to interract with the text input nor the delete buttons when disabled',
  async ({ canvas }) => {
    await expect(await canvas.findByRole('textbox')).toBeDisabled()
    await expect(await canvas.findByRole('button', { name: 'Delete Apple' })).toBeDisabled()
    await expect(await canvas.findByRole('button', { name: 'Delete Oranges' })).toBeDisabled()
  }
)

export const Readonly = meta.story({
  render: (props) => (
    <TextArrayField {...props} readOnly values={['Apple', 'Oranges']}>
      <TextArrayFieldValues />
      <TextArrayFieldInput name="fruits" aria-label="Fruits" placeholder="Enter fruits" />
    </TextArrayField>
  ),
})

Readonly.test(
  'does not allow to interract with the text input nor the delete buttons when readonly',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Citrus{Enter}')
    await expect(canvas.queryByText('Citrus')).not.toBeInTheDocument()
    await expect(await canvas.findByRole('button', { name: 'Delete Apple' })).toBeDisabled()
    await expect(await canvas.findByRole('button', { name: 'Delete Oranges' })).toBeDisabled()
  }
)

export const PreventDuplicates = meta.story({
  render: (props) => (
    <TextArrayField {...props} onValueAdded={preventDuplicates()}>
      <TextArrayFieldValues />
      <TextArrayFieldInput name="fruits" aria-label="Fruits" placeholder="Enter fruits" />
    </TextArrayField>
  ),
})

PreventDuplicates.test(
  'does not allow to add the same value twice',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple,Apple{Enter}')
    // This would fail if multiple occurrences were present
    await canvas.findByText('Apple')
  }
)

const formSchema = z.object({
  fruits: z.array(z.string()).min(2),
})
export const UseInForm = meta.story({
  render: (props) => {
    const [submitted, setSubmitted] = useState<Array<string>>([])
    const form = useForm({
      defaultValues: {
        fruits: [],
      },
      resolver: zodResolver(formSchema),
    })

    const handleSubmit = (values: { fruits: Array<string> }) => {
      setSubmitted(values.fruits)
    }

    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField
            control={form.control}
            name="fruits"
            render={({ field }) => (
              <FormItemLayout layout="flex-row-reverse" label="Fruits" description="The fruits">
                <TextArrayField
                  {...props}
                  values={field.value}
                  onValueAdded={preventDuplicates()}
                  onValueChange={(values) => field.onChange(values)}
                >
                  <TextArrayFieldValues />
                  <FormControl>
                    <TextArrayFieldInput />
                  </FormControl>
                </TextArrayField>
              </FormItemLayout>
            )}
          />
          <Button variant="primary" type="submit">
            Save changes
          </Button>
          <p>{submitted.join()}</p>
        </form>
      </Form>
    )
  },
})

UseInForm.test(
  'only submit the form by pressing Enter if no value has been entered',
  async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('textbox'), 'Apple,Banana{Enter}')
    await canvas.findByText('Apple')
    await canvas.findByText('Banana')
    await expect(canvas.queryByText('Apple,Banana')).not.toBeInTheDocument()
    // Press Enter twice, once to add Citrus, another to submit the form
    await userEvent.type(await canvas.findByRole('textbox'), 'Citrus{Enter}{Enter}')
    await canvas.findByText('Apple,Banana,Citrus')
  }
)
