import { describe, expect, it } from 'vitest'

import { inspectGeneratedText } from '@/lib/tripp/reply-text'

describe('inspectGeneratedText', () => {
  it('normalizes line endings and trims accepted text', () => {
    expect(inspectGeneratedText('  hi\r\nthere  ')).toEqual({ accepted: true, text: 'hi\nthere' })
    expect(inspectGeneratedText('a\rb')).toEqual({ accepted: true, text: 'a\nb' })
    expect(inspectGeneratedText('a\tb\nc')).toEqual({ accepted: true, text: 'a\tb\nc' })
  })

  it.each(['', '   ', 123, null, undefined, {}])('rejects empty or non-string input %j', (value) => {
    expect(inspectGeneratedText(value)).toEqual({ accepted: false, reason: 'empty' })
  })

  it('rejects text over the limit and invalid maximum values', () => {
    expect(inspectGeneratedText('a'.repeat(6001))).toEqual({ accepted: false, reason: 'length' })
    expect(inspectGeneratedText('abcd', 3)).toEqual({ accepted: false, reason: 'length' })
    for (const maximum of [0, 6001, 1.5, Number.NaN]) {
      expect(inspectGeneratedText('valid', maximum)).toEqual({ accepted: false, reason: 'length' })
    }
  })

  it.each(['a\u200bb', 'a\x07b', 'a\u202eb'])('rejects control, zero-width, or bidi characters', (value) => {
    expect(inspectGeneratedText(value)).toEqual({ accepted: false, reason: 'controls' })
  })
})
