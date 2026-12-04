import { describe, expect, it } from 'vitest'

import { quickOptionsMetadata, normalizeQuickOptions } from '@/lib/tripp/quick-options'

const readingId = '123e4567-e89b-42d3-a456-426614174000'

describe('normalizeQuickOptions', () => {
  it('returns an empty array for non-array input', () => {
    expect(normalizeQuickOptions(undefined)).toEqual([])
    expect(normalizeQuickOptions('First')).toEqual([])
    expect(normalizeQuickOptions({ 0: 'First' })).toEqual([])
  })

  it('keeps at most five options and drops case-insensitive duplicates', () => {
    expect(normalizeQuickOptions(['One', 'Two', 'Three', 'Four', 'Five', 'Six'])).toEqual([
      'One', 'Two', 'Three', 'Four', 'Five',
    ])
    expect(normalizeQuickOptions(['Option', ' option ', 'OPTION'])).toEqual(['Option'])
  })

  it.each([
    'See https://x.com',
    'visit example.com',
    'use **bold**',
    'line\nbreak',
    '<script>',
  ])('drops formatted, linked, or multiline option %j', (option) => {
    expect(normalizeQuickOptions([option])).toEqual([])
  })

  it('enforces character and UTF-8 byte limits', () => {
    expect(normalizeQuickOptions(['a'.repeat(181)])).toEqual([])
    expect(normalizeQuickOptions(['😀'.repeat(129)])).toEqual([])
    expect(normalizeQuickOptions(['a'.repeat(180)])).toHaveLength(1)
  })
})

describe('quickOptionsMetadata', () => {
  it('rejects invalid language and reading id values', () => {
    expect(quickOptionsMetadata({ quickOptions: ['First'], quickOptionsLanguage: 'xx', quickOptionsReadingId: readingId })).toEqual({})
    expect(quickOptionsMetadata({ quickOptions: ['First'], quickOptionsLanguage: 'en', quickOptionsReadingId: 'not-a-uuid' })).toEqual({})
    expect(quickOptionsMetadata({ quickOptionsLanguage: 'en', quickOptionsReadingId: readingId })).toEqual({})
  })

  it('round-trips valid metadata and accepts a null reading id', () => {
    const value = { quickOptions: ['First'], quickOptionsLanguage: 'en', quickOptionsReadingId: readingId }
    expect(quickOptionsMetadata(value)).toEqual(value)
    expect(quickOptionsMetadata({ ...value, quickOptionsReadingId: null })).toEqual({
      ...value,
      quickOptionsReadingId: null,
    })
  })
})
