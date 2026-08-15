import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DeveloperDashboard from './pages/DeveloperDashboard';
import JobPosterDashboard from './pages/JobPosterDashboard';
import BrowseJobsPage from './pages/BrowseJobsPage';
import JobDetailPage from './pages/JobDetailPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/jobs" element={<BrowseJobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRole="developer">
                <DeveloperDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/poster"
            element={
              <ProtectedRoute allowedRole="job_poster">
                <JobPosterDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
