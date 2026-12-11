/** Binomial coefficient C(n, k), computed multiplicatively to stay in float range. */
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  k = Math.min(k, n - k)
  let result = 1
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i
  return result
}

/**
 * Probability of drawing exactly `k` successes in `n` draws without replacement
 * from a population of `N` cards that contains `K` successes.
 */
export function hypergeometric(N: number, K: number, n: number, k: number): number {
  if (n > N) n = N
  return (choose(K, k) * choose(N - K, n - k)) / choose(N, n)
}

/** P(X >= k) */
export function atLeast(N: number, K: number, n: number, k: number): number {
  let p = 0
  for (let i = Math.max(k, 0); i <= Math.min(n, K); i++) p += hypergeometric(N, K, n, i)
  return Math.min(1, p)
}

/** Full distribution P(X = 0..n). */
export function distribution(N: number, K: number, n: number): number[] {
  return Array.from({ length: n + 1 }, (_, k) => hypergeometric(N, K, n, k))
}

/** Cards seen by the given turn: 7-card hand plus one draw per turn (none on turn 1 on the play). */
export function cardsSeen(turn: number, onThePlay: boolean): number {
  return 7 + turn - (onThePlay ? 1 : 0)
}
