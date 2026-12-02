/* ATLAS — lazy routes with Suspense and an ErrorBoundary. Phase 0 placeholders only. */
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import AppShell from './components/atlas/AppShell'
import ErrorBoundary from './components/atlas/ErrorBoundary'
import NotFound from './pages/NotFound'
import { TEXTS } from '@/lib/atlas/constants'

const Home = lazy(() => import('./pages/Home'))
const MapPage = lazy(() => import('./pages/MapPage'))
const LabelPage = lazy(() => import('./pages/LabelPage'))
const LabelIndexPage = lazy(() => import('./pages/LabelIndexPage'))
const AdvisorPage = lazy(() => import('./pages/AdvisorPage'))
const DocumentationPage = lazy(() => import('./pages/DocumentationPage'))
const RestrictedAccess = lazy(() => import('./pages/RestrictedAccess'))

const RouteFallback = () => (
  <div className="mx-auto w-full max-w-[1200px] px-4 py-16" role="status" aria-live="polite">
    <p className="text-sm text-ink-soft">{TEXTS.errors.routeLoading}</p>
  </div>
)

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<Home />} />
              <Route path="/mapa" element={<MapPage />} />
              <Route path="/rotulo" element={<LabelIndexPage />} />
              <Route path="/rotulo/:vehicleId" element={<LabelPage />} />
              <Route path="/sr-investidor" element={<AdvisorPage />} />
              <Route path="/documentacao" element={<DocumentationPage />} />
              <Route path="/acesso-restrito" element={<RestrictedAccess />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
