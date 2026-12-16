import { describe, expect, it } from 'vitest'
import { normalize, searchEditions, yearsForFestival } from './search'
import type { Artist, Edition, Festival } from './types'

const festivals: Festival[] = [
  { slug: 'primavera-sound', name: 'Primavera Sound', city: 'Barcelona', country: 'ES' },
  { slug: 'mad-cool', name: 'Mad Cool', city: 'Madrid', country: 'ES' },
]

const artists: Artist[] = [
  { slug: 'radiohead', name: 'Radiohead' },
  { slug: 'rosalia', name: 'Rosalía' },
  { slug: 'the-strokes', name: 'The Strokes' },
  { slug: 'hinds', name: 'Hinds' },
]

const editions: Edition[] = [
  {
    festivalSlug: 'primavera-sound',
    year: 2024,
    artistSlugs: ['radiohead', 'rosalia'],
    sourceUrl: 'https://example.com/ps24',
  },
  {
    festivalSlug: 'mad-cool',
    year: 2025,
    artistSlugs: ['the-strokes', 'hinds', 'rosalia'],
    sourceUrl: 'https://example.com/mc25',
  },
]

const data = { festivals, artists, editions }

describe('normalize', () => {
  it('lowercases and removes diacritics', () => {
    expect(normalize('Rosalía')).toBe('rosalia')
    expect(normalize('  Arde Bogotá  ')).toBe('arde bogota')
    expect(normalize('Måneskin')).toBe('maneskin')
  })
})

describe('yearsForFestival', () => {
  it('returns all years when no festival is selected', () => {
    expect(yearsForFestival('', editions)).toEqual([2025, 2024])
  })

  it('returns years for a specific festival', () => {
    expect(yearsForFestival('mad-cool', editions)).toEqual([2025])
  })
})

describe('searchEditions', () => {
  it('groups results by edition sorted by year desc', () => {
    const groups = searchEditions({}, data)
    expect(groups.map((g) => `${g.festival.slug}-${g.year}`)).toEqual([
      'mad-cool-2025',
      'primavera-sound-2024',
    ])
  })

  it('filters by festival', () => {
    const groups = searchEditions({ festival: 'primavera-sound' }, data)
    expect(groups).toHaveLength(1)
    expect(groups[0].festival.slug).toBe('primavera-sound')
  })

  it('filters by year', () => {
    const groups = searchEditions({ year: 2025 }, data)
    expect(groups).toHaveLength(1)
    expect(groups[0].year).toBe(2025)
  })

  it('matches artist names with fuzzy/diacritic-insensitive search', () => {
    const groups = searchEditions({ q: 'rosali' }, data)
    expect(groups).toHaveLength(2)
    expect(groups.every((g) => g.artists.every((a) => a.slug === 'rosalia'))).toBe(true)
  })

  it('combines text search with festival and year filters', () => {
    const groups = searchEditions({ q: 'rosalia', festival: 'mad-cool', year: 2025 }, data)
    expect(groups).toHaveLength(1)
    expect(groups[0].festival.slug).toBe('mad-cool')
    expect(groups[0].artists.map((a) => a.slug)).toEqual(['rosalia'])
  })

  it('returns empty when nothing matches', () => {
    const groups = searchEditions({ q: 'zzzzzzzzz' }, data)
    expect(groups).toEqual([])
  })

  it('keeps artist order from the edition', () => {
    const groups = searchEditions({ festival: 'mad-cool', year: 2025 }, data)
    expect(groups[0].artists.map((a) => a.slug)).toEqual(['the-strokes', 'hinds', 'rosalia'])
  })
})
