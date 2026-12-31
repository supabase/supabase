import { describe, expect, it } from 'vitest'

import { extractIso2FromFeatureProps } from './geo'

describe('extractIso2FromFeatureProps', () => {
  it.each([
    { name: 'Czechia', id: '203', iso2: 'CZ' },
    { name: 'Dominican Rep.', id: '214', iso2: 'DO' },
    { name: 'Dem. Rep. Congo', id: '180', iso2: 'CD' },
    { name: 'Antigua and Barb.', id: '028', iso2: 'AG' },
    { name: 'Antigua and Barb.', id: 28, iso2: 'AG' },
  ])('matches $name (ID $id) to its request count key', ({ name, id, iso2 }) => {
    expect(extractIso2FromFeatureProps({ name }, id)).toBe(iso2)
  })

  it('prefers an explicit two-letter code over the name and map ID', () => {
    expect(extractIso2FromFeatureProps({ ISO_A2: 'gb', name: 'Brazil' }, '203')).toBe('GB')
  })

  it('preserves an exact country name match', () => {
    expect(extractIso2FromFeatureProps({ name: 'Congo' }, '180')).toBe('CG')
  })

  it.each(['001', '999', 'XXX', '-99', -99, undefined])(
    'leaves unknown regions unmatched for ID %s',
    (id) => {
      expect(extractIso2FromFeatureProps({ name: 'Unknown' }, id)).toBeUndefined()
    }
  )
})
