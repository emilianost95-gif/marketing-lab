import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from './context/ProgressContext';
import { CoachProvider } from './context/CoachContext';
import { Shell } from './components/layout/Shell';
import Dashboard from './pages/Dashboard';
import Missions from './pages/Missions';
import Learn from './pages/Learn';
import LessonPage from './pages/LessonPage';
import Experiments from './pages/Experiments';
import NamfriBurgers from './pages/NamfriBurgers';
import Analytics from './pages/Analytics';
import Achievements from './pages/Achievements';
import CoachPage from './pages/CoachPage';
import MyBusiness from './pages/MyBusiness';

// Cada misión se carga bajo demanda (code splitting).
const MISSION_PAGES = {
  m01: lazy(() => import('./pages/missions/M01Business')),
  m02: lazy(() => import('./pages/missions/M02Persona')),
  m03: lazy(() => import('./pages/missions/M03ValueProp')),
  m04: lazy(() => import('./pages/missions/M04Copy')),
  m05: lazy(() => import('./pages/missions/M05Instagram')),
  m06: lazy(() => import('./pages/missions/M06Ads')),
  m07: lazy(() => import('./pages/missions/M07Funnel')),
  m08: lazy(() => import('./pages/missions/M08AbTest')),
  m09: lazy(() => import('./pages/missions/M09Analytics')),
  m10: lazy(() => import('./pages/missions/M10Campaign')),
};

function Loading() {
  return (
    <div className="grid min-h-[40vh] place-items-center">
      <div className="size-8 animate-spin rounded-full border-2 border-white/10 border-t-ember-500" />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <ProgressProvider>
        <CoachProvider>
          <Shell>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/misiones" element={<Missions />} />
                {Object.entries(MISSION_PAGES).map(([id, Page]) => (
                  <Route key={id} path={`/misiones/${id}`} element={<Page />} />
                ))}
                <Route path="/aprender" element={<Learn />} />
                <Route path="/aprender/:id" element={<LessonPage />} />
                <Route path="/experimentos" element={<Experiments />} />
                <Route path="/namfri" element={<NamfriBurgers />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/logros" element={<Achievements />} />
                <Route path="/coach" element={<CoachPage />} />
                <Route path="/mi-negocio" element={<MyBusiness />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Shell>
        </CoachProvider>
      </ProgressProvider>
    </HashRouter>
  );
}
