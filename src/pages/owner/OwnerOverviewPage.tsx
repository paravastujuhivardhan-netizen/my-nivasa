import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Building2, ClipboardCheck, IndianRupee, Wrench } from 'lucide-react';
import { getPropertyPeriodStatus, getRentPeriodSummary } from '../../domain/actions';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import {
  payoutLabel,
  payoutTone,
  repairStatusLabel,
  repairStatusTone,
  StatusBadge,
} from '../../components/ui/StatusBadge';

export function OwnerOverviewPage() {
  const { state } = useDemoStore();
  const activePeriod =
    state.rentPeriods.find((p) => p.id === state.activePeriodId) ?? state.rentPeriods[0]!;
  const decSummary = getRentPeriodSummary(state, activePeriod.id);

  const occupiedCount = state.properties.filter((p) => p.occupancy === 'occupied').length;
  const vacantCount = state.properties.length - occupiedCount;
  const awaitingApprovals = state.repairs.filter((r) => r.status === 'awaiting_approval');
  const openRepairs = state.repairs.filter((r) => r.status !== 'completed');
  const unassignedProperties = state.properties.filter((p) => !p.managerId);

  return (
    <PortalShell
      portal="owner"
      pageTitle="Owner Overview"
      pageDescription={`${activePeriod.fullLabel} portfolio summary across your Lucknow residences`}
      primaryAction={
        awaitingApprovals.length > 0 ? (
          <Link
            to={`/owner/repairs?repair=${awaitingApprovals[0]!.id}#quotes`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#6D482E]"
          >
            Compare quotes
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            to="/owner/properties"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754]"
          >
            View properties
            <ArrowRight className="w-4 h-4" />
          </Link>
        )
      }
    >
      {/* Needs Your Attention Banner */}
      {(awaitingApprovals.length > 0 || unassignedProperties.length > 0) && (
        <section
          aria-label="Needs your attention"
          className="rounded-xl border border-[#F0D3A8] bg-[#FDF2E2] p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#945610] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-sans text-base font-semibold text-[#10263B]">
                  Needs your attention
                </h2>
                {awaitingApprovals.map((rep) => {
                  const prop = state.properties.find((p) => p.id === rep.propertyId);
                  return (
                    <p key={rep.id} className="text-sm text-[#4F3717] mt-0.5">
                      <strong>{prop?.name}:</strong> {rep.title} — {rep.quotes.length} vendor quotes
                      ready against {formatInrFromPaise(rep.initialEstimatePaise)} initial estimate.
                    </p>
                  );
                })}
                {unassignedProperties.length > 0 && (
                  <p className="text-xs text-[#6B4A1B] mt-1">
                    {unassignedProperties.map((p) => p.name).join(', ')} currently showing{' '}
                    <strong>Assignment pending</strong> with Operations Desk.
                  </p>
                )}
              </div>
            </div>
            {awaitingApprovals[0] && (
              <Link
                to={`/owner/repairs?repair=${awaitingApprovals[0].id}#quotes`}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754]"
              >
                Compare quotes
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Headline Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Portfolio Occupancy</span>
            <Building2 className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B] tabular-nums">
            {occupiedCount} occupied • {vacantCount} vacant
          </p>
          <p className="text-xs text-[#506070]">{state.properties.length} properties in Lucknow</p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>{activePeriod.label} Collected vs Due</span>
            <IndianRupee className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B] tabular-nums">
            {formatInrFromPaise(decSummary.collectedPaise)}
          </p>
          <p className="text-xs text-[#506070] tabular-nums">
            of {formatInrFromPaise(decSummary.rentDuePaise)} rent due (
            {formatInrFromPaise(decSummary.outstandingPaise)} pending)
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>8% Fee &amp; Owner Amount</span>
            <IndianRupee className="w-4 h-4 text-[#1E6B47]" />
          </div>
          <p className="text-2xl font-bold text-[#1E6B47] tabular-nums">
            {formatInrFromPaise(decSummary.ownerNetPaise)}
          </p>
          <p className="text-xs text-[#506070] tabular-nums">
            Management fee: {formatInrFromPaise(decSummary.feePaise)} (8%)
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Open Repairs</span>
            <Wrench className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B] tabular-nums">{openRepairs.length}</p>
          <p className="text-xs text-[#506070]">
            {awaitingApprovals.length} awaiting your quote approval
          </p>
        </div>
      </div>

      {/* December Property Status Table */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DDE2E6] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              {activePeriod.fullLabel} Property Collections &amp; Payouts
            </h2>
            <p className="text-xs text-[#506070]">
              8% fee applies only on collected rent. Repair invoices are tracked separately.
            </p>
          </div>
          <Link
            to="/owner/rent"
            className="text-xs font-semibold text-[#875C3D] hover:text-[#6D482E] inline-flex items-center gap-1"
          >
            Six-month rent ledger
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Manager</th>
                <th className="py-3 px-4 text-right">Rent Due</th>
                <th className="py-3 px-4 text-right">Collected</th>
                <th className="py-3 px-4 text-right">8% Fee</th>
                <th className="py-3 px-4 text-right">Owner Net</th>
                <th className="py-3 px-4">Payout Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4] tabular-nums">
              {state.properties.map((prop) => {
                const status = getPropertyPeriodStatus(state, prop.id, activePeriod.id);
                const mgr = state.users.find((u) => u.id === prop.managerId);
                const isVacant = prop.occupancy === 'vacant';
                return (
                  <tr key={prop.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#10263B]">{prop.name}</div>
                      <div className="text-xs text-[#506070]">{prop.area}</div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {mgr ? (
                        <span className="text-[#10263B] font-medium">{mgr.name}</span>
                      ) : (
                        <StatusBadge tone="amber">Assignment pending</StatusBadge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-[#10263B]">
                      {isVacant ? 'Vacant' : formatInrFromPaise(status.rentDuePaise)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#10263B]">
                      {formatInrFromPaise(status.collectedPaise)}
                    </td>
                    <td className="py-3 px-4 text-right text-[#875C3D]">
                      {formatInrFromPaise(status.feePaise)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1E6B47]">
                      {formatInrFromPaise(status.ownerNetPaise)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge tone={payoutTone(status.payoutStatus)}>
                        {payoutLabel(status.payoutStatus, isVacant)}
                      </StatusBadge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Repairs & Recent Inspections Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold text-[#10263B] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#875C3D]" />
              Active &amp; Recent Repairs
            </h2>
            <Link to="/owner/repairs" className="text-xs font-semibold text-[#875C3D]">
              All repairs
            </Link>
          </div>
          <div className="space-y-3">
            {state.repairs.slice(0, 3).map((rep) => {
              const prop = state.properties.find((p) => p.id === rep.propertyId);
              return (
                <Link
                  key={rep.id}
                  to={`/owner/repairs?repair=${rep.id}`}
                  className="block rounded-lg border border-[#E6EAEE] p-3.5 hover:border-[#875C3D] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#10263B]">{rep.title}</p>
                      <p className="text-xs text-[#506070] mt-0.5">
                        {prop?.name} • Reported {formatShortDate(rep.reportedDate)}
                      </p>
                    </div>
                    <StatusBadge tone={repairStatusTone(rep.status)}>
                      {repairStatusLabel(rep.status)}
                    </StatusBadge>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold text-[#10263B] flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#875C3D]" />
              Inspections
            </h2>
            <Link to="/owner/inspections" className="text-xs font-semibold text-[#875C3D]">
              View reports
            </Link>
          </div>
          <div className="space-y-3">
            {state.inspections.slice(0, 3).map((insp) => {
              const prop = state.properties.find((p) => p.id === insp.propertyId);
              return (
                <div key={insp.id} className="rounded-lg border border-[#E6EAEE] p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#10263B]">{insp.title}</p>
                      <p className="text-xs text-[#506070] mt-0.5">
                        {prop?.name} • {insp.scheduledTimeIst}
                      </p>
                    </div>
                    <StatusBadge tone={insp.status === 'published' ? 'green' : 'navy'}>
                      {insp.status === 'published' ? 'Published' : 'Scheduled'}
                    </StatusBadge>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
