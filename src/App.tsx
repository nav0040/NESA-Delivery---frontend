import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout, RequireAuth } from './components';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CyclesPage } from './pages/CyclesPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { OptimizerPage } from './pages/OptimizerPage';
import { TrafficPage } from './pages/TrafficPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/optimizer" element={<OptimizerPage />} />
        <Route path="/traffic" element={<TrafficPage />} />
        <Route path="/cycles" element={<CyclesPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
