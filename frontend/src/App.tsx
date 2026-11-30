import { Component, lazy, Suspense, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LoadingSpinner } from './components/ui/LoadingSpinner';

class PageErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="rounded-2xl border border-saffron/50 bg-cream-light p-6 text-sm text-warm-brown-dark space-y-2">
          <h2 className="text-lg font-bold text-dark-teal">Unable to render this view</h2>
          <p className="text-xs text-warm-brown">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="rounded-xl bg-dark-teal px-4 py-2 text-xs font-semibold text-cream"
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const HomePage = lazy(() => import('./pages/HomePage'));
const KnowledgePage = lazy(() => import('./pages/KnowledgePage'));
const SamhitaPage = lazy(() => import('./pages/SamhitaPage'));
const ProceduresPage = lazy(() => import('./pages/ProceduresPage'));
const ProcedureDetailPage = lazy(() => import('./pages/ProcedureDetailPage'));
const InstrumentPlatePage = lazy(() => import('./pages/InstrumentPlatePage'));
const InstrumentsPage = lazy(() => import('./pages/InstrumentsPage'));
const InstrumentDetailPage = lazy(() => import('./pages/InstrumentDetailPage'));
const InstrumentComparePage = lazy(() => import('./pages/InstrumentComparePage'));
const RhinoplastyPage = lazy(() => import('./pages/RhinoplastyPage'));
const DiseasesPage = lazy(() => import('./pages/DiseasesPage'));
const DiseaseDetailPage = lazy(() => import('./pages/DiseaseDetailPage'));
const DravyaDetailPage = lazy(() => import('./pages/DravyaDetailPage'));
const DravyaOriginsPage = lazy(() => import('./pages/DravyaOriginsPage'));
const FormulationsPage = lazy(() => import('./pages/FormulationsPage'));
const FormulationIngredientPage = lazy(() => import('./pages/FormulationsPage').then((module) => ({ default: module.FormulationIngredientPage })));
const FormulationDetailPage = lazy(() => import('./pages/FormulationsPage').then((module) => ({ default: module.FormulationDetailPage })));
const PlantsPage = lazy(() => import('./pages/PlantsPage'));
const ResearchPage = lazy(() => import('./pages/ResearchPage'));
const GlossaryPage = lazy(() => import('./pages/GlossaryPage'));
const MultimediaPage = lazy(() => import('./pages/MultimediaPage'));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage'));
const AcharyasPage = lazy(() => import('./pages/AcharyasPage'));
const AcharyaDetailPage = lazy(() => import('./pages/AcharyaDetailPage'));
const HeritageAtlasPage = lazy(() => import('./pages/HeritageAtlasPage'));
const KnowledgeGraphPage = lazy(() => import('./pages/KnowledgeGraphPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 15 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <PageErrorBoundary>
            <Suspense fallback={<LoadingSpinner fullPage label="Loading module..." />}>
              <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/knowledge" element={<KnowledgePage />} />
              <Route path="/samhita" element={<SamhitaPage />} />
              <Route path="/procedures" element={<ProceduresPage />} />
              <Route path="/procedures/:slug" element={<ProcedureDetailPage />} />
              <Route path="/instruments" element={<InstrumentsPage />} />
              <Route path="/instruments/compare" element={<InstrumentComparePage />} />
              <Route path="/instruments/plate/:slug" element={<InstrumentPlatePage />} />
              <Route path="/instruments/:slug" element={<InstrumentDetailPage />} />
              <Route path="/rhinoplasty" element={<RhinoplastyPage />} />
              <Route path="/diseases" element={<DiseasesPage />} />
              <Route path="/diseases/:slug" element={<DiseaseDetailPage />} />
              <Route path="/formulations" element={<FormulationsPage />} />
              <Route path="/formulations/ingredients/:ingredient" element={<FormulationIngredientPage />} />
              <Route path="/formulations/:slug" element={<FormulationDetailPage />} />
              <Route path="/plants" element={<PlantsPage />} />
              <Route path="/plants/origins" element={<DravyaOriginsPage />} />
              <Route path="/plants/:slug" element={<DravyaDetailPage />} />
              <Route path="/research" element={<ResearchPage />} />
              <Route path="/glossary" element={<GlossaryPage />} />
              <Route path="/multimedia" element={<MultimediaPage />} />
              <Route path="/bookmarks" element={<BookmarksPage />} />
              <Route path="/acharyas" element={<AcharyasPage />} />
              <Route path="/acharyas/:slug" element={<AcharyaDetailPage />} />
              <Route path="/heritage" element={<HeritageAtlasPage />} />
              <Route path="/relations" element={<KnowledgeGraphPage />} />
              <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </PageErrorBoundary>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
