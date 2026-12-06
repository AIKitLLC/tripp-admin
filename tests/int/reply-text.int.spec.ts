import { describe, it, expect } from 'vitest'
import { inspectGeneratedText } from '@/lib/tripp/reply-text'

describe('inspectGeneratedText', () => {
  it('normalises line endings and trims', () => {
    expect(inspectGeneratedText('  hi\r\nthere  ')).toEqual({ accepted: true, text: 'hi\nthere' })
    expect(inspectGeneratedText('a\rb')).toEqual({ accepted: true, text: 'a\nb' })
  })

  it('rejects empty and non-string input', () => {
    expect(inspectGeneratedText('')).toEqual({ accepted: false, reason: 'empty' })
    expect(inspectGeneratedText('   ')).toEqual({ accepted: false, reason: 'empty' })
    expect(inspectGeneratedText(123)).toEqual({ accepted: false, reason: 'empty' })
    expect(inspectGeneratedText(null)).toEqual({ accepted: false, reason: 'empty' })
    expect(inspectGeneratedText(undefined)).toEqual({ accepted: false, reason: 'empty' })
  })

  it('enforces the 6000 character default maximum', () => {
    expect(inspectGeneratedText('a'.repeat(6000)).accepted).toBe(true)
    expect(inspectGeneratedText('a'.repeat(6001))).toEqual({ accepted: false, reason: 'length' })
  })

  it('enforces a custom maximum', () => {
    expect(inspectGeneratedText('abc', 3)).toEqual({ accepted: true, text: 'abc' })
    expect(inspectGeneratedText('abcd', 3)).toEqual({ accepted: false, reason: 'length' })
  })

  it('rejects an invalid maximum', () => {
    expect(inspectGeneratedText('abc', 0)).toEqual({ accepted: false, reason: 'length' })
    expect(inspectGeneratedText('abc', 6001)).toEqual({ accepted: false, reason: 'length' })
    expect(inspectGeneratedText('abc', 1.5)).toEqual({ accepted: false, reason: 'length' })
  })

  it('rejects control, zero-width and bidi characters', () => {
    for (const bad of ['a\u0000b', 'a\u0007b', 'a\u200bb', 'a\u202eb', 'a\ufeffb']) {
      expect(inspectGeneratedText(bad)).toEqual({ accepted: false, reason: 'controls' })
    }
  })

  it('accepts tabs and ordinary newlines', () => {
    expect(inspectGeneratedText('a\tb\nc')).toEqual({ accepted: true, text: 'a\tb\nc' })
  })
})
