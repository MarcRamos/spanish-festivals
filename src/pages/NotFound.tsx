import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="lede">The page you requested does not exist.</p>
      </header>
      <p>
        <Link to="/">Back to search</Link>
      </p>
    </main>
  )
}
