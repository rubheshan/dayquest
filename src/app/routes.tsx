import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '../components';
import { LoginPage, RequireRole } from '../features/authentication';
import { MissionRunnerPage, MissionsPage } from '../features/missions';
import { ProgressPage } from '../features/progress';
import { RewardsPage } from '../features/rewards';
import { TeacherDashboardPage } from '../features/teacher-dashboard';
import { ManageStudentsPage } from '../features/user-management/ManageStudentsPage';

export function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/missions" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/missions" element={<RequireRole><MissionsPage /></RequireRole>} />
        <Route path="/missions/:missionId" element={<RequireRole><MissionRunnerPage /></RequireRole>} />
        <Route path="/rewards" element={<RequireRole><RewardsPage /></RequireRole>} />
        <Route path="/progress" element={<RequireRole><ProgressPage /></RequireRole>} />
        <Route path="/teacher" element={<RequireRole role="teacher"><TeacherDashboardPage /></RequireRole>} />
        <Route path="/teacher/students" element={<RequireRole role="teacher"><ManageStudentsPage /></RequireRole>} />
        <Route path="*" element={<Navigate to="/missions" replace />} />
      </Routes>
    </Layout>
  );
}
