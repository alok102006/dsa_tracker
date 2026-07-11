import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { TrackerProvider, useTracker } from './context/TrackerContext';
import { Layout } from './features/layout/Layout';

// Lazy load pages for performance
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Roadmaps = lazy(() => import('./pages/Roadmaps').then(m => ({ default: m.Roadmaps })));
const DayDetails = lazy(() => import('./pages/DayDetails').then(m => ({ default: m.DayDetails })));
const Notes = lazy(() => import('./pages/Notes').then(m => ({ default: m.Notes })));
const Statistics = lazy(() => import('./pages/Statistics').then(m => ({ default: m.Statistics })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));
const Revision = lazy(() => import('./pages/Revision').then(m => ({ default: m.Revision })));
const Achievements = lazy(() => import('./pages/Achievements').then(m => ({ default: m.Achievements })));
const Auth = lazy(() => import('./pages/Auth').then(m => ({ default: m.Auth })));

const PageFallback = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-8 w-64 bg-secondary rounded-lg" />
    <div className="h-4 w-96 bg-secondary rounded-md" />
    <div className="h-48 w-full bg-secondary rounded-2xl" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-32 bg-secondary rounded-xl" />
      <div className="h-32 bg-secondary rounded-xl" />
      <div className="h-32 bg-secondary rounded-xl" />
    </div>
  </div>
);

const ProtectedLayout = () => {
  const { isAuthenticated, loading } = useTracker();

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <PageFallback />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <Layout />;
};

const AuthRoute = () => {
  const { isAuthenticated, loading } = useTracker();

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <PageFallback />
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/" replace /> : <Auth />;
};

function App() {
  return (
    <TrackerProvider>
      <Router>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/auth" element={<AuthRoute />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/roadmaps" element={<Roadmaps />} />
              <Route path="/roadmaps/:roadmapId" element={<Roadmaps />} />
              <Route path="/roadmaps/:roadmapId/day/:dayId" element={<DayDetails />} />
              <Route path="/statistics" element={<Statistics />} />
              <Route path="/revision" element={<Revision />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </TrackerProvider>
  );
}

export default App;
