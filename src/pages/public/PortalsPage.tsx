import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, ShieldCheck, Wrench } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function PortalsPage() {
  const portals = [
    {
      title: 'Owner Portal',
      action: 'Open Owner Dashboard',
      to: '/owner',
      icon: Building2,
      highlights: [
        'Overview of occupied/vacant properties & December rent vs due',
        'Compare 3 repair quotes, approve or request revisions, view proof & invoice',
        'Room-by-room inspections and grouped Document Vault',
      ],
    },
    {
      title: 'Manager Portal',
      action: 'Open Manager Dashboard',
      to: '/manager',
      icon: BadgeCheck,
      highlights: [
        'Record full or partial rent collections (propagates everywhere)',
        'Manage repair quotes, start approved jobs, publish proof & invoice',
        'Dedicated Manager Earnings Ledger with ₹25,000 example & filters',
      ],
    },
    {
      title: 'Admin Operations',
      action: 'Open Admin Dashboard',
      to: '/admin',
      icon: ShieldCheck,
      highlights: [
        'Verify local manager and vendor applications with review notes',
        'Assign unassigned homes like Sushant Courtyard to verified managers',
        'Full transaction ledger and timestamped IST audit trail',
      ],
    },
    {
      title: 'Maintenance Vendor Portal',
      badge: 'Future Expansion',
      action: 'Preview Vendor Portal',
      to: '/vendor',
      icon: Wrench,
      highlights: [
        'Browse open preview service requests and draft itemized quotes',
        'Post work-order progress updates with sample photos',
        'Create preview invoices and inspect business verification profile',
      ],
    },
  ];

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
            Connected Demo Workspaces
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#10263B]">
            Switch roles anytime across the Lucknow workspace
          </h1>
          <p className="text-base text-[#506070]">
            No login required. Every portal reads and writes to the same versioned browser store
            except the Vendor Future Expansion sandbox, which isolates vendor preview quotes from
            Gomti Residence’s three-quote owner case.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="rounded-2xl bg-white border border-[#DDE2E6] p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#10263B] text-[#F7F4ED] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#10263B]">
                        {p.title}
                      </h2>
                    </div>
                    {p.badge && <StatusBadge tone="amber">{p.badge}</StatusBadge>}
                  </div>
                  <ul className="space-y-2 text-sm text-[#506070]">
                    {p.highlights.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-[#875C3D] font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={p.to}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754]"
                >
                  {p.action}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
}
