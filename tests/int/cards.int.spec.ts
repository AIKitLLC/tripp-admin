import { describe, it, expect } from 'vitest'
import { DECK, DECK_SIZE, cardById, drawCards } from '@/lib/tripp/cards'

const SUITS = ['wands', 'cups', 'swords', 'pentacles'] as const

describe('DECK integrity', () => {
  it('has exactly 78 cards', () => {
    expect(DECK_SIZE).toBe(78)
    expect(DECK).toHaveLength(78)
  })

  it('has 22 major arcana cards with null suit and rank', () => {
    const majors = DECK.filter((card) => card.arcana === 'major')
    expect(majors).toHaveLength(22)
    for (const card of majors) {
      expect(card.suit).toBeNull()
      expect(card.rank).toBeNull()
    }
  })

  it('has 14 minor arcana cards per suit', () => {
    const minors = DECK.filter((card) => card.arcana === 'minor')
    expect(minors).toHaveLength(56)
    for (const suit of SUITS) {
      const cards = minors.filter((card) => card.suit === suit)
      expect(cards).toHaveLength(14)
      expect(new Set(cards.map((card) => card.rank)).size).toBe(14)
    }
  })

  it('has unique ids 0..77 matching the array index', () => {
    expect(new Set(DECK.map((card) => card.id)).size).toBe(78)
    expect([...DECK.map((card) => card.id)].sort((a, b) => a - b)).toEqual(
      Array.from({ length: DECK_SIZE }, (_, i) => i)
    )
    for (const [index, card] of DECK.entries()) {
      expect(card.id).toBe(index)
    }
  })

  it('gives every card non-empty bilingual text and artwork references', () => {
    for (const card of DECK) {
      for (const field of [
        'name',
        'english',
        'glyph',
        'symbol',
        'symbolEnglish',
        'upright',
        'reversed',
        'uprightEnglish',
        'reversedEnglish',
      ] as const) {
        expect(card[field], `${field} on card ${card.id}`).toBeTruthy()
      }
    }
  })
})

describe('cardById', () => {
  it('returns the matching meaning for each orientation', () => {
    expect(cardById(0, 'upright').meaning).toBe(DECK[0].upright)
    expect(cardById(0, 'upright').meaningEnglish).toBe(DECK[0].uprightEnglish)
    expect(cardById(0, 'reversed').meaning).toBe(DECK[0].reversed)
    expect(cardById(0, 'reversed').meaningEnglish).toBe(DECK[0].reversedEnglish)
    expect(cardById(0, 'upright').orientation).toBe('upright')
  })

  it('throws card_id for out-of-range or non-integer ids', () => {
    for (const id of [-1, 78, 1.5]) {
      expect(() => cardById(id, 'upright')).toThrowError('card_id')
    }
  })

  it('throws card_orientation for an invalid orientation', () => {
    expect(() => cardById(0, 'sideways' as never)).toThrowError('card_orientation')
  })
})

describe('drawCards', () => {
  it('returns the requested number of distinct cards', () => {
    const drawn = drawCards(5)
    expect(drawn).toHaveLength(5)
    expect(new Set(drawn.map((card) => card.id)).size).toBe(5)
  })

  it('never returns an excluded id', () => {
    const drawn = drawCards(10, [0, 1, 2, 3, 4, 5, 6, 7])
    expect(drawn.some((card) => card.id <= 7)).toBe(false)
  })

  it('throws draw_count for zero, 79, or more than remain after exclusions', () => {
    expect(() => drawCards(0)).toThrowError('draw_count')
    expect(() => drawCards(79)).toThrowError('draw_count')
    expect(() => drawCards(5, Array.from({ length: 74 }, (_, i) => i))).toThrowError('draw_count')
  })

  it('throws card_exclusion for an invalid exclusion id', () => {
    expect(() => drawCards(1, [-1])).toThrowError('card_exclusion')
    expect(() => drawCards(1, [78])).toThrowError('card_exclusion')
    expect(() => drawCards(1, [1.5])).toThrowError('card_exclusion')
  })

  it('can return the whole deck, each card exactly once', () => {
    const drawn = drawCards(DECK_SIZE)
    expect(new Set(drawn.map((card) => card.id)).size).toBe(DECK_SIZE)
  })

  it('only assigns upright or reversed orientation', () => {
    for (const card of drawCards(20)) {
      expect(['upright', 'reversed']).toContain(card.orientation)
    }
  })
})
