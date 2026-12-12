import { useState } from 'react';
import { CheckCircle2, UserCheck } from 'lucide-react';
import { formatIstTimestamp } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function AdminAssignmentsPage() {
  const { state, actions } = useDemoStore();
  const unassigned = state.properties.filter((p) => !p.managerId);
  const verifiedManagers = state.users.filter(
    (u) => u.role === 'manager' && u.verificationStatus === 'verified',
  );

  const [selectedManagerByProp, setSelectedManagerByProp] = useState<Record<string, string>>({});

  return (
    <PortalShell
      portal="admin"
      pageTitle="Manager Assignments"
      pageDescription="Pair unassigned Lucknow properties with verified local managers. Updates Owner & Manager portals immediately."
    >
      {/* Eligible Unassigned Properties */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-sans text-base font-semibold text-[#10263B]">
            Eligible Unassigned Properties ({unassigned.length})
          </h2>
          <StatusBadge tone={unassigned.length > 0 ? 'amber' : 'green'}>
            {unassigned.length > 0 ? `${unassigned.length} awaiting assignment` : 'All properties assigned'}
          </StatusBadge>
        </div>

        {unassigned.length === 0 ? (
          <p className="text-sm text-[#506070]">
            Every property in the portfolio currently has a verified local manager assigned.
          </p>
        ) : (
          <div className="space-y-3">
            {unassigned.map((prop) => {
              const chosenManagerId =
                selectedManagerByProp[prop.id] ?? verifiedManagers[0]?.id ?? '';
              return (
                <div
                  key={prop.id}
                  className="rounded-xl border border-[#F0D3A8] bg-[#FDF8F2] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-[#10263B]">{prop.name}</h3>
                      <StatusBadge tone="amber">Assignment pending</StatusBadge>
                    </div>
                    <p className="text-xs text-[#506070] mt-1">
                      {prop.propertyType} • {prop.address}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label htmlFor={`assign-mgr-${prop.id}`} className="sr-only">
                      Select verified manager for {prop.name}
                    </label>
                    <select
                      id={`assign-mgr-${prop.id}`}
                      value={chosenManagerId}
                      onChange={(e) =>
                        setSelectedManagerByProp((prev) => ({
                          ...prev,
                          [prop.id]: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-[#DDE2E6] bg-white px-3 py-2 text-sm font-medium text-[#10263B]"
                    >
                      {verifiedManagers.map((mgr) => (
                        <option key={mgr.id} value={mgr.id}>
                          {mgr.name} ({mgr.location})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        actions.assignManagerToProperty({
                          propertyId: prop.id,
                          managerId: chosenManagerId,
                          actorId: 'user-admin-meera',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      Confirm assignment
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Assignments Directory */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DDE2E6]">
          <h2 className="font-sans text-base font-semibold text-[#10263B]">
            Assigned Properties &amp; Verified Managers
          </h2>
        </div>
        <div className="divide-y divide-[#EEF1F4]">
          {state.properties
            .filter((p) => p.managerId)
            .map((prop) => {
              const mgr = state.users.find((u) => u.id === prop.managerId);
              const latestAssign = state.assignments.find(
                (a) => a.propertyId === prop.id && a.status === 'active',
              );
              return (
                <div
                  key={prop.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#10263B]">{prop.name}</p>
                    <p className="text-xs text-[#506070]">{prop.area}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E6B47]">
                      <CheckCircle2 className="w-4 h-4" />
                      {mgr?.name}
                    </span>
                    {latestAssign && (
                      <span className="text-[11px] text-[#506070]">
                        Assigned {formatIstTimestamp(latestAssign.assignedAtIso)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    </PortalShell>
  );
}
