import { describe, expect, it } from 'vitest'

import {
  DECK,
  DECK_SIZE,
  cardById,
  drawCards,
  type CardOrientation,
  type CardSuit,
} from '@/lib/tripp/cards'

const suits: CardSuit[] = ['wands', 'cups', 'swords', 'pentacles']

describe('tarot deck integrity', () => {
  it('contains 22 major and 56 minor cards with 14 cards per suit', () => {
    expect(DECK).toHaveLength(DECK_SIZE)
    expect(DECK).toHaveLength(78)

    const major = DECK.filter((card) => card.arcana === 'major')
    const minor = DECK.filter((card) => card.arcana === 'minor')
    expect(major).toHaveLength(22)
    expect(minor).toHaveLength(56)
    expect(major.every((card) => card.suit === null && card.rank === null)).toBe(true)

    for (const suit of suits) {
      expect(minor.filter((card) => card.suit === suit)).toHaveLength(14)
    }
  })

  it('has stable ids and complete localized card text', () => {
    expect(DECK.map((card) => card.id)).toEqual(Array.from({ length: 78 }, (_, id) => id))
    expect(new Set(DECK.map((card) => card.id)).size).toBe(78)

    for (const card of DECK) {
      expect(DECK[card.id]?.id).toBe(card.id)
      for (const text of [
        card.name,
        card.english,
        card.glyph,
        card.symbol,
        card.symbolEnglish,
        card.upright,
        card.reversed,
        card.uprightEnglish,
        card.reversedEnglish,
      ]) {
        expect(text.trim().length).toBeGreaterThan(0)
      }
    }
  })
})

describe('cardById', () => {
  it('returns the requested localized meaning for both orientations', () => {
    for (const card of DECK) {
      expect(cardById(card.id, 'upright')).toMatchObject({
        id: card.id,
        orientation: 'upright',
        meaning: card.upright,
        meaningEnglish: card.uprightEnglish,
      })
      expect(cardById(card.id, 'reversed')).toMatchObject({
        id: card.id,
        orientation: 'reversed',
        meaning: card.reversed,
        meaningEnglish: card.reversedEnglish,
      })
    }
  })

  it('rejects invalid ids and orientations', () => {
    for (const id of [-1, 78, 1.5]) {
      expect(() => cardById(id, 'upright')).toThrow('card_id')
    }
    expect(() => cardById(0, 'sideways' as CardOrientation)).toThrow('card_orientation')
  })
})

describe('drawCards', () => {
  it('draws distinct cards and never returns excluded ids', () => {
    const excluded = [0, 1, 22, 77]
    const cards = drawCards(10, excluded)
    const ids = cards.map((card) => card.id)

    expect(ids).toHaveLength(10)
    expect(new Set(ids).size).toBe(10)
    expect(ids.some((id) => excluded.includes(id))).toBe(false)
    expect(cards.every((card) => ['upright', 'reversed'].includes(card.orientation))).toBe(true)
  })

  it('rejects invalid counts and exclusion ids', () => {
    for (const count of [0, 79]) {
      expect(() => drawCards(count)).toThrow('draw_count')
    }
    expect(() => drawCards(2, Array.from({ length: 77 }, (_, id) => id))).toThrow('draw_count')

    for (const id of [-1, 78, 1.5]) {
      expect(() => drawCards(1, [id])).toThrow('card_exclusion')
    }
  })

  it('can draw every card exactly once', () => {
    const cards = drawCards(78)
    expect(cards).toHaveLength(78)
    expect(new Set(cards.map((card) => card.id))).toEqual(new Set(DECK.map((card) => card.id)))
  })
})
