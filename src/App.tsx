/* PORTULANO — router: lazy routes with Suspense and an ErrorBoundary. */
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import AppShell from './components/portulano/AppShell'
import ErrorBoundary from './components/portulano/ErrorBoundary'
import NotFound from './pages/NotFound'
import { TEXTS, ROUTES, labelPath } from '@/lib/portulano/constants'

const Home = lazy(() => import('./pages/Home'))
const MapPage = lazy(() => import('./pages/MapPage'))
const LabelPage = lazy(() => import('./pages/LabelPage'))
const LabelIndexPage = lazy(() => import('./pages/LabelIndexPage'))
const AdvisorPage = lazy(() => import('./pages/AdvisorPage'))
const DocumentationPage = lazy(() => import('./pages/DocumentationPage'))
const RestrictedAccess = lazy(() => import('./pages/RestrictedAccess'))
const ExtratoPage = lazy(() => import('./pages/ExtratoPage'))
const ExtratoAssessorPage = lazy(() => import('./pages/ExtratoAssessorPage'))

/* Redireciona /rotulo/:vehicleId para /ficha/:vehicleId, preservando links divulgados. */
const RotuloRedirect = () => {
  const { vehicleId } = useParams()
  return <Navigate to={labelPath(vehicleId ?? '')} replace />
}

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
              <Route path={ROUTES.home} element={<Home />} />
              <Route path={ROUTES.map} element={<MapPage />} />
              <Route path={ROUTES.labelIndex} element={<LabelIndexPage />} />
              <Route path={ROUTES.label} element={<LabelPage />} />
              {/* /rotulo: links antigos continuam funcionando */}
              <Route path="/rotulo" element={<Navigate to={ROUTES.labelIndex} replace />} />
              <Route path="/rotulo/:vehicleId" element={<RotuloRedirect />} />
              <Route path={ROUTES.advisor} element={<AdvisorPage />} />
              <Route path={ROUTES.extrato} element={<ExtratoPage />} />
              <Route path={ROUTES.extratoDesk} element={<ExtratoAssessorPage />} />
              <Route path={ROUTES.documentation} element={<DocumentationPage />} />
              <Route path={ROUTES.access} element={<RestrictedAccess />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
