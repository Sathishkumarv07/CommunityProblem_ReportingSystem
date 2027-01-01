import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CivicProvider } from './context/CivicContext';
import { Toast } from './components/Toast';
import { LandingPage } from './pages/LandingPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { BrandIdentityPage } from './pages/BrandIdentityPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { CitizenDashboard } from './pages/CitizenDashboard';
import { ReportProblemPage } from './pages/ReportProblemPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { ComplaintDetailsPage } from './pages/ComplaintDetailsPage';
import { OrganizationDashboard } from './pages/OrganizationDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProfilePage } from './pages/ProfilePage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <CivicProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/brand" element={<BrandIdentityPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
          <Route path="/citizen/report" element={<ReportProblemPage />} />
          <Route path="/report" element={<Navigate to="/citizen/report" replace />} />
          <Route path="/citizen/complaints" element={<MyComplaintsPage />} />
          <Route path="/complaints/:id" element={<ComplaintDetailsPage />} />
          <Route path="/org/dashboard" element={<OrganizationDashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </CivicProvider>
  );
}
