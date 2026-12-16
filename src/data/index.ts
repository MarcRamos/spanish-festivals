import festivals from './festivals.json'
import editions from './editions.json'
import artists from './artists.json'
import type { Festival, Edition, Artist } from '../types'

export const allFestivals = festivals as Festival[]
export const allEditions = editions as Edition[]
export const allArtists = artists as Artist[]

export function artistBySlug(slug: string) {
  return allArtists.find(a => a.slug === slug)
}
export function festivalBySlug(slug: string) {
  return allFestivals.find(f => f.slug === slug)
}
export function editionsByFestival(slug: string) {
  return allEditions.filter(e => e.festivalSlug === slug)
}
export function editionsByYear(year: number) {
  return allEditions.filter(e => e.year === year)
}
export function editionsByArtist(slug: string) {
  return allEditions.filter(e => e.artistSlugs.includes(slug))
}
