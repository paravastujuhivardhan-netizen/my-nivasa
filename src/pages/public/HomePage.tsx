import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  FileText,
  IndianRupee,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { getRentPeriodSummary } from '../../domain/actions';
import { formatInrFromPaise } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { PortalCard } from '../../components/home/PortalCard';
import { ServiceCard } from '../../components/home/ServiceCard';
import { StatusBadge } from '../../components/ui/StatusBadge';

const CORE_SERVICES = [
  {
    icon: Building2,
    illustration: 'lease-tracking' as const,
    title: 'Tenant & Lease Tracking',
    copy: 'Verified tenant KYC, lease expiry alerts, security deposits, and clear occupied or vacant status for every property.',
  },
  {
    icon: IndianRupee,
    illustration: 'rent-payouts' as const,
    title: 'Rent Records & Payouts',
    copy: 'Full and partial payment tracking, transparent 8% fee deduction only on collected rent, and independent payout status.',
  },
  {
    icon: ClipboardCheck,
    illustration: 'inspections' as const,
    title: 'Scheduled Inspections',
    copy: 'Room-by-room walkthroughs with IST appointment slots, photo evidence, and published PDF inspection reports.',
  },
  {
    icon: Wrench,
    illustration: 'maintenance' as const,
    title: 'Supervised Maintenance',
    copy: 'Local managers verify the root cause before collecting comparable quotes so minor jobs never inflate into major bills.',
  },
  {
    icon: BadgeCheck,
    illustration: 'quote-approval' as const,
    title: 'Explicit Quote Approval',
    copy: 'No repair starts without owner approval. Compare vendor price, earliest visit, and warranty side by side or request a revision.',
  },
  {
    icon: FileText,
    illustration: 'document-vault' as const,
    title: 'Verified Document Vault',
    copy: 'Leases, inspection reports, payout statements, and sample repair invoices organized by property and ready to download.',
  },
];

