import { SEED_REVIEWS } from '../data/providers'
import type { Provider, Ratings, Review } from '../types'

export type ProviderStats = Ratings & { count: number; overall: number; reviews: Review[] }

export function providerStats(p: Provider, userReviews: Review[]): ProviderStats {
  const reviews = [...userReviews, ...SEED_REVIEWS]
    .filter((r) => r.providerId === p.id)
    .sort((a, b) => b.date.localeCompare(a.date))
  const count = p.legacy.count + reviews.length
  const avg = (k: keyof Ratings) => (p.legacy[k] * p.legacy.count + reviews.reduce((s, r) => s + r[k], 0)) / count
  const safety = avg('safety')
  const punctuality = avg('punctuality')
  const communication = avg('communication')
  return { count, safety, punctuality, communication, overall: (safety + punctuality + communication) / 3, reviews }
}
