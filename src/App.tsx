import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { SiteConfigProvider } from './contexts/SiteConfigContext';
import { AuthProvider } from './contexts/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/PWAInstallButton';
import { HomePage } from './pages/HomePage';

// Route-level code splitting so heavy pages (like /manage + Recharts) NEVER block initial load
const ProposalsPage = lazy(() =>
  import('./pages/ProposalsPage').then((m) => ({ default: m.ProposalsPage }))
);
const ProfileDetailPage = lazy(() =>
  import('./pages/ProfileDetailPage').then((m) => ({ default: m.ProfileDetailPage }))
);
const PackagesPage = lazy(() =>
  import('./pages/PackagesPage').then((m) => ({ default: m.PackagesPage }))
);
const CreateProfilePage = lazy(() =>
  import('./pages/CreateProfilePage').then((m) => ({ default: m.CreateProfilePage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const ManagePage = lazy(() =>
  import('./pages/ManagePage').then((m) => ({ default: m.ManagePage }))
);

const RouteFallback: React.FC = () => (
  <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <div className="h-72 animate-pulse border border-[#E6DFD3] bg-white" />
  </div>
);

const AppShell: React.FC = () => {
  const location = useLocation();
  const isManageRoute = location.pathname.startsWith('/manage');

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1F1A17]">
      <OfflineIndicator />
      {!isManageRoute && <Header />}

      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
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
        </Suspense>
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
