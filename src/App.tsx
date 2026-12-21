import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { PrefsProvider } from '@/lib/prefs'
import Home from '@/pages/Home'
import Library from '@/pages/Library'
import ItemPage from '@/pages/ItemPage'
import Lenses from '@/pages/Lenses'
import Scorecard from '@/pages/Scorecard'
import About from '@/pages/About'
import NotFound from '@/pages/NotFound'

// The 3D game is loaded only when someone opens it, so the rest of the site stays light.
const Play = lazy(() => import('@/pages/Play'))

/** Jump to the top when moving between pages (but not between chapters, which handle it themselves). */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  return null
}

export default function App() {
  return (
    <PrefsProvider>
      <HashRouter>
        <ScrollToTop />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/library" element={<Library />} />
            <Route path="/read/:kind/:slug" element={<ItemPage />} />
            <Route path="/lenses" element={<Lenses />} />
            <Route path="/scorecard" element={<Scorecard />} />
            <Route path="/play" element={<Suspense fallback={<p className="p-10 text-lg" role="status">Loading the game…</p>}><Play /></Suspense>} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <SiteFooter />
      </HashRouter>
    </PrefsProvider>
  )
}
