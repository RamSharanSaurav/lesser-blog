import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Outlet, useLocation, useMatch, useParams } from 'react-router-dom'
import { keepVisitAlive } from '../../shared/popup-groups'
import { Nav } from './components/Nav'
import { Footer } from './components/Footer'
import { ErrorBoundary } from './components/ErrorBoundary'
import { BlogList } from './pages/BlogList'
import { BlogPost } from './pages/BlogPost'
import { WatchPage } from './pages/WatchPage'
import { RenewalWatchPage } from './pages/RenewalWatchPage'

const StudioPage = lazy(() => import('./pages/StudioPage'))

function SiteLayout() {
  // The blog list runs into the footer by design; articles and videos keep a gap.
  const archive = useMatch('/') !== null
  // Every blog page view keeps the site's pop-up visit going (shared/popup-groups.ts).
  const { pathname } = useLocation()
  useEffect(() => keepVisitAlive(), [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      {/* Every blog page uses the marketing site's Figma navbar and footer. */}
      <Nav archive />
      <div id="main" className="flex-1">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </div>
      <Footer spaced={!archive} />
    </div>
  )
}

// Key by slug so navigating between posts remounts with fresh state
function PostRoute() {
  const { slug } = useParams<{ slug: string }>()
  return <BlogPost key={slug} />
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/studio/*"
        element={
          <Suspense fallback={<p className="p-8 text-muted-foreground">Loading Studio…</p>}>
            <StudioPage />
          </Suspense>
        }
      />
      <Route element={<SiteLayout />}>
        <Route path="/" element={<BlogList />} />
        <Route path="/videos/:vslug" element={<WatchPage />} />
        <Route path="/r/:combo" element={<RenewalWatchPage />} />
        <Route path="/:slug" element={<PostRoute />} />
      </Route>
    </Routes>
  )
}
