import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import DoctorDashboardPage from './pages/DoctorDashboardPage';
import FrontDeskPage from './pages/FrontDeskPage';
import LoginPage from './pages/LoginPage';
import PublicDisplayPage from './pages/PublicDisplayPage';
import TodayReportPage from './pages/TodayReportPage';

function StaffLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      {children}
    </div>
  );
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'FRONT_DESK' ? '/desk' : '/doctor'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/display" element={<PublicDisplayPage />} />

      <Route
        path="/desk"
        element={
          <ProtectedRoute allowedRoles={['FRONT_DESK']}>
            <StaffLayout>
              <FrontDeskPage />
            </StaffLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={['DOCTOR']}>
            <StaffLayout>
              <DoctorDashboardPage />
            </StaffLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <ProtectedRoute allowedRoles={['FRONT_DESK', 'DOCTOR']}>
            <StaffLayout>
              <TodayReportPage />
            </StaffLayout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
