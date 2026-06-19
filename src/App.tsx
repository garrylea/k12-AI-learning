import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import StudentLayout from './components/layouts/StudentLayout';
import ParentLayout from './components/layouts/ParentLayout';
import AdminLayout from './components/layouts/AdminLayout';
import KnowledgeViewer from './pages/student/KnowledgeViewer';
import PracticeViewer from './pages/student/PracticeViewer';
import ReviewViewer from './pages/student/ReviewViewer';
import UnitTestViewer from './pages/student/UnitTestViewer';
import DisciplineSelection from './pages/student/DisciplineSelection';
import LevelMap from './pages/student/LevelMap';
import Dashboard from './pages/parent/Dashboard';
import AccountsManager from './pages/parent/Accounts';
import AdminDashboard from './pages/admin/AdminDashboard';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ProtectedRoute from './components/auth/ProtectedRoute';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student/disciplines" element={<DisciplineSelection />} />
            <Route path="/student/level-map" element={<LevelMap />} />
            
            <Route path="/student" element={<StudentLayout />}>
              <Route path="" element={<Navigate to="disciplines" replace />} />
              <Route path="review" element={<ReviewViewer />} />
              <Route path="learn" element={<KnowledgeViewer />} />
              <Route path="practice" element={<PracticeViewer />} />
              <Route path="unit-test" element={<UnitTestViewer />} />
            </Route>
          </Route>

          {/* Parent Routes */}
          <Route element={<ProtectedRoute allowedRoles={['parent']} />}>
            <Route path="/parent" element={<ParentLayout />}>
              <Route path="" element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="accounts" element={<AccountsManager />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
            </Route>
          </Route>
          
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
