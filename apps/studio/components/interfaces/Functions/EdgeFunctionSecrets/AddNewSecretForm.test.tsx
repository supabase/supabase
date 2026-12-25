import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { AddNewSecretForm } from './AddNewSecretForm'
import type { ProjectSecret } from '@/data/secrets/secrets-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const multilineValue = '-----BEGIN CERTIFICATE-----\nline2\nline3\n-----END CERTIFICATE-----'

const mockSecretsApi = () => {
  const requests: Array<{ ref: string | undefined; body: unknown }> = []
  addAPIMock({
    method: 'post',
    path: '/v1/projects/:ref/secrets',
    response: async ({ request, params }) => {
      requests.push({ ref: params.ref as string | undefined, body: await request.json() })
      // The endpoint answers 201 with no body
      return new HttpResponse(null, { status: 201 })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/secrets',
    response: () => HttpResponse.json<ProjectSecret[]>([]),
  })
  return requests
}

describe('AddNewSecretForm', () => {
  test('keeps pasted text that holds no secret in the field', async () => {
    mockSecretsApi()
    customRender(<AddNewSecretForm />)

    const nameInput = screen.getByPlaceholderText('e.g. CLIENT_KEY')
    await userEvent.click(nameInput)
    await userEvent.paste('MY KEY=1')

    expect(nameInput).toHaveValue('MY KEY=1')
  })

  test('clears the missing name error when a name is pasted', async () => {
    mockSecretsApi()
    customRender(<AddNewSecretForm />)

    const valueTextarea = screen.getAllByRole('textbox').find((el) => el.tagName === 'TEXTAREA')
    if (!valueTextarea) throw new Error('Expected the secret value field to be a textarea')
    await userEvent.type(valueTextarea, 'value')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Please provide a name for your secret')).toBeInTheDocument()

    await userEvent.click(screen.getByPlaceholderText('e.g. CLIENT_KEY'))
    await userEvent.paste('MY KEY=1')

    await waitFor(() => {
      expect(screen.queryByText('Please provide a name for your secret')).not.toBeInTheDocument()
    })
  })

  test('reads a pasted .env file the way the CLI does', async () => {
    const requests = mockSecretsApi()
    customRender(<AddNewSecretForm />)

    await userEvent.click(screen.getByPlaceholderText('e.g. CLIENT_KEY'))
    await userEvent.paste(
      [
        '# Stripe',
        'export STRIPE_KEY=sk_test_123 # test mode',
        '#OLD_KEY=unused',
        'SSL_CERT="-----BEGIN CERTIFICATE-----',
        'MIIB',
        '-----END CERTIFICATE-----"',
      ].join('\n')
    )
    fireEvent.click(screen.getByRole('button', { name: 'Bulk save' }))

    await waitFor(() => {
      expect(requests).toEqual([
        {
          ref: 'default',
          body: [
            { name: 'STRIPE_KEY', value: 'sk_test_123' },
            {
              name: 'SSL_CERT',
              value: '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----',
            },
          ],
        },
      ])
    })
  })

  test('submits a multiline value with newlines intact', async () => {
    const requests = mockSecretsApi()

    customRender(<AddNewSecretForm />)

    const nameInput = screen.getByPlaceholderText('e.g. CLIENT_KEY')
    const saveButton = screen.getByRole('button', { name: 'Save' })

    await userEvent.type(nameInput, 'SSL_CERT')

    // The value field must be a textarea so multiline pastes are preserved
    const textareas = screen.getAllByRole('textbox')
    const valueTextarea = textareas.find((el) => el.tagName === 'TEXTAREA')
    if (!valueTextarea) throw new Error('Expected the secret value field to be a textarea')
    await userEvent.click(valueTextarea)
    await userEvent.paste(multilineValue)

    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(requests).toEqual([
        {
          ref: 'default',
          body: [{ name: 'SSL_CERT', value: multilineValue }],
        },
      ])
    })
  })
})
