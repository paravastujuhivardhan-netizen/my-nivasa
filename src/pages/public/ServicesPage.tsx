import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileText,
  IndianRupee,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';

const SERVICES = [
  {
    icon: Building2,
    title: 'Tenant & Lease Tracking',
    bullets: [
      'Active tenant contact, deposit records, and lease expiry tracking',
      'Occupancy tracking across occupied and vacant units',
      'Verified manager assignment visible to both owner and operations',
    ],
    linkTo: '/owner/properties',
    linkLabel: 'Inspect Properties Portal',
  },
  {
    icon: IndianRupee,
    title: 'Rent Records & Payout Ledger',
    bullets: [
      'Full and partial installment rent recording with duplicate & overpayment safeguards',
      'Exact 8% fee computed only on collected rent, never on uncollected dues',
      'Independent payout status tracking: Pending, Scheduled, and Transferred',
    ],
    linkTo: '/owner/rent',
    linkLabel: 'Inspect Rent & Payouts',
  },
  {
    icon: ClipboardCheck,
    title: 'Periodic Inspections',
    bullets: [
      'IST-scheduled room-by-room walkthroughs with status tags',
      'Living area, bathroom, utility, and exterior photo documentation',
      'Instant publication of inspection reports into the Owner Document Vault',
    ],
    linkTo: '/owner/inspections',
    linkLabel: 'Inspect Walkthrough Reports',
  },
  {
    icon: Wrench,
    title: 'Supervised Maintenance & Repairs',
    bullets: [
      'Manager root-cause diagnosis before requesting vendor bids',
      'Side-by-side comparison of price, visit availability, scope, and warranty',
      'Mandatory owner approval before work starts plus before-and-after proof',
    ],
    linkTo: '/owner/repairs?repair=rep-gomti-basin#quotes',
    linkLabel: 'Follow Gomti Basin Repair',
  },
  {
    icon: ShieldCheck,
    title: 'Verification & Audit Controls',
    bullets: [
      'Admin verification workflow for local managers and service vendors',
      'Timestamped IST audit log across rent, repairs, assignments, and verifications',
      'Strict separation between recurring management fee and repair invoices',
    ],
    linkTo: '/admin',
    linkLabel: 'Open Admin Operations',
  },
  {
    icon: FileText,
    title: 'Structured Document Storage',
    bullets: [
      'Leases, quarterly inspection reports, payout statements, and repair invoices',
      'Grouped cleanly by property and document category',
      'Instant in-browser preview modal and real downloadable sample PDFs',
    ],
    linkTo: '/owner/documents',
    linkLabel: 'Open Document Vault',
  },
];

export function ServicesPage() {
  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
            Services in Lucknow
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#10263B]">
            Full-cycle residential oversight built around proof
          </h1>
          <p className="text-base text-[#506070] leading-relaxed">
            Serving Gomti Nagar, Hazratganj, Indira Nagar, Sushant Golf City, and wider Lucknow
            with verified stewards and structured reporting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="rounded-2xl bg-white border border-[#DDE2E6] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#10263B] text-[#F7F4ED] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#10263B]">
                    {svc.title}
                  </h2>
                  <ul className="space-y-2 text-sm text-[#506070]">
                    {svc.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span className="text-[#875C3D] font-bold">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={svc.linkTo}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#875C3D] hover:text-[#6D482E]"
                >
                  {svc.linkLabel}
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
