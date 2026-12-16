import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { allFestivals } from '../data'
import { searchEditions, yearsForFestival } from '../search'

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()

  const q = searchParams.get('q') ?? ''
  const festival = searchParams.get('festival') ?? ''
  const yearParam = searchParams.get('year') ?? ''

  const festivalYears = useMemo(() => yearsForFestival(festival), [festival])
  const year = yearParam && festivalYears.includes(Number(yearParam)) ? Number(yearParam) : ''

  const groups = useMemo(
    () => searchEditions({ q, festival, year }),
    [q, festival, year],
  )

  const totalArtists = groups.reduce((sum, g) => sum + g.artists.length, 0)

  function onFestivalChange(value: string) {
    const params = new URLSearchParams(searchParams)
    if (value) params.set('festival', value)
    else params.delete('festival')
    // reset year if it no longer applies
    const nextYears = yearsForFestival(value)
    const currentYear = params.get('year')
    if (currentYear && !nextYears.includes(Number(currentYear))) {
      params.delete('year')
    }
    setSearchParams(params)
  }

  function onYearChange(value: string) {
    const params = new URLSearchParams(searchParams)
    if (value) params.set('year', value)
    else params.delete('year')
    setSearchParams(params)
  }

  function onQChange(value: string) {
    const params = new URLSearchParams(searchParams)
    if (value.trim()) params.set('q', value)
    else params.delete('q')
    setSearchParams(params, { replace: true })
  }

  function clearFilters() {
    setSearchParams({})
  }

  const hasFilters = q.trim() !== '' || festival !== '' || year !== ''

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Spain · indie & rock</p>
        <h1>Spanish Festivals</h1>
        <p className="lede">
          Browse artists who played Spanish indie/rock festivals. Search by artist and filter by festival and year.
        </p>
      </header>

      <section className="filters" aria-label="Filters">
        <label className="field">
          <span className="field-label">Artist</span>
          <input
            type="search"
            value={q}
            onChange={(e) => onQChange(e.target.value)}
            placeholder="Search artist name"
            autoComplete="off"
          />
        </label>

        <label className="field">
          <span className="field-label">Festival</span>
          <select value={festival} onChange={(e) => onFestivalChange(e.target.value)}>
            <option value="">All festivals</option>
            {allFestivals.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Year</span>
          <select value={year === '' ? '' : String(year)} onChange={(e) => onYearChange(e.target.value)}>
            <option value="">All years</option>
            {festivalYears.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </label>

        {hasFilters && (
          <button type="button" className="clear-button" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </section>

      <p className="results-summary" aria-live="polite">
        {groups.length === 0
          ? 'No matching artists found.'
          : `${totalArtists} artist${totalArtists === 1 ? '' : 's'} in ${groups.length} edition${groups.length === 1 ? '' : 's'}`}
      </p>

      {groups.length === 0 ? (
        <p className="empty-state">Try a different name, festival, or year.</p>
      ) : (
        <div className="results">
          {groups.map((g) => (
            <section key={`${g.festival.slug}-${g.year}`} className="edition-card">
              <div className="edition-card-header">
                <h2>
                  <Link to={`/festivals/${g.festival.slug}`}>{g.festival.name}</Link>{' '}
                  <Link to={`/years/${g.year}`} className="year-link">
                    {g.year}
                  </Link>
                </h2>
                <p className="edition-meta">
                  {g.festival.city} · {g.artists.length} artist{g.artists.length === 1 ? '' : 's'} ·{' '}
                  <a href={g.sourceUrl} target="_blank" rel="noopener noreferrer">
                    source
                  </a>
                </p>
              </div>
              <ul className="artist-list">
                {g.artists.map((a) => (
                  <li key={a.slug}>
                    <Link to={`/artists/${a.slug}`}>{a.name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
