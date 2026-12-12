import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, RotateCcw, X } from 'lucide-react';
import { useDemoStore } from '../../state/DemoStoreContext';
import { BrandMark } from '../ui/BrandMark';
import { ResetConfirmModal } from '../ui/ResetConfirmModal';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/services', label: 'Services' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/portals', label: 'Portals' },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const { pathname } = useLocation();
  const { resetDemoData } = useDemoStore();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#10263B]">
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-[#E4DED3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="rounded-lg py-1">
            <BrandMark variant="dark" />
          </Link>

          <nav aria-label="Public navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#10263B] text-[#F7F4ED]'
                      : 'text-[#394A5A] hover:text-[#10263B] hover:bg-[#EAE3D5]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/portals"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#6D482E] transition-colors"
            >
              Explore the portals
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 rounded-lg border border-[#D8D0C2] text-[#10263B] hover:bg-[#EAE3D5] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E4DED3] bg-[#F7F4ED] px-4 py-3 space-y-1.5">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-[#10263B] text-[#F7F4ED]' : 'text-[#10263B] hover:bg-[#EAE3D5]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <Link
              to="/portals"
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#875C3D] text-white text-sm font-semibold"
            >
              Explore the portals
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#10263B] text-[#E6E0D4] border-t border-[#1D3A56]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <BrandMark variant="light" />
            <p className="text-sm font-medium text-[#C89B74]">Your Property. Our Responsibility.</p>
            <p className="text-xs text-[#BCC7D2] leading-relaxed max-w-md">
              Built for homeowners living abroad or in another city. Lucknow interactive demo with
              browser-local sample records, transparent 8% fee accounting, and photo-verified repairs.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B74]">Public Pages</p>
            <ul className="space-y-1.5 text-xs text-[#D6DFE7]">
              <li><Link to="/" className="hover:text-white underline-offset-2 hover:underline">Home</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white underline-offset-2 hover:underline">How It Works</Link></li>
              <li><Link to="/services" className="hover:text-white underline-offset-2 hover:underline">Services</Link></li>
              <li><Link to="/pricing" className="hover:text-white underline-offset-2 hover:underline">Pricing (8%)</Link></li>
              <li><Link to="/portals" className="hover:text-white underline-offset-2 hover:underline">All Portals</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B74]">Demo Workspaces</p>
            <ul className="space-y-1.5 text-xs text-[#D6DFE7]">
              <li><Link to="/owner" className="hover:text-white underline-offset-2 hover:underline">Owner Dashboard</Link></li>
              <li><Link to="/manager" className="hover:text-white underline-offset-2 hover:underline">Manager Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-white underline-offset-2 hover:underline">Admin Operations</Link></li>
              <li><Link to="/vendor" className="hover:text-white underline-offset-2 hover:underline">Vendor Portal (Future Expansion)</Link></li>
            </ul>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#31506E] text-xs font-medium text-[#F7F4ED] hover:bg-[#1A3754] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset sample data
            </button>
          </div>
        </div>
      </footer>

      <ResetConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
      />
    </div>
  );
}
