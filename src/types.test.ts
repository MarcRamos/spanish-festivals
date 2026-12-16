import { describe, it, expect } from 'vitest'
import { spotifyLink, youtubeMusicLink } from './types'

describe('spotifyLink', () => {
  it('uses search fallback when no id', () => {
    expect(spotifyLink({ slug: 'x', name: 'Foo Bar' })).toBe(
      'https://open.spotify.com/search/Foo%20Bar',
    )
  })

  it('uses verified artist id when present', () => {
    expect(spotifyLink({ slug: 'x', name: 'Foo', spotifyId: 'abc123' })).toBe(
      'https://open.spotify.com/artist/abc123',
    )
  })
})

describe('youtubeMusicLink', () => {
  it('uses search fallback when no id', () => {
    expect(youtubeMusicLink({ slug: 'x', name: 'Foo Bar' })).toBe(
      'https://music.youtube.com/search?q=Foo%20Bar',
    )
  })

  it('uses verified channel id when present', () => {
    expect(youtubeMusicLink({ slug: 'x', name: 'Foo', youtubeMusicId: 'UC123' })).toBe(
      'https://music.youtube.com/channel/UC123',
    )
  })
})
