import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  BarChart3,
  Users,
  Flag,
  Send,
  Settings,
  Package,
  MessageSquareQuote,
  ShieldCheck,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { UserRecord } from '../types';
import { AnalyticsTab } from '../components/manage/AnalyticsTab';
import { UserManagementTab } from '../components/manage/UserManagementTab';
import { ReportsTab } from '../components/manage/ReportsTab';
import { WeeklyDigestTab } from '../components/manage/WeeklyDigestTab';
import { SiteSettingsTab } from '../components/manage/SiteSettingsTab';
import { PackageManagerTab } from '../components/manage/PackageManagerTab';
import { ReviewsManagerTab } from '../components/manage/ReviewsManagerTab';
import { ManagerAccountsTab } from '../components/manage/ManagerAccountsTab';

type ManageTabId =
  | 'analytics'
  | 'users'
  | 'reports'
  | 'digest'
  | 'packages'
  | 'reviews'
  | 'settings'
  | 'managers';

export const ManagePage: React.FC = () => {
  const {
    firebaseUser,
    userRecord,
    loadingAuth,
    isAdmin,
    isManager,
    signInWithGoogle,
    signOut,
  } = useAuth();
  const { siteSettings } = useSiteConfig();

  const [activeTab, setActiveTab] = useState<ManageTabId>('analytics');
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [authErr, setAuthErr] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Subscribe to all users for authorized staff
  useEffect(() => {
    if (!isAdmin && !isManager) return;

    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setUsers(snap.docs.map((d) => d.data() as UserRecord));
      },
      () => {
        setUsers([]);
      }
    );

    return () => unsub();
  }, [isAdmin, isManager]);

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2]">
        <p className="text-xs text-[#8A7F76]">Verifying credentials...</p>
      </div>
    );
  }

  // Unauthenticated visitor at /manage -> quiet staff sign-in gate
  if (!firebaseUser) {
    const handleStaffGoogleLogin = async () => {
      setAuthErr('');
      setSigningIn(true);
      try {
        await signInWithGoogle();
      } catch (err) {
        setAuthErr(
          err instanceof Error ? err.message.replace('Firebase: ', '') : 'Sign-in failed.'
        );
      } finally {
        setSigningIn(false);
      }
    };

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4">
        <div className="w-full max-w-sm border border-[#E6DFD3] bg-white p-8 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#6B1D2F]">
            {siteSettings.siteName}
          </p>
          <p className="mt-2 text-xs text-[#5E554E]">Restricted Operations Portal</p>

          {authErr && (
            <div className="mt-4 border border-[#6B1D2F]/40 bg-[#6B1D2F]/5 px-3 py-2 text-xs text-[#6B1D2F]">
              {authErr}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleStaffGoogleLogin}
            className="mt-6 min-h-[46px] w-full bg-[#6B1D2F] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
          >
            {signingIn ? 'Signing in...' : 'Sign in with Authorized Google Account'}
          </button>

          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-[#8A7F76] hover:text-[#1F1A17]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Site</span>
          </Link>
        </div>
      </div>
    );
  }

  // Signed in, but neither admin nor manager -> immediately redirect unauthorized user to Home
  if (!isAdmin && !isManager) {
    return <Navigate to="/" replace />;
  }

  // Updated RBAC Navigation:
  // Managers have access to Analytics & P/L, User Management, Reports, Weekly Digest,
  // Dynamic Packages, Reviews, and WhatsApp/Bank Details.
  // Site Branding (inside SiteSettingsTab) and Manager Account role assignment remain strictly Admin-only.
  const navItems: { id: ManageTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'analytics', label: 'Analytics & P/L', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'users', label: 'User Management', icon: <Users className="h-4 w-4" /> },
    { id: 'reports', label: 'Reports', icon: <Flag className="h-4 w-4" /> },
    { id: 'digest', label: 'Weekly Digest', icon: <Send className="h-4 w-4" /> },
    { id: 'packages', label: 'Packages & Pricing', icon: <Package className="h-4 w-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <MessageSquareQuote className="h-4 w-4" /> },
    {
      id: 'settings',
      label: isAdmin ? 'Site Settings & Bank' : 'WhatsApp & Bank',
      icon: <Settings className="h-4 w-4" />,
    },
    ...(isAdmin
      ? [
          {
            id: 'managers' as ManageTabId,
            label: 'Manager Accounts',
            icon: <ShieldCheck className="h-4 w-4" />,
          },
        ]
      : []),
  ];

  // Prevent managers from ever opening the Admin-only Manager Accounts tab
  const effectiveTab: ManageTabId =
    !isAdmin && activeTab === 'managers' ? 'analytics' : activeTab;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] lg:flex">
      {/* Sidebar */}
      <aside className="border-b border-[#E6DFD3] bg-white lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between border-b border-[#E6DFD3] px-5">
          <div className="min-w-0">
            <p className="font-editorial truncate text-lg font-semibold text-[#6B1D2F]">
              {siteSettings.siteName}
            </p>
            <p className="text-[11px] font-medium text-[#8A7F76]">
              {isAdmin ? 'Admin Console' : 'Manager Portal'}
            </p>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                effectiveTab === item.id
                  ? 'bg-[#6B1D2F] text-white'
                  : 'text-[#5E554E] hover:bg-[#FAF7F2] hover:text-[#1F1A17]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="hidden border-t border-[#E6DFD3] p-4 lg:mt-auto lg:block">
          <p className="truncate text-xs font-medium text-[#1F1A17]">
            {userRecord?.displayName || firebaseUser.email}
          </p>
          <p className="truncate text-[11px] text-[#8A7F76]">{firebaseUser.email}</p>

          <div className="mt-4 flex items-center justify-between gap-2 text-xs">
            <Link to="/" className="text-[#5E554E] hover:text-[#6B1D2F]">
              ← Live Site
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1 text-[#6B1D2F] hover:underline"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        <header className="flex h-16 items-center justify-between border-b border-[#E6DFD3] bg-white px-4 sm:px-8">
          <p className="text-xs font-medium text-[#5E554E]">
            Operations /{' '}
            <span className="text-[#1F1A17]">
              {navItems.find((n) => n.id === effectiveTab)?.label}
            </span>
          </p>

          <div className="flex items-center gap-4 text-xs lg:hidden">
            <Link to="/" className="text-[#5E554E]">
              Live Site
            </Link>
            <button type="button" onClick={() => signOut()} className="text-[#6B1D2F]">
              Sign Out
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-8">
          {effectiveTab === 'analytics' && <AnalyticsTab users={users} />}
          {effectiveTab === 'users' && <UserManagementTab users={users} isAdmin={isAdmin} />}
          {effectiveTab === 'reports' && <ReportsTab />}
          {effectiveTab === 'digest' && <WeeklyDigestTab />}
          {effectiveTab === 'packages' && <PackageManagerTab />}
          {effectiveTab === 'reviews' && <ReviewsManagerTab />}
          {effectiveTab === 'settings' && <SiteSettingsTab isAdmin={isAdmin} />}
          {effectiveTab === 'managers' && isAdmin && <ManagerAccountsTab users={users} />}
        </main>
      </div>
    </div>
  );
};
