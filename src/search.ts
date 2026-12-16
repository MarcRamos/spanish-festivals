import Fuse from 'fuse.js'
import { allArtists, allEditions, allFestivals } from './data'
import type { Artist, Edition, Festival } from './types'

export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/ß/g, 'ss')
    .replace(/ł/g, 'l')
    .trim()
}

export type EditionGroup = {
  festival: Festival
  year: number
  sourceUrl: string
  artists: Artist[]
}

export type SearchParams = {
  q?: string
  festival?: string
  year?: number | ''
}

export type SearchData = {
  artists: Artist[]
  editions: Edition[]
  festivals: Festival[]
}

const defaultData: SearchData = {
  artists: allArtists,
  editions: allEditions,
  festivals: allFestivals,
}

function buildFuse(artists: Artist[]) {
  const indexed = artists.map((a) => ({ ...a, _n: normalize(a.name) }))
  return new Fuse(indexed, {
    keys: ['_n'],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 2,
  })
}

let defaultFuse: ReturnType<typeof buildFuse> | null = null
function getDefaultFuse() {
  if (!defaultFuse) defaultFuse = buildFuse(allArtists)
  return defaultFuse
}

export function yearsForFestival(festivalSlug: string, editions: Edition[] = allEditions): number[] {
  const years = new Set<number>()
  for (const e of editions) {
    if (!festivalSlug || e.festivalSlug === festivalSlug) years.add(e.year)
  }
  return Array.from(years).sort((a, b) => b - a)
}

export function searchEditions(params: SearchParams, data: SearchData = defaultData): EditionGroup[] {
  const q = (params.q ?? '').trim()
  const festival = params.festival ?? ''
  const year = params.year ?? ''

  const editions = data.editions.filter((e) => {
    if (festival && e.festivalSlug !== festival) return false
    if (year !== '' && e.year !== year) return false
    return true
  })

  let matchingSlugs: Set<string> | null = null
  if (q) {
    const fuse = data === defaultData ? getDefaultFuse() : buildFuse(data.artists)
    const hits = fuse.search(normalize(q))
    matchingSlugs = new Set(hits.map((h) => h.item.slug))
  }

  const groups: EditionGroup[] = []
  for (const e of editions) {
    const fest = data.festivals.find((f) => f.slug === e.festivalSlug)
    if (!fest) continue
    const artists = e.artistSlugs
      .map((slug) => data.artists.find((a) => a.slug === slug))
      .filter((a): a is Artist => !!a)
      .filter((a) => !matchingSlugs || matchingSlugs.has(a.slug))
    if (artists.length === 0) continue
    groups.push({ festival: fest, year: e.year, sourceUrl: e.sourceUrl, artists })
  }

  groups.sort((a, b) => b.year - a.year || a.festival.name.localeCompare(b.festival.name))
  return groups
}
