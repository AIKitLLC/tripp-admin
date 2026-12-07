import { describe, it, expect } from 'vitest'
import {
  SPREAD_CONFIGS,
  SPREAD_IDS,
  LISTING_SPREAD_COUNTS,
  getSpreadConfig,
  snapshotSpread,
  validateSpreadConfig,
} from '@/lib/tripp/spreads'

const validThree = () => structuredClone(SPREAD_CONFIGS.find((s) => s.id === 'three')!)

describe('SPREAD_CONFIGS', () => {
  it('every entry passes validateSpreadConfig', () => {
    for (const spread of SPREAD_CONFIGS) {
      expect(validateSpreadConfig(spread), spread.id).not.toBeNull()
    }
  })

  it('has the expected ids in order', () => {
    expect(SPREAD_CONFIGS.map((s) => s.id)).toEqual([...SPREAD_IDS])
  })

  it('counts match LISTING_SPREAD_COUNTS and positions.length', () => {
    for (const spread of SPREAD_CONFIGS) {
      expect(spread.count, spread.id).toBe(LISTING_SPREAD_COUNTS[spread.id])
      expect(spread.positions, spread.id).toHaveLength(spread.count)
    }
  })
})

describe('getSpreadConfig', () => {
  it('returns a deep-frozen copy', () => {
    const config = getSpreadConfig('three')
    expect(config).not.toBeNull()
    expect(Object.isFrozen(config)).toBe(true)
    expect(Object.isFrozen(config?.positions)).toBe(true)
    expect(Object.isFrozen(config?.positions[0])).toBe(true)
    expect(Object.isFrozen(config?.positions[0]?.label)).toBe(true)
    expect(Object.isFrozen(config?.name)).toBe(true)
  })

  it('returns fresh copies, not shared references', () => {
    expect(getSpreadConfig('three')).not.toBe(getSpreadConfig('three'))
  })

  it('returns null for an unknown id', () => {
    expect(getSpreadConfig('nope')).toBeNull()
  })
})

describe('validateSpreadConfig', () => {
  const reject = (mutate: (config: Record<string, unknown>) => void) => {
    const config = validThree() as unknown as Record<string, unknown>
    mutate(config)
    expect(validateSpreadConfig(config)).toBeNull()
  }

  it('accepts a valid config', () => {
    expect(validateSpreadConfig(validThree())).not.toBeNull()
  })

  it('rejects null, arrays, and strings', () => {
    const values: unknown[] = [null, [], 'three']
    for (const value of values) {
      expect(validateSpreadConfig(value), JSON.stringify(value)).toBeNull()
    }
  })

  it('rejects an extra key', () => {
    reject((c) => {
      c.extra = 'x'
    })
  })

  it('rejects a missing key', () => {
    reject((c) => {
      delete c.version
    })
  })

  it('rejects an unknown id', () => {
    reject((c) => {
      c.id = 'nope'
    })
  })

  it('rejects an invalid version string', () => {
    reject((c) => {
      c.version = 'Not Valid!'
    })
  })

  it('rejects a count that does not match positions.length', () => {
    reject((c) => {
      c.count = 2
    })
  })

  it('rejects a developer_listing count that does not match LISTING_SPREAD_COUNTS', () => {
    reject((c) => {
      const positions = c.positions as Array<Record<string, unknown>>
      positions.push({ ...positions[0], id: 'extra' })
      c.count = 4
    })
  })

  it('rejects duplicate position ids', () => {
    reject((c) => {
      const positions = c.positions as Array<{ id: string }>
      positions[1].id = positions[0].id
    })
  })

  it('rejects a position id that does not match the pattern', () => {
    reject((c) => {
      const positions = c.positions as Array<{ id: string }>
      positions[0].id = '9bad'
    })
  })

  it('rejects empty localized text', () => {
    reject((c) => {
      ;(c.name as { vi: string }).vi = ''
    })
  })

  it('rejects localized text longer than 1000 characters', () => {
    reject((c) => {
      ;(c.description as { vi: string }).vi = 'x'.repeat(1001)
    })
  })

  it('rejects proposed other than true', () => {
    reject((c) => {
      c.proposed = false
    })
  })

  it('rejects a different provenance', () => {
    reject((c) => {
      c.provenance = 'original'
    })
  })
})

describe('snapshotSpread', () => {
  it('throws spread_config when count does not match the positions', () => {
    const invalid = { ...validThree(), count: 2 }
    expect(() => snapshotSpread(invalid)).toThrow('spread_config')
  })
})
