import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import ArtistDetail from './pages/ArtistDetail'
import FestivalDetail from './pages/FestivalDetail'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import YearDetail from './pages/YearDetail'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="site-nav">
          <Link to="/" className="site-brand">
            Spanish Festivals
          </Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/festivals/:slug" element={<FestivalDetail />} />
          <Route path="/artists/:slug" element={<ArtistDetail />} />
          <Route path="/years/:year" element={<YearDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
