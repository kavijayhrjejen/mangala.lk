import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { SiteConfigProvider } from './contexts/SiteConfigContext';
import { AuthProvider } from './contexts/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/PWAInstallButton';
import { HomePage } from './pages/HomePage';
import { ProposalsPage } from './pages/ProposalsPage';
import { ProfileDetailPage } from './pages/ProfileDetailPage';
import { PackagesPage } from './pages/PackagesPage';
import { CreateProfilePage } from './pages/CreateProfilePage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage } from './pages/AccountPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { ManagePage } from './pages/ManagePage';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isManageRoute = location.pathname.startsWith('/manage');

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1F1A17]">
      <OfflineIndicator />
      {!isManageRoute && <Header />}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/proposals" element={<ProposalsPage />} />
          <Route path="/proposals/:id" element={<ProfileDetailPage />} />
          <Route path="/packages" element={<PackagesPage />} />
          <Route path="/create-profile" element={<CreateProfilePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          {/* Hidden RBAC Admin & Manager Route (never linked publicly) */}
          <Route path="/manage" element={<ManagePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isManageRoute && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <SiteConfigProvider>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </SiteConfigProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
