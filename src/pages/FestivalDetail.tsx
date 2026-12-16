import { Link, useParams } from 'react-router-dom'
import { artistBySlug, editionsByFestival, festivalBySlug } from '../data'

export default function FestivalDetail() {
  const { slug } = useParams()
  const festival = slug ? festivalBySlug(slug) : undefined
  if (!festival) {
    return (
      <main className="page">
        <h1>Festival not found</h1>
        <p><Link to="/">Back to search</Link></p>
      </main>
    )
  }

  const editions = [...editionsByFestival(festival.slug)].sort((a, b) => b.year - a.year)

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">
          <Link to="/">Search</Link> / Festival
        </p>
        <h1>{festival.name}</h1>
        <p className="lede">
          {festival.city}, Spain
          {festival.website && (
            <>
              {' · '}
              <a href={festival.website} target="_blank" rel="noopener noreferrer">
                Official site
              </a>
            </>
          )}
        </p>
      </header>

      {editions.length === 0 ? (
        <p className="empty-state">No editions in the archive yet.</p>
      ) : (
        <div className="results">
          {editions.map((e) => (
            <section key={e.year} className="edition-card">
              <div className="edition-card-header">
                <h2>
                  <Link to={`/years/${e.year}`}>{e.year}</Link>
                </h2>
                <p className="edition-meta">
                  {e.artistSlugs.length} artist{e.artistSlugs.length === 1 ? '' : 's'} ·{' '}
                  <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer">
                    source
                  </a>
                </p>
              </div>
              <ul className="artist-list">
                {e.artistSlugs.map((s) => {
                  const a = artistBySlug(s)
                  return (
                    <li key={s}>
                      {a ? <Link to={`/artists/${a.slug}`}>{a.name}</Link> : s}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
