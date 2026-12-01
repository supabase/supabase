import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentProps, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorItem,
  MultiSelectorList,
  MultiSelectorTrigger,
} from './index'

// This fixes a "ReferenceError: ResizeObserver is not defined" error in the test
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserver

function MultiSelectDemo(props: Partial<ComponentProps<typeof MultiSelector>>) {
  const [selectedValues, setSelectedValues] = useState<string[]>([])

  return (
    <MultiSelector values={selectedValues} onValuesChange={setSelectedValues} {...props}>
      <MultiSelectorTrigger className="w-72" label="Select fruits" badgeLimit="wrap" />
      <MultiSelectorContent>
        <MultiSelectorInput placeholder="Search fruits" showResetIcon />
        <MultiSelectorList>
          <MultiSelectorItem value="Apple">Apple</MultiSelectorItem>
          <MultiSelectorItem value="Banana">Banana</MultiSelectorItem>
          <MultiSelectorItem value="Cherry">Cherry</MultiSelectorItem>
          <MultiSelectorItem value="Date">Date</MultiSelectorItem>
          <MultiSelectorItem value="Elderberrie">Elderberrie</MultiSelectorItem>
          <MultiSelectorItem value="Fig">Fig</MultiSelectorItem>
          <MultiSelectorItem value="Grape">Grape</MultiSelectorItem>
          <MultiSelectorItem value="Kiwi">Kiwi</MultiSelectorItem>
          <MultiSelectorItem value="Mango" disabled>
            Mango
          </MultiSelectorItem>
          <MultiSelectorItem value="Strawberry">Strawberry</MultiSelectorItem>
        </MultiSelectorList>
      </MultiSelectorContent>
    </MultiSelector>
  )
}

