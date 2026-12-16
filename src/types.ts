export interface Festival {
  slug: string
  name: string
  city: string
  country: 'ES'
  website?: string
}

export interface Edition {
  festivalSlug: string
  year: number
  artistSlugs: string[]
  sourceUrl: string
  notes?: string
}

export interface Artist {
  slug: string
  name: string
  spotifyId?: string
  youtubeMusicId?: string
}

export type LinkState = 'verified' | 'fallback'

export function spotifyLink(a: Artist): string {
  return a.spotifyId
    ? `https://open.spotify.com/artist/${a.spotifyId}`
    : `https://open.spotify.com/search/${encodeURIComponent(a.name)}`
}

export function youtubeMusicLink(a: Artist): string {
  return a.youtubeMusicId
    ? `https://music.youtube.com/channel/${a.youtubeMusicId}`
    : `https://music.youtube.com/search?q=${encodeURIComponent(a.name)}`
}

export function linkState(a: Artist): LinkState {
  return a.spotifyId || a.youtubeMusicId ? 'verified' : 'fallback'
}
