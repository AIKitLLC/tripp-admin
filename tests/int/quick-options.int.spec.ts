import { describe, it, expect } from 'vitest'
import {
  MAX_QUICK_OPTIONS,
  normalizeQuickOptions,
  quickOptionsField,
  quickOptionsMetadata,
} from '@/lib/tripp/quick-options'

const READING_ID = '123e4567-e89b-42d3-a456-426655440000'

describe('normalizeQuickOptions', () => {
  it('returns an empty array for non-array input', () => {
    expect(normalizeQuickOptions(undefined)).toEqual([])
    expect(normalizeQuickOptions(null)).toEqual([])
    expect(normalizeQuickOptions('a,b')).toEqual([])
    expect(normalizeQuickOptions(42)).toEqual([])
  })

  it('keeps at most MAX_QUICK_OPTIONS entries', () => {
    const input = ['one', 'two', 'three', 'four', 'five', 'six', 'seven']
    expect(normalizeQuickOptions(input)).toEqual(input.slice(0, MAX_QUICK_OPTIONS))
  })

  it('trims entries and drops empty ones', () => {
    expect(normalizeQuickOptions(['  alpha  ', '   '])).toEqual(['alpha'])
  })

  it('drops entries longer than 180 characters', () => {
    expect(normalizeQuickOptions(['a'.repeat(180)])).toHaveLength(1)
    expect(normalizeQuickOptions(['a'.repeat(181)])).toEqual([])
  })

  it('drops entries larger than 512 UTF-8 bytes even when they fit 180 characters', () => {
    expect(normalizeQuickOptions(['\u{1F600}'.repeat(120)])).toHaveLength(1)
    expect(normalizeQuickOptions(['\u{1F600}'.repeat(150)])).toEqual([])
  })

  it('drops entries with tabs, newlines, markup or URLs', () => {
    for (const bad of [
      'a\tb',
      'a\nb',
      'a<b',
      'a>b',
      'a`b',
      'a*b',
      'a_b',
      'a[b',
      'a]b',
      'a#b',
      'visit https://example.com',
      'go to www.example.com',
      'see example.com',
    ]) {
      expect(normalizeQuickOptions([bad]), JSON.stringify(bad)).toEqual([])
    }
  })

  it('drops entries containing zero-width characters', () => {
    expect(normalizeQuickOptions(['alp\u200bha'])).toEqual([])
  })

  it('skips non-string entries', () => {
    expect(normalizeQuickOptions([1, null, 'ok', {}] as never[])).toEqual(['ok'])
  })

  it('de-duplicates case- and normalization-insensitively', () => {
    expect(normalizeQuickOptions(['Co\u0301', 'co\u0301', 'CO\u0301'])).toHaveLength(1)
  })
})

describe('quickOptionsField', () => {
  it('returns no key when there is nothing usable', () => {
    expect(quickOptionsField({})).toEqual({})
    expect(quickOptionsField({ quick_options: [] })).toEqual({})
  })

  it('returns normalized quickOptions when present', () => {
    expect(quickOptionsField({ quick_options: [' a ', 'a', 'b'] })).toEqual({ quickOptions: ['a', 'b'] })
  })
})

describe('quickOptionsMetadata', () => {
  it('accepts a supported language and a UUID v4 reading id', () => {
    expect(
      quickOptionsMetadata({ quickOptions: ['a'], quickOptionsLanguage: 'vi', quickOptionsReadingId: READING_ID })
    ).toEqual({ quickOptions: ['a'], quickOptionsLanguage: 'vi', quickOptionsReadingId: READING_ID })
  })

  it('accepts a null reading id', () => {
    expect(
      quickOptionsMetadata({ quickOptions: ['a'], quickOptionsLanguage: 'en', quickOptionsReadingId: null })
    ).toEqual({ quickOptions: ['a'], quickOptionsLanguage: 'en', quickOptionsReadingId: null })
  })

  it('rejects an unsupported language', () => {
    expect(
      quickOptionsMetadata({ quickOptions: ['a'], quickOptionsLanguage: 'de', quickOptionsReadingId: null })
    ).toEqual({})
  })

  it('rejects a malformed reading id', () => {
    expect(
      quickOptionsMetadata({ quickOptions: ['a'], quickOptionsLanguage: 'vi', quickOptionsReadingId: 'nope' })
    ).toEqual({})
  })

  it('returns nothing for non-object input', () => {
    expect(quickOptionsMetadata('nope')).toEqual({})
    expect(quickOptionsMetadata(null)).toEqual({})
    expect(quickOptionsMetadata({})).toEqual({})
  })
})
