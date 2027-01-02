import { beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.resetModules()
})

describe('getCustomContent', () => {
  it('should return null if content is not found in the custom-content.json file', async () => {
    vi.doMock('./custom-content.json', () => ({
      default: {
        'metadata:title': null,
      },
    }))

    const { getCustomContent } = await import('./getCustomContent')
    const result = getCustomContent(['metadata:title'])
    expect(result.metadataTitle).toEqual(null)
  })

  it('should return the content for the key passed in if it exists in the custom-content.json file', async () => {
    vi.doMock('./custom-content.json', () => ({
      default: {
        'metadata:title': 'Custom Title',
        'homepage:heading': 'Custom Heading',
      },
    }))

    const { getCustomContent } = await import('./getCustomContent')
    const result = getCustomContent(['metadata:title', 'homepage:heading'])
    expect(result.metadataTitle).toEqual('Custom Title')
    expect(result.homepageHeading).toEqual('Custom Heading')
  })
})
