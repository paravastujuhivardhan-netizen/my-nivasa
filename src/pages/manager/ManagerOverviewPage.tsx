import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardCheck,
  IndianRupee,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  getManagerEarningsSummary,
  getPropertyPeriodStatus,
  getRentPeriodSummary,
} from '../../domain/actions';
import { formatInrFromPaise } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { repairStatusLabel, repairStatusTone, StatusBadge } from '../../components/ui/StatusBadge';

export function ManagerOverviewPage() {
  const { state } = useDemoStore();
  const managerId = state.currentManagerId;
  const assignedProperties = state.properties.filter((p) => p.managerId === managerId);
  const assignedIds = new Set(assignedProperties.map((p) => p.id));

  const decSummary = getRentPeriodSummary(state, state.activePeriodId, assignedIds);
  const decEarnings = getManagerEarningsSummary(state, managerId, state.activePeriodId);

  const assignedRepairs = state.repairs.filter((r) => assignedIds.has(r.propertyId));
  const urgentRepairs = assignedRepairs.filter((r) =>
    ['approved', 'in_progress', 'revision_requested', 'awaiting_approval'].includes(r.status),
  );
  const upcomingInspections = state.inspections.filter(
    (i) => assignedIds.has(i.propertyId) && i.status !== 'published',
  );

  const unpaidProperties = assignedProperties.filter((prop) => {
    const st = getPropertyPeriodStatus(state, prop.id, state.activePeriodId);
    return st.remainingPaise > 0;
  });

  return (
    <PortalShell
      portal="manager"
      pageTitle="Manager Overview"
      pageDescription="Anika Mehta’s assigned Lucknow properties, urgent maintenance, rent collection, and earnings"
      primaryAction={
        <Link
          to="/manager/earnings"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#6D482E]"
        >
          <Wallet className="w-4 h-4" />
          Manager Earnings Ledger
          <ArrowRight className="w-4 h-4" />
        </Link>
      }
    >
      {/* Urgent Priorities */}
      {(urgentRepairs.length > 0 || unpaidProperties.length > 0) && (
        <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-3">
          <h2 className="font-sans text-base font-semibold text-[#10263B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#945610]" />
            Urgent Tasks &amp; Open Priorities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {urgentRepairs.map((rep) => {
              const prop = state.properties.find((p) => p.id === rep.propertyId);
              return (
                <Link
                  key={rep.id}
                  to={`/manager/repairs?repair=${rep.id}`}
                  className="rounded-lg border border-[#E4DED3] bg-[#FBF8F4] p-3.5 hover:border-[#875C3D] transition-colors flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#875C3D]">{prop?.name}</p>
                    <p className="text-sm font-semibold text-[#10263B] mt-0.5">{rep.title}</p>
                    <p className="text-xs text-[#506070] mt-1">
                      {rep.status === 'approved'
                        ? 'Owner approved — ready to start work'
                        : rep.status === 'in_progress'
                          ? 'In progress — publish completion proof when done'
                          : rep.status === 'revision_requested'
                            ? `Revision requested: ${rep.revisionReason}`
                            : 'Waiting on owner quote approval'}
                    </p>
                  </div>
                  <StatusBadge tone={repairStatusTone(rep.status)}>
                    {repairStatusLabel(rep.status)}
                  </StatusBadge>
                </Link>
              );
            })}

            {unpaidProperties.map((prop) => {
              const st = getPropertyPeriodStatus(state, prop.id, state.activePeriodId);
              return (
                <Link
                  key={prop.id}
                  to="/manager/rent"
                  className="rounded-lg border border-[#F0D3A8] bg-[#FDF2E2]/65 p-3.5 hover:border-[#875C3D] transition-colors flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#945610]">Rent Pending • Dec 2026</p>
                    <p className="text-sm font-semibold text-[#10263B] mt-0.5">{prop.name}</p>
                    <p className="text-xs text-[#506070] mt-1 tabular-nums">
                      Remaining due: {formatInrFromPaise(st.remainingPaise)}
                    </p>
                  </div>
                  <StatusBadge tone="amber">Collect rent</StatusBadge>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Headline Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Assigned Properties</span>
            <Building2 className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{assignedProperties.length}</p>
          <p className="text-xs text-[#506070]">
            {assignedProperties.filter((p) => p.occupancy === 'occupied').length} occupied •{' '}
            {assignedProperties.filter((p) => p.occupancy === 'vacant').length} vacant
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Dec Rent Collected</span>
            <IndianRupee className="w-4 h-4 text-[#1E6B47]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">
            {formatInrFromPaise(decSummary.collectedPaise)}
          </p>
          <p className="text-xs text-[#506070]">
            Outstanding: {formatInrFromPaise(decSummary.outstandingPaise)}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Dec Manager Share (60% of 8%)</span>
            <Wallet className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#1E6B47]">
            {formatInrFromPaise(decEarnings.totalManagerSharePaise)}
          </p>
          <Link
            to="/manager/earnings"
            className="text-xs font-semibold text-[#875C3D] hover:underline inline-block"
          >
            Open earnings ledger →
          </Link>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Upcoming Inspections</span>
            <ClipboardCheck className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{upcomingInspections.length}</p>
          <Link
            to="/manager/inspections"
            className="text-xs font-semibold text-[#875C3D] hover:underline inline-block"
          >
            Manage schedules →
          </Link>
        </div>
      </div>

      {/* Assigned Properties + Upcoming Inspections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DDE2E6] flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              Assigned Properties ({assignedProperties.length})
            </h2>
            <Link to="/manager/rent" className="text-xs font-semibold text-[#875C3D]">
              Record rent →
            </Link>
          </div>
          <div className="divide-y divide-[#EEF1F4]">
            {assignedProperties.map((prop) => {
              const tenancy = state.tenancies.find(
                (t) => t.propertyId === prop.id && t.status === 'active',
              );
              const st = getPropertyPeriodStatus(state, prop.id, state.activePeriodId);
              return (
                <div key={prop.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-[#10263B]">{prop.name}</p>
                    <p className="text-xs text-[#506070]">
                      {prop.area} • {tenancy ? tenancy.tenantName : 'Vacant'}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    {prop.occupancy === 'vacant' ? (
                      <StatusBadge tone="neutral">Vacant</StatusBadge>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-[#10263B]">
                          {formatInrFromPaise(st.collectedPaise)} /{' '}
                          {formatInrFromPaise(st.rentDuePaise)}
                        </p>
                        <p className="text-xs text-[#506070]">
                          {st.remainingPaise > 0
                            ? `${formatInrFromPaise(st.remainingPaise)} remaining`
                            : 'Fully collected'}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold text-[#10263B] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#875C3D]" />
              Quick Links
            </h2>
          </div>
          <div className="space-y-2.5 text-sm">
            <Link
              to="/manager/rent"
              className="flex items-center justify-between p-3 rounded-lg border border-[#DDE2E6] hover:border-[#875C3D]"
            >
              <span className="font-medium text-[#10263B]">Record December rent collection</span>
              <ArrowRight className="w-4 h-4 text-[#875C3D]" />
            </Link>
            <Link
              to="/manager/repairs"
              className="flex items-center justify-between p-3 rounded-lg border border-[#DDE2E6] hover:border-[#875C3D]"
            >
              <span className="font-medium text-[#10263B]">Manage quotes &amp; repair proofs</span>
              <ArrowRight className="w-4 h-4 text-[#875C3D]" />
            </Link>
            <Link
              to="/manager/earnings"
              className="flex items-center justify-between p-3 rounded-lg border border-[#DDE2E6] hover:border-[#875C3D]"
            >
              <span className="font-medium text-[#10263B]">Manager Earnings Ledger</span>
              <ArrowRight className="w-4 h-4 text-[#875C3D]" />
            </Link>
            <Link
              to="/manager/inspections"
              className="flex items-center justify-between p-3 rounded-lg border border-[#DDE2E6] hover:border-[#875C3D]"
            >
              <span className="font-medium text-[#10263B]">Schedule or publish inspection</span>
              <ArrowRight className="w-4 h-4 text-[#875C3D]" />
            </Link>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
