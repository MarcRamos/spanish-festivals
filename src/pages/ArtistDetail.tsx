import { Link, useParams } from 'react-router-dom'
import { artistBySlug, editionsByArtist, festivalBySlug } from '../data'

export default function ArtistDetail() {
  const { slug } = useParams()
  const artist = slug ? artistBySlug(slug) : undefined
  if (!artist) {
    return (
      <main className="page">
        <h1>Artist not found</h1>
        <p><Link to="/">Back to search</Link></p>
      </main>
    )
  }

  const editions = [...editionsByArtist(artist.slug)].sort(
    (a, b) => b.year - a.year || a.festivalSlug.localeCompare(b.festivalSlug),
  )

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">
          <Link to="/">Search</Link> / Artist
        </p>
        <h1>{artist.name}</h1>
        <p className="lede">
          {editions.length} appearance{editions.length === 1 ? '' : 's'} in the archive.
        </p>
      </header>

      {editions.length === 0 ? (
        <p className="empty-state">No appearances in the archive yet.</p>
      ) : (
        <ul className="appearance-list">
          {editions.map((e) => {
            const f = festivalBySlug(e.festivalSlug)
            return (
              <li key={`${e.festivalSlug}-${e.year}`} className="appearance-item">
                <Link to={`/festivals/${e.festivalSlug}`}>{f?.name ?? e.festivalSlug}</Link>
                <span className="appearance-sep">·</span>
                <Link to={`/years/${e.year}`}>{e.year}</Link>
                <span className="appearance-sep">·</span>
                <span className="muted">{f?.city ?? ''}</span>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
