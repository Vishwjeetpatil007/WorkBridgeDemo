import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppDataProvider } from './context/AppDataContext';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ToastBanner } from './components/common/ToastBanner';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { FindWorkersPage } from './pages/public/FindWorkersPage';
import { WorkerProfilePage } from './pages/public/WorkerProfilePage';
import { ServiceRequestPage } from './pages/public/ServiceRequestPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';

// Role Dashboards
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { WorkerDashboardPage } from './pages/worker/WorkerDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

export function App() {
  return (
    <BrowserRouter>
      <AppDataProvider>
        <AuthProvider>
          <Routes>
            {/* Public & Auth Routes wrapped in Public Navbar + Footer */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/workers" element={<FindWorkersPage />} />
              <Route path="/workers/:workerId" element={<WorkerProfilePage />} />
              <Route path="/request-service" element={<ServiceRequestPage />} />
              <Route path="/request-service/:workerId" element={<ServiceRequestPage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />

              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Protected Customer Dashboard */}
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Protected Worker Dashboard */}
            <Route
              path="/worker/dashboard"
              element={
                <ProtectedRoute allowedRoles={['worker']}>
                  <WorkerDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Dashboard */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
          </Routes>
          <ToastBanner />
        </AuthProvider>
      </AppDataProvider>
    </BrowserRouter>
  );
}

export default App;
