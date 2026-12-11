import { describe, expect, it } from 'vitest'
import { atLeast, cardsSeen, choose, distribution, hypergeometric } from './hypergeometric'

describe('choose', () => {
  it('computes binomial coefficients', () => {
    expect(choose(5, 2)).toBe(10)
    expect(choose(60, 7)).toBe(386206920)
    expect(choose(3, 5)).toBe(0)
  })
})

describe('hypergeometric', () => {
  it('matches the known probability of a 4-of in the opening hand', () => {
    // P(at least one copy of a 4-of in 7 cards from 60) ≈ 39.95%
    expect(atLeast(60, 4, 7, 1)).toBeCloseTo(0.3995, 4)
  })

  it('distribution sums to 1', () => {
    const total = distribution(60, 24, 7).reduce((a, b) => a + b, 0)
    expect(total).toBeCloseTo(1, 10)
  })

  it('returns 0 when there are not enough successes', () => {
    expect(hypergeometric(60, 2, 7, 3)).toBe(0)
    expect(atLeast(60, 0, 7, 1)).toBe(0)
  })

  it('clamps draws to the deck size', () => {
    expect(atLeast(10, 3, 20, 3)).toBeCloseTo(1, 10)
  })
})

describe('cardsSeen', () => {
  it('accounts for play/draw', () => {
    expect(cardsSeen(1, true)).toBe(7)
    expect(cardsSeen(1, false)).toBe(8)
    expect(cardsSeen(4, true)).toBe(10)
  })
})