export function HomePage() {
  const { state } = useDemoStore();
  const decSummary = getRentPeriodSummary(state, state.activePeriodId);
  const occupiedCount = state.properties.filter((p) => p.occupancy === 'occupied').length;
  const vacantCount = state.properties.length - occupiedCount;
  const awaitingApprovalCount = state.repairs.filter(
    (r) => r.status === 'awaiting_approval',
  ).length;
  const sigRepair = state.repairs.find((r) => r.id === 'rep-gomti-basin');

  return (
    <PublicLayout>
      {/* Hero Fold */}
      <section className="relative overflow-hidden bg-[#10263B] text-[#F8F7F4]">
        <img
          src="/assets/lucknow-hero.jpg"
          alt="Lucknow residence with warm lime plaster walls, brick jaali screens, and courtyard greenery"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(16,38,59,0.94) 0%, rgba(16,38,59,0.85) 52%, rgba(16,38,59,0.68) 100%)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy & Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A3754]/90 border border-[#32577A] text-xs font-medium text-[#E8DFD1]">
                <span className="w-2 h-2 rounded-full bg-[#B88B64]" aria-hidden="true" />
                Lucknow, India • Built for Overseas &amp; Outstation Owners
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] font-semibold tracking-tight text-white max-w-lg">
                Manage your property from anywhere.
              </h1>

              <p className="text-base sm:text-lg text-[#E1E7EE] leading-relaxed max-w-xl">
                One verified local manager for your tenants, rent, and repairs. One place to see
                what’s happening and approve the costs.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/owner/repairs?repair=rep-gomti-basin#quotes"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#6D482E] transition-colors shadow-lg"
                >
                  Follow a sample repair
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/portals"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors backdrop-blur-xs"
                >
                  View all portals
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#D0DCE7]">
                <span>• Verified local managers</span>
                <span>• 8% fee only on rent collected</span>
                <span>• Live quote approvals &amp; photo proof</span>
              </div>
            </div>

            {/* Right Floating Owner Dashboard Preview (Live Store Driven) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white text-[#10263B] shadow-2xl border border-[#E4DED3] p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-[#EEF1F4] pb-3.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#875C3D]">
                      Live Owner Dashboard Preview
                    </p>
                    <p className="text-sm font-semibold text-[#10263B] mt-0.5">
                      Rohan Kapoor • Lucknow Portfolio
                    </p>
                  </div>
                  <StatusBadge tone={awaitingApprovalCount > 0 ? 'amber' : 'green'}>
                    {awaitingApprovalCount > 0
                      ? `${awaitingApprovalCount} approval needed`
                      : 'All approvals clear'}
                  </StatusBadge>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-[#F8F7F4] border border-[#E4DED3] p-3">
                    <p className="text-[11px] text-[#506070] font-medium">Properties</p>
                    <p className="text-xl font-bold text-[#10263B] tabular-nums mt-0.5">
                      {state.properties.length}
                    </p>
                    <p className="text-[11px] text-[#506070] mt-0.5">
                      {occupiedCount} occupied • {vacantCount} vacant
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F8F7F4] border border-[#E4DED3] p-3">
                    <p className="text-[11px] text-[#506070] font-medium">Dec Collected</p>
                    <p className="text-lg sm:text-xl font-bold text-[#10263B] tabular-nums mt-0.5">
                      {formatInrFromPaise(decSummary.collectedPaise)}
                    </p>
                    <p className="text-[11px] text-[#506070] tabular-nums mt-0.5">
                      of {formatInrFromPaise(decSummary.rentDuePaise)} due
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F8F7F4] border border-[#E4DED3] p-3">
                    <p className="text-[11px] text-[#506070] font-medium">Owner Net</p>
                    <p className="text-lg sm:text-xl font-bold text-[#1E6B47] tabular-nums mt-0.5">
                      {formatInrFromPaise(decSummary.ownerNetPaise)}
                    </p>
                    <p className="text-[11px] text-[#506070] tabular-nums mt-0.5">
                      After 8% fee
                    </p>
                  </div>
                </div>

                {sigRepair && (
                  <div className="rounded-xl border border-[#DDE2E6] bg-[#F8FAFB] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#10263B]">
                        Gomti Residence — Basin Leak
                      </span>
                      <StatusBadge
                        tone={
                          sigRepair.status === 'completed'
                            ? 'green'
                            : sigRepair.status === 'awaiting_approval'
                              ? 'amber'
                              : 'navy'
                        }
                      >
                        {sigRepair.status.replace(/_/g, ' ')}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-[#506070]">
                      Initial allowance {formatInrFromPaise(sigRepair.initialEstimatePaise)} •{' '}
                      {sigRepair.quotes.length} vendor quotes from ₹29,500 to ₹42,000
                    </p>
                    <Link
                      to="/owner/repairs?repair=rep-gomti-basin#quotes"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#875C3D] hover:text-[#6D482E]"
                    >
                      Inspect quotes &amp; status in Owner Portal
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Illustration-First Portal Cards */}
      <section
        aria-labelledby="workspace-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
              Interactive Connected Demo
            </p>
            <h2
              id="workspace-heading"
              className="font-editorial text-3xl sm:text-4xl font-semibold text-[#10263B] tracking-tight"
            >
              Choose your workspace
            </h2>
          </div>
          <p className="text-sm text-[#506070]">
            One shared Lucknow ledger across every role.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
          <PortalCard role="owner" title="Owner Dashboard" to="/owner" />
          <PortalCard role="manager" title="Manager Dashboard" to="/manager" />
          <PortalCard role="admin" title="Admin Dashboard" to="/admin" />
          <PortalCard
            role="vendor"
            title="Maintenance Vendor Portal"
            to="/vendor"
            badge="Future Expansion"
          />
        </div>
      </section>

      {/* Six Core Management Pillars with Animated Backgrounds */}
      <section
        aria-labelledby="services-heading"
        className="bg-[#E8EBEB]/30 border-y border-[#DDE2E6] py-14 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                What My Nivasa Handles
              </p>
              <h2
                id="services-heading"
                className="font-editorial text-3xl sm:text-4xl font-semibold text-[#10263B]"
              >
                Clear accountability across every part of homeownership
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#285A88] hover:text-[#10263B]"
            >
              See full service scope
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {CORE_SERVICES.map((item, idx) => (
              <ServiceCard
                key={item.title}
                icon={item.icon}
                title={item.title}
                description={item.copy}
                illustration={item.illustration}
                index={idx}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Owner Journey & Simple Pricing Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-[24px] bg-white border border-[#DDE2E6] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-[0_2px_10px_rgba(16,38,59,0.03)]">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
              The Owner Journey
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#10263B]">
              From onboarding a home to approving a repair with proof
            </h2>
            <ol className="space-y-3.5 pt-2 text-sm text-[#435364]">
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E8EBEB] text-xs font-semibold text-[#10263B] shrink-0 mt-0.5">
                  01
                </span>
                <span>Add your Lucknow home and get paired with a background-verified local manager.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E8EBEB] text-xs font-semibold text-[#10263B] shrink-0 mt-0.5">
                  02
                </span>
                <span>Track rent collections and monthly payouts in INR with clear fee breakdowns.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E8EBEB] text-xs font-semibold text-[#10263B] shrink-0 mt-0.5">
                  03
                </span>
                <span>Compare three vendor quotes with warranties before a single rupee is spent.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E8EBEB] text-xs font-semibold text-[#10263B] shrink-0 mt-0.5">
                  04
                </span>
                <span>Review matching before-and-after photos and download the itemized sample invoice.</span>
              </li>
            </ol>
          </div>
          <div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#6D482E] transition-colors"
            >
              Read how it works
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[24px] bg-white border border-[#DDE2E6] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-[0_2px_10px_rgba(16,38,59,0.03)]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                Simple Aligned Pricing
              </p>
              <ShieldCheck className="w-5 h-5 text-[#1E6B47]" />
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#10263B]">
              8% of rent actually collected
            </h2>
            <p className="text-sm text-[#506070] leading-relaxed">
              If your home is vacant or rent hasn’t arrived yet, our fee is ₹0. Vendor and repair
              charges are approved separately by you.
            </p>
            <div className="rounded-xl bg-[#F8F7F4] border border-[#E4DED3] p-4 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#506070]">Example monthly rent collected</span>
                <span className="font-semibold text-[#10263B]">₹25,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#506070]">My Nivasa management fee (8%)</span>
                <span className="font-semibold text-[#875C3D]">− ₹2,000</span>
              </div>
              <div className="flex justify-between border-t border-[#E4DED3] pt-2">
                <span className="font-semibold text-[#10263B]">Owner’s rent after fee</span>
                <span className="font-bold text-[#1E6B47]">₹23,000</span>
              </div>
            </div>
          </div>
          <Link
            to="/pricing"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#10263B] text-sm font-semibold text-[#10263B] hover:bg-[#10263B] hover:text-white transition-colors"
          >
            Try the fee calculator
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
