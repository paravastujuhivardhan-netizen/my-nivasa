import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  FileText,
  Home,
  IndianRupee,
  LayoutDashboard,
  Menu,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useDemoStore } from '../../state/DemoStoreContext';
import { BrandMark } from '../ui/BrandMark';
import { ResetConfirmModal } from '../ui/ResetConfirmModal';
import { StatusBadge } from '../ui/StatusBadge';

export type PortalKind = 'owner' | 'manager' | 'admin' | 'vendor';

interface NavEntry {
  to: string;
  label: string;
  end?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const PORTAL_NAVS: Record<PortalKind, NavEntry[]> = {
  owner: [
    { to: '/owner', label: 'Overview', end: true, icon: LayoutDashboard },
    { to: '/owner/properties', label: 'Properties', icon: Building2 },
    { to: '/owner/rent', label: 'Rent & Payouts', icon: IndianRupee },
    { to: '/owner/repairs', label: 'Repairs', icon: Wrench },
    { to: '/owner/inspections', label: 'Inspections', icon: ClipboardCheck },
    { to: '/owner/documents', label: 'Documents', icon: FileText },
  ],
  manager: [
    { to: '/manager', label: 'Overview', end: true, icon: LayoutDashboard },
    { to: '/manager/rent', label: 'Rent Collection', icon: IndianRupee },
    { to: '/manager/repairs', label: 'Maintenance & Repairs', icon: Wrench },
    { to: '/manager/inspections', label: 'Inspections & Reports', icon: ClipboardCheck },
    { to: '/manager/earnings', label: 'Manager Earnings Ledger', icon: Wallet },
    { to: '/manager/documents', label: 'Documents & Updates', icon: FileText },
  ],
  admin: [
    { to: '/admin', label: 'Overview', end: true, icon: LayoutDashboard },
    { to: '/admin/verification', label: 'Verification', icon: BadgeCheck },
    { to: '/admin/assignments', label: 'Assignments', icon: UserCheck },
    { to: '/admin/transactions', label: 'Transactions', icon: IndianRupee },
    { to: '/admin/audit', label: 'Audit Trail', icon: ShieldCheck },
  ],
  vendor: [
    { to: '/vendor', label: 'Overview', end: true, icon: LayoutDashboard },
    { to: '/vendor/requests', label: 'Service Requests', icon: ClipboardCheck },
    { to: '/vendor/quotations', label: 'Quotations', icon: FileText },
    { to: '/vendor/work-orders', label: 'Work Orders', icon: Wrench },
    { to: '/vendor/invoices', label: 'Invoices', icon: Receipt },
    { to: '/vendor/profile', label: 'Business Profile', icon: Building2 },
  ],
};

const PORTAL_META: Record<
  PortalKind,
  { title: string; subtitle: string; actorBadge: string }
> = {
  owner: {
    title: 'Owner Portal',
    subtitle: 'Rohan Kapoor • Toronto, Canada (Lucknow Portfolio)',
    actorBadge: 'Property Owner',
  },
  manager: {
    title: 'Manager Portal',
    subtitle: 'Anika Mehta • Verified Local Manager (Lucknow)',
    actorBadge: 'Verified Manager',
  },
  admin: {
    title: 'Admin Operations',
    subtitle: 'Meera Kulkarni • Lucknow Operations Desk',
    actorBadge: 'Operations Admin',
  },
  vendor: {
    title: 'Maintenance Vendor Portal',
    subtitle: 'Lucknow Civic Plumbing & Care • Preview Sandbox',
    actorBadge: 'Future Expansion',
  },
};

export function PortalShell({
  portal,
  pageTitle,
  pageDescription,
  primaryAction,
  children,
}: {
  portal: PortalKind;
  pageTitle: string;
  pageDescription?: string;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { feedback, clearFeedback, resetDemoData } = useDemoStore();

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const navItems = PORTAL_NAVS[portal];
  const meta = PORTAL_META[portal];

  const renderNavLinks = () => (
    <nav aria-label={`${meta.title} navigation`} className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#875C3D] text-white shadow-sm'
                  : 'text-[#CBD6E2] hover:text-white hover:bg-[#1A3754]'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F1F3F4] text-[#10263B]">
      {/* Desktop Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-[#10263B] text-[#F7F4ED] border-r border-[#1A3754] z-30">
        <div className="px-5 h-16 flex items-center justify-between border-b border-[#1D3B58]">
          <Link to="/" className="rounded-lg">
            <BrandMark variant="light" compact />
          </Link>
        </div>

        <div className="px-5 py-4 border-b border-[#1D3B58] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C89B74]">
              {meta.title}
            </span>
            {portal === 'vendor' && (
              <span className="px-2 py-0.5 rounded-full bg-[#875C3D] text-white text-[10px] font-semibold uppercase tracking-wide">
                Future Expansion
              </span>
            )}
          </div>
          <p className="text-xs text-[#B9C6D3] leading-snug">{meta.subtitle}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavLinks()}</div>

        <div className="p-4 border-t border-[#1D3B58] space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#D6DFE7] hover:bg-[#1A3754] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Site
          </Link>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#D6DFE7] border border-[#284868] hover:bg-[#1A3754] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset sample data
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#10263B]/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#10263B] text-[#F7F4ED] flex flex-col h-full shadow-2xl z-10">
            <div className="px-4 h-16 flex items-center justify-between border-b border-[#1D3B58]">
              <Link to="/" className="rounded-lg">
                <BrandMark variant="light" compact />
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close portal menu"
                className="p-2 rounded-lg text-[#D6DFE7] hover:bg-[#1A3754] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-4 py-3 border-b border-[#1D3B58]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B74]">
                  {meta.title}
                </p>
                {portal === 'vendor' && (
                  <span className="px-2 py-0.5 rounded-full bg-[#875C3D] text-white text-[10px] font-semibold">
                    Future Expansion
                  </span>
                )}
              </div>
              <p className="text-xs text-[#B9C6D3] mt-1">{meta.subtitle}</p>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavLinks()}</div>
            <div className="p-4 border-t border-[#1D3B58] space-y-2">
              <Link
                to="/"
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#D6DFE7] hover:bg-[#1A3754]"
              >
                <Home className="w-3.5 h-3.5" />
                Public Website
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  setResetOpen(true);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#D6DFE7] border border-[#284868] hover:bg-[#1A3754] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset sample data
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* White Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#DDE2E6]">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open portal navigation menu"
                className="lg:hidden p-2 rounded-lg border border-[#DDE2E6] text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                    {meta.title}
                  </span>
                  <span className="hidden sm:inline text-xs text-[#8A98A6]">•</span>
                  <span className="hidden sm:inline text-xs text-[#506070]">
                    Lucknow Demo • Dec 2026 Default
                  </span>
                  {portal === 'vendor' && (
                    <StatusBadge tone="amber" showDot={false}>
                      Future Expansion
                    </StatusBadge>
                  )}
                </div>
              </div>
            </div>

            {/* Visible Demo Portal Switcher */}
            <div className="flex items-center gap-2">
              <label htmlFor="demo-portal-switcher" className="sr-only">
                Switch Demo Portal
              </label>
              <div className="hidden xl:flex items-center bg-[#F1F3F4] p-1 rounded-lg border border-[#DDE2E6]">
                {(
                  [
                    { key: 'owner', label: 'Owner', path: '/owner' },
                    { key: 'manager', label: 'Manager', path: '/manager' },
                    { key: 'admin', label: 'Admin', path: '/admin' },
                    { key: 'vendor', label: 'Vendor (Future)', path: '/vendor' },
                  ] as const
                ).map((item) => (
                  <Link
                    key={item.key}
                    to={item.path}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      portal === item.key
                        ? 'bg-[#10263B] text-white shadow-xs'
                        : 'text-[#394A5A] hover:text-[#10263B]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <select
                id="demo-portal-switcher"
                aria-label="Demo portal switcher"
                value={portal}
                onChange={(e) => navigate(`/${e.target.value}`)}
                className="xl:hidden rounded-lg border border-[#DDE2E6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#10263B]"
              >
                <option value="owner">Owner Portal</option>
                <option value="manager">Manager Portal</option>
                <option value="admin">Admin Portal</option>
                <option value="vendor">Vendor (Future Expansion)</option>
              </select>

              <button
                type="button"
                onClick={() => setResetOpen(true)}
                title="Reset sample data"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-medium text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>
        </header>

        {/* Vendor Future Expansion Banner */}
        {portal === 'vendor' && (
          <div className="bg-[#FDF2E2] border-b border-[#F0D3A8] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#6B3F0B] flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-[#875C3D]" />
              <span>
                <strong>Future Expansion Preview:</strong> Standalone Vendor Workspace sandbox. Actions
                here update Vendor preview records and leave Gomti Residence&apos;s three Owner quotes
                unchanged.
              </span>
            </p>
            <StatusBadge tone="amber">Future Expansion</StatusBadge>
          </div>
        )}

        {/* Live Action Feedback Banner */}
        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`px-4 sm:px-6 lg:px-8 py-2.5 border-b flex items-center justify-between gap-3 text-xs font-medium ${
              feedback.type === 'error'
                ? 'bg-[#FCEBEC] border-[#F0C1C4] text-[#842029]'
                : feedback.type === 'success'
                  ? 'bg-[#E7F4EC] border-[#BFE2CD] text-[#175337]'
                  : 'bg-[#E9EFF5] border-[#C9D6E2] text-[#10263B]'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={clearFeedback}
              className="p-1 rounded hover:bg-black/5 cursor-pointer"
              aria-label="Dismiss message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Page Header + Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-sans text-2xl font-bold text-[#10263B] tracking-tight">
                {pageTitle}
              </h1>
              {pageDescription && (
                <p className="text-sm text-[#506070] mt-1">{pageDescription}</p>
              )}
            </div>
            {primaryAction && <div className="shrink-0">{primaryAction}</div>}
          </div>

          {children}
        </main>
      </div>

      <ResetConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
      />
    </div>
  );
}