describe('multi-select', () => {
  it('shares the raised trigger surface and radius when empty', () => {
    render(
      <MultiSelector size="small" values={[]} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
      </MultiSelector>
    )

    expect(screen.getByRole('combobox')).toHaveClass(
      'control-surface-shadows',
      'raised-control-surface',
      'border-0',
      'rounded-[calc(var(--radius-md)*(1+(34/26-1)*0.35))]',
      'pl-3',
      'pr-3',
      'min-h-[34px]'
    )
    expect(screen.getByRole('combobox')).not.toHaveClass('pl-1.5')
  })

  it('keeps the selected-chip field surface and shared radius', () => {
    render(
      <MultiSelector size="small" values={['Apple']} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
      </MultiSelector>
    )

    expect(screen.getByRole('combobox')).toHaveClass(
      'bg-field',
      'rounded-[calc(var(--radius-md)*(1+(34/26-1)*0.35))]',
      'pl-1.5',
      'pr-3'
    )
    expect(screen.getByRole('combobox')).not.toHaveClass('raised-control-surface')
    expect(screen.getByRole('combobox')).not.toHaveClass('control-surface-shadows')
  })

  it('supports the tiny control size', () => {
    render(
      <MultiSelector size="tiny" values={['Apple']} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
      </MultiSelector>
    )

    const trigger = screen.getByRole('combobox')
    expect(screen.getByText('Apple')).toBeInTheDocument()
    expect(trigger.querySelector('.lucide-chevron-down')).toHaveAttribute('aria-hidden', 'true')
  })

  it('aligns the tiny empty label with the trigger inset', () => {
    render(
      <MultiSelector size="tiny" values={[]} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
      </MultiSelector>
    )

    expect(screen.getByRole('combobox')).toHaveClass('pl-2.5', 'pr-2.5')
    expect(screen.getByRole('combobox')).not.toHaveClass('pl-0.5')
    expect(screen.getByText('Select fruits')).not.toHaveClass('ml-2')
  })

  it('swaps the label for a badge when the first value is selected', () => {
    const { rerender } = render(
      <MultiSelector values={[]} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
      </MultiSelector>
    )

    expect(screen.getByText('Select fruits')).toBeInTheDocument()

    rerender(
      <MultiSelector values={['Apple']} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
      </MultiSelector>
    )

    expect(screen.getByText('Apple')).toBeInTheDocument()
  })

  it('renders selected values with a custom label', () => {
    render(
      <MultiSelector values={['101']} onValuesChange={() => undefined}>
        <MultiSelectorTrigger renderValue={(value) => `Public.MixedCase_${value}`} />
      </MultiSelector>
    )

    const badge = screen.getByText('Public.MixedCase_101').closest('[class*=rounded]')
    expect(screen.getByRole('combobox')).toHaveTextContent('Public.MixedCase_101')
    expect(badge).toHaveClass('normal-case', 'tracking-normal')
  })

  it('supports wrapping badges with a numeric badge limit', () => {
    render(
      <MultiSelector
        values={['Apple', 'Banana', 'Cherry', 'Date', 'Fig']}
        onValuesChange={() => undefined}
      >
        <MultiSelectorTrigger badgeLimit={2} wrapBadges />
      </MultiSelector>
    )

    const trigger = screen.getByRole('combobox')
    expect(trigger.firstElementChild).toHaveClass('flex-wrap')
    expect(trigger).toHaveTextContent('Apple')
    expect(trigger).toHaveTextContent('Banana')
    expect(trigger).toHaveTextContent('+3')
    expect(trigger).not.toHaveTextContent('Cherry')
  })

  it('opens the dropdown when the MultiSelectorTrigger is clicked', () => {
    render(<MultiSelectDemo />)

    const trigger = screen.getByRole('combobox')
    expect(screen.queryByText('Apple')).not.toBeInTheDocument() // Dropdown should be closed initially

    fireEvent.click(trigger) // Click on the trigger to open
    expect(screen.getByText('Apple')).toBeInTheDocument() // Apple should be visible in the dropdown
  })

  it('shows loading rows only inside the open dropdown', () => {
    render(
      <MultiSelector values={[]} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
        <MultiSelectorContent>
          <MultiSelectorList loading>
            <MultiSelectorItem value="Apple">Apple</MultiSelectorItem>
          </MultiSelectorList>
        </MultiSelectorContent>
      </MultiSelector>
    )

    expect(document.querySelector('.shimmering-loader')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('combobox'))

    expect(document.querySelector('.shimmering-loader')).toBeInTheDocument()
    expect(screen.queryByText('Apple')).not.toBeInTheDocument()
  })

  it('shows a custom loading error instead of an empty result', () => {
    render(
      <MultiSelector values={[]} onValuesChange={() => undefined}>
        <MultiSelectorTrigger label="Select fruits" />
        <MultiSelectorContent>
          <MultiSelectorList error errorLabel="Unable to load fruits">
            <MultiSelectorItem value="Apple">Apple</MultiSelectorItem>
          </MultiSelectorList>
        </MultiSelectorContent>
      </MultiSelector>
    )

    fireEvent.click(screen.getByRole('combobox'))

    expect(screen.getByText('Unable to load fruits')).toBeInTheDocument()
    expect(screen.queryByText('Apple')).not.toBeInTheDocument()
    expect(screen.queryByText('No results found')).not.toBeInTheDocument()
  })

  it('adds and removes value when toggling MultiSelectorItem', () => {
    render(<MultiSelectDemo />)

    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger) // Open the dropdown

    const appleItem = screen.getByText('Apple')
    fireEvent.click(appleItem) // Select the "Apple" item
    expect(trigger).toHaveTextContent('Apple') // "Apple" should appear in the selected values

    fireEvent.click(appleItem) // Select the "Apple" item
    expect(trigger).not.toHaveTextContent('Apple') // "Apple" should not be selected anymore
  })

  it('closes the dropdown when clicking outside the component', async () => {
    render(<MultiSelectDemo />)

    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger) // Open the dropdown
    expect(screen.getByText('Apple')).toBeInTheDocument() // Ensure it's open

    userEvent.click(document.body) // Click outside the component

    await waitFor(() => {
      expect(screen.queryByText('Apple')).not.toBeInTheDocument() // The dropdown should be closed
    })
  })

  it('removes the last value when hitting Backspace', () => {
    render(<MultiSelectDemo />)

    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger) // Open the dropdown

    const appleItem = screen.getByText('Apple')
    fireEvent.click(appleItem) // Select the "Apple" item
    expect(trigger).toHaveTextContent('Apple') // "Apple" should be in the selected values

    fireEvent.keyDown(trigger, { key: 'Backspace' }) // Press Backspace
    expect(trigger).not.toHaveTextContent('Apple') // "Apple" should be removed
  })

  it('supports searching and filtering items', () => {
    render(<MultiSelectDemo />)

    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger) // Open the dropdown

    const searchInput = screen.getByPlaceholderText('Search fruits')
    fireEvent.change(searchInput, { target: { value: 'Ap' } }) // Search for "Ap"

    expect(screen.getByText('Apple')).toBeInTheDocument() // "Apple" should be visible
    expect(screen.queryByText('Banana')).not.toBeInTheDocument() // "Banana" should not be visible
  })

  it('prevents selecting disabled items', () => {
    render(<MultiSelectDemo />)

    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger) // Open the dropdown

    const disabledItem = screen.getByText('Mango')
    fireEvent.click(disabledItem)
    expect(trigger).not.toHaveTextContent('Mango') // Mango should not be selectable
  })

  it('supports consumers filtering', async () => {
    const onSearchChange = vi.fn()
    render(<MultiSelectDemo onSearchChange={onSearchChange} />)

    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger) // Open the dropdown

    const searchInput = screen.getByPlaceholderText('Search fruits')
    fireEvent.change(searchInput, { target: { value: 'Ap' } }) // Search for "Ap"

    await waitFor(() => expect(onSearchChange).toHaveBeenCalledWith('Ap'))
  })

  describe('commitTypedValue', () => {
    function InlineDemo() {
      const [values, setValues] = useState<string[]>([])
      return (
        <>
          <MultiSelector values={values} onValuesChange={setValues} commitTypedValue>
            <MultiSelectorTrigger mode="inline-combobox" label="Add emails" badgeLimit="wrap" />
            <MultiSelectorContent>
              <MultiSelectorList creatable />
            </MultiSelectorContent>
          </MultiSelector>
          <button>outside</button>
          <output data-testid="values">{values.join('|')}</output>
        </>
      )
    }

    const typeInto = (text: string) => {
      const input = screen.getByPlaceholderText('Add emails')
      fireEvent.change(input, { target: { value: text } })
      return input
    }

    it('adds a valid typed value on Enter exactly once', () => {
      render(<InlineDemo />)
      fireEvent.keyDown(typeInto('a@b.co'), { key: 'Enter' })
      expect(screen.getByTestId('values')).toHaveTextContent(/^a@b\.co$/)
    })

    it('announces added values in a live region only when one is added', () => {
      render(<InlineDemo />)
      const status = document.querySelector('[aria-live="polite"]')!
      const input = screen.getByPlaceholderText('Add emails')
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(status).toBeEmptyDOMElement()
      fireEvent.change(input, { target: { value: 'a@b.co' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(status).toHaveTextContent('Added a@b.co')
    })

    it('ignores Enter while an IME composition is active', () => {
      render(<InlineDemo />)
      const input = typeInto('a@b.co')
      fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
      fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
      expect(screen.getByTestId('values')).toHaveTextContent(/^$/)
    })

    it('adds a valid typed value when the input loses focus', () => {
      render(<InlineDemo />)
      fireEvent.blur(typeInto('a@b.co'))
      expect(screen.getByTestId('values')).toHaveTextContent(/^a@b\.co$/)
    })
  })
})
