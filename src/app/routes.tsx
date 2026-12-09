import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '../components';
import { LoginPage } from '../features/authentication';
import { MissionRunnerPage, MissionsPage } from '../features/missions';
import { ProgressPage } from '../features/progress';
import { RewardsPage } from '../features/rewards';
import { TeacherDashboardPage } from '../features/teacher-dashboard';

export function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/missions" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/missions" element={<MissionsPage />} />
        <Route path="/missions/:missionId" element={<MissionRunnerPage />} />
        <Route path="/rewards" element={<RewardsPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/teacher" element={<TeacherDashboardPage />} />
        <Route path="*" element={<Navigate to="/missions" replace />} />
      </Routes>
    </Layout>
  );
}
