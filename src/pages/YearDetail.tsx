import { Link, useParams } from 'react-router-dom'
import { artistBySlug, editionsByYear, festivalBySlug } from '../data'

export default function YearDetail() {
  const { year } = useParams()
  const y = Number(year)
  const editions =
    Number.isInteger(y) && year ? [...editionsByYear(y)].sort((a, b) => {
      const fa = festivalBySlug(a.festivalSlug)?.name ?? a.festivalSlug
      const fb = festivalBySlug(b.festivalSlug)?.name ?? b.festivalSlug
      return fa.localeCompare(fb)
    }) : []

  if (!year || !Number.isInteger(y) || editions.length === 0) {
    return (
      <main className="page">
        <h1>Year not found</h1>
        <p className="lede">No archived editions for this year.</p>
        <p><Link to="/">Back to search</Link></p>
      </main>
    )
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">
          <Link to="/">Search</Link> / Year
        </p>
        <h1>{y}</h1>
        <p className="lede">
          {editions.length} festival edition{editions.length === 1 ? '' : 's'} in the archive.
        </p>
      </header>

      <div className="results">
        {editions.map((e) => {
          const f = festivalBySlug(e.festivalSlug)
          return (
            <section key={e.festivalSlug} className="edition-card">
              <div className="edition-card-header">
                <h2>
                  <Link to={`/festivals/${e.festivalSlug}`}>{f?.name ?? e.festivalSlug}</Link>
                </h2>
                <p className="edition-meta">
                  {f?.city ?? ''} · {e.artistSlugs.length} artist{e.artistSlugs.length === 1 ? '' : 's'} ·{' '}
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
          )
        })}
      </div>
    </main>
  )
}
