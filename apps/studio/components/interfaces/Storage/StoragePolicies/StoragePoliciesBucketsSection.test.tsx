import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { BucketsPolicies } from './StoragePoliciesBucketsSection'
import { customRender } from '@/tests/lib/custom-render'

function createBaseProps() {
  return {
    buckets: [],
    setSearch: vi.fn(),
    actions: {
      addPolicy: vi.fn(),
      editPolicy: vi.fn(),
      deletePolicy: vi.fn(),
    },
    pagination: {
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
    },
  }
}

describe('BucketsPolicies', () => {
  it('keeps the search input mounted alongside the empty-search state when a search returns no buckets', async () => {
    const user = userEvent.setup()
    const props = createBaseProps()

    customRender(<BucketsPolicies {...props} search="nonexistent" debouncedSearch="nonexistent" />)

    const input = screen.getByPlaceholderText('Filter buckets')
    expect(input).toBeInTheDocument()
    expect(input).toHaveValue('nonexistent')
    expect(screen.getByText('No results found')).toBeInTheDocument()
    expect(
      screen.queryByText('Create a bucket first to start writing policies')
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(props.setSearch).toHaveBeenCalledWith('')

    props.setSearch.mockClear()
    await user.click(screen.getByRole('button', { name: 'Reset filter' }))
    expect(props.setSearch).toHaveBeenCalledWith('')
  })

  it('hides the search input and renders the empty-buckets placeholder when there are no buckets and no search', () => {
    const props = createBaseProps()

    customRender(<BucketsPolicies {...props} search="" debouncedSearch="" />)

    expect(screen.queryByPlaceholderText('Filter buckets')).not.toBeInTheDocument()
    expect(screen.getByText('Create a bucket first to start writing policies')).toBeInTheDocument()
    expect(screen.queryByText('No results found')).not.toBeInTheDocument()
    expect(screen.queryByText('Loading buckets...')).not.toBeInTheDocument()
  })

  it('shows the pending indicator instead of no-results while placeholder data is refetching for a search', () => {
    const props = createBaseProps()

    customRender(
      <BucketsPolicies
        {...props}
        search="assets"
        debouncedSearch="assets"
        isPlaceholderData={true}
      />
    )

    expect(screen.getByPlaceholderText('Filter buckets')).toBeInTheDocument()
    expect(screen.getByText('Loading buckets...')).toBeInTheDocument()
    expect(screen.queryByText('No results found')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Create a bucket first to start writing policies')
    ).not.toBeInTheDocument()
  })

  it('keeps the search input mounted while clearing a zero-match search until unfiltered buckets settle', () => {
    const props = createBaseProps()
    const { rerender } = customRender(
      <BucketsPolicies
        {...props}
        search="nonexistent"
        debouncedSearch="nonexistent"
        isPlaceholderData={false}
      />
    )

    const input = screen.getByPlaceholderText('Filter buckets')
    expect(screen.getByText('No results found')).toBeInTheDocument()

    rerender(
      <BucketsPolicies
        {...props}
        search=""
        debouncedSearch="nonexistent"
        isPlaceholderData={false}
      />
    )
    expect(screen.getByPlaceholderText('Filter buckets')).toBe(input)
    expect(screen.queryByText('No results found')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Create a bucket first to start writing policies')
    ).not.toBeInTheDocument()
    expect(screen.getByText('Loading buckets...')).toBeInTheDocument()

    rerender(<BucketsPolicies {...props} search="" debouncedSearch="" isPlaceholderData={true} />)
    expect(screen.getByPlaceholderText('Filter buckets')).toBe(input)
    expect(screen.queryByText('No results found')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Create a bucket first to start writing policies')
    ).not.toBeInTheDocument()
    expect(screen.getByText('Loading buckets...')).toBeInTheDocument()

    rerender(<BucketsPolicies {...props} search="" debouncedSearch="" isPlaceholderData={false} />)
    expect(screen.queryByPlaceholderText('Filter buckets')).not.toBeInTheDocument()
    expect(screen.queryByText('Loading buckets...')).not.toBeInTheDocument()
    expect(screen.getByText('Create a bucket first to start writing policies')).toBeInTheDocument()
  })
})
