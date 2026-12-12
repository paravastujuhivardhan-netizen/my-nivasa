import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  IndianRupee,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { getRentPeriodSummary } from '../../domain/actions';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { SixMonthRentChart } from '../../components/ui/SixMonthRentChart';
import { payoutLabel, payoutTone, StatusBadge } from '../../components/ui/StatusBadge';

export function AdminOverviewPage() {
  const { state } = useDemoStore();
  const activePeriod =
    state.rentPeriods.find((p) => p.id === state.activePeriodId) ?? state.rentPeriods.at(-1)!;
  const decSummary = getRentPeriodSummary(state, activePeriod.id);

  const ownersCount = state.users.filter((u) => u.role === 'owner').length;
  const verifiedManagers = state.users.filter(
    (u) => u.role === 'manager' && u.verificationStatus === 'verified',
  ).length;
  const verifiedVendors = state.users.filter(
    (u) => u.role === 'vendor' && u.verificationStatus === 'verified',
  ).length;
  const pendingVerifications = state.verificationApplications.filter(
    (v) => v.status === 'pending' || v.status === 'needs_review',
  ).length;
  const awaitingApprovalRepairs = state.repairs.filter(
    (r) => r.status === 'awaiting_approval',
  ).length;
  const unassignedCount = state.properties.filter((p) => !p.managerId).length;

  const sixMonthData = [...state.rentPeriods]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((period) => {
      const s = getRentPeriodSummary(state, period.id);
      return {
        periodId: period.id,
        label: period.label,
        rentDuePaise: s.rentDuePaise,
        collectedPaise: s.collectedPaise,
        feePaise: s.feePaise,
        ownerNetPaise: s.ownerNetPaise,
      };
    });

  const decTransactions = state.collections
    .filter((c) => c.periodId === activePeriod.id)
    .sort((a, b) => b.collectionDate.localeCompare(a.collectionDate));

  return (
    <PortalShell
      portal="admin"
      pageTitle="Admin Operations Overview"
      pageDescription="Live Lucknow operations across properties, verifications, manager assignments, and financial splits"
      primaryAction={
        unassignedCount > 0 ? (
          <Link
            to="/admin/assignments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#6D482E]"
          >
            <UserCheck className="w-4 h-4" />
            Assign {unassignedCount} pending property
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            to="/admin/audit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754]"
          >
            <ShieldCheck className="w-4 h-4" />
            Inspect Audit Trail
          </Link>
        )
      }
    >
      {/* Operational Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 tabular-nums">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Properties</span>
            <Building2 className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{state.properties.length}</p>
          <p className="text-xs text-[#506070]">{unassignedCount} unassigned</p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Owners</span>
            <Users className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{ownersCount}</p>
          <p className="text-xs text-[#506070]">Active NRI / Outstation</p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Verified Partners</span>
            <BadgeCheck className="w-4 h-4 text-[#1E6B47]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">
            {verifiedManagers + verifiedVendors}
          </p>
          <p className="text-xs text-[#506070]">
            {verifiedManagers} managers • {verifiedVendors} vendors
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Pending Verification</span>
            <BadgeCheck className="w-4 h-4 text-[#945610]" />
          </div>
          <p className="text-2xl font-bold text-[#945610]">{pendingVerifications}</p>
          <Link to="/admin/verification" className="text-xs font-semibold text-[#875C3D]">
            Review queue →
          </Link>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Repairs Awaiting Approval</span>
            <Wrench className="w-4 h-4 text-[#945610]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{awaitingApprovalRepairs}</p>
          <p className="text-xs text-[#506070]">Waiting on owner</p>
        </div>
      </div>

      {/* December Financial Totals (Matches Owner & Manager Exactly) */}
      <section className="rounded-xl bg-[#10263B] text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-[#C89B74]" />
            <h2 className="font-sans text-base font-semibold">
              {activePeriod.fullLabel} Portfolio Financial Totals
            </h2>
          </div>
          <Link to="/admin/transactions" className="text-xs font-semibold text-[#E5B893] hover:underline">
            All transactions →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 tabular-nums">
          <div>
            <p className="text-xs text-[#B9C6D3]">Rent Due</p>
            <p className="text-xl font-bold mt-0.5">{formatInrFromPaise(decSummary.rentDuePaise)}</p>
          </div>
          <div>
            <p className="text-xs text-[#B9C6D3]">Collected</p>
            <p className="text-xl font-bold mt-0.5">{formatInrFromPaise(decSummary.collectedPaise)}</p>
          </div>
          <div>
            <p className="text-xs text-[#B9C6D3]">8% Fee</p>
            <p className="text-xl font-bold text-[#E5B893] mt-0.5">
              {formatInrFromPaise(decSummary.feePaise)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C6D3]">Manager (60%)</p>
            <p className="text-xl font-bold text-[#8CE0B3] mt-0.5">
              {formatInrFromPaise(decSummary.managerSharePaise)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C6D3]">Platform (40%)</p>
            <p className="text-xl font-bold mt-0.5">
              {formatInrFromPaise(decSummary.platformSharePaise)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C6D3]">Owner After Fee</p>
            <p className="text-xl font-bold text-[#8CE0B3] mt-0.5">
              {formatInrFromPaise(decSummary.ownerNetPaise)}
            </p>
          </div>
        </div>
      </section>

      {/* Chart + Underlying December Transaction Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-5 rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-4">
          <h2 className="font-sans text-base font-semibold text-[#10263B]">
            Six-Month Collections &amp; Fees
          </h2>
          <SixMonthRentChart data={sixMonthData} />
        </section>

        <section className="xl:col-span-7 rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DDE2E6] flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              {activePeriod.fullLabel} Underlying Transactions
            </h2>
            <span className="text-xs text-[#506070]">{decTransactions.length} receipt(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
              <thead>
                <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                  <th className="py-2.5 px-4">Property</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4 text-right">Collected</th>
                  <th className="py-2.5 px-4 text-right">Fee</th>
                  <th className="py-2.5 px-4 text-right">Mgr / Plat</th>
                  <th className="py-2.5 px-4 text-right">Owner</th>
                  <th className="py-2.5 px-4">Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F4]">
                {decTransactions.map((c) => {
                  const prop = state.properties.find((p) => p.id === c.propertyId);
                  return (
                    <tr key={c.id}>
                      <td className="py-2.5 px-4 font-semibold text-[#10263B]">{prop?.name}</td>
                      <td className="py-2.5 px-4 text-[#506070]">
                        {formatShortDate(c.collectionDate)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold">
                        {formatInrFromPaise(c.amountPaise)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-[#875C3D]">
                        {formatInrFromPaise(c.feePaise)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-xs text-[#506070]">
                        {formatInrFromPaise(c.managerSharePaise)} /{' '}
                        {formatInrFromPaise(c.platformSharePaise)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#1E6B47]">
                        {formatInrFromPaise(c.ownerNetPaise)}
                      </td>
                      <td className="py-2.5 px-4">
                        <StatusBadge tone={payoutTone(c.payoutStatus)}>
                          {payoutLabel(c.payoutStatus)}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
