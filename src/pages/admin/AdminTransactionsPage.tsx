import { useState } from 'react';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { sumCollectionFinancials } from '../../domain/money';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { payoutLabel, payoutTone, StatusBadge } from '../../components/ui/StatusBadge';

export function AdminTransactionsPage() {
  const { state, actions } = useDemoStore();
  const [periodFilter, setPeriodFilter] = useState(state.activePeriodId);
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = state.collections
    .filter((c) => {
      if (periodFilter !== 'all' && c.periodId !== periodFilter) return false;
      if (statusFilter !== 'all' && c.payoutStatus !== statusFilter) return false;
      return true;
    })
    .sort((a, b) => b.collectionDate.localeCompare(a.collectionDate));

  const totals = sumCollectionFinancials(filtered);

  return (
    <PortalShell
      portal="admin"
      pageTitle="Transactions & Fee Splits"
      pageDescription="Receipt-level rent collections, 8% fee breakdown (60% Manager / 40% Platform), and payout statuses"
    >
      <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="adm-period" className="text-xs font-semibold text-[#506070]">
            Period
          </label>
          <select
            id="adm-period"
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="rounded-lg border border-[#DDE2E6] px-3 py-1.5 text-sm bg-white"
          >
            <option value="all">All 6 months</option>
            {[...state.rentPeriods]
              .sort((a, b) => b.sortOrder - a.sortOrder)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullLabel}
                </option>
              ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="adm-payout" className="text-xs font-semibold text-[#506070]">
            Payout Status
          </label>
          <select
            id="adm-payout"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#DDE2E6] px-3 py-1.5 text-sm bg-white"
          >
            <option value="all">All statuses</option>
            <option value="transferred">Transferred</option>
            <option value="scheduled">Scheduled</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Filtered Totals */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 tabular-nums">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Collected Rent</p>
          <p className="text-lg font-bold text-[#10263B]">
            {formatInrFromPaise(totals.collectedPaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Total 8% Fee</p>
          <p className="text-lg font-bold text-[#875C3D]">{formatInrFromPaise(totals.feePaise)}</p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Manager Share (60%)</p>
          <p className="text-lg font-bold text-[#1E6B47]">
            {formatInrFromPaise(totals.managerSharePaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Platform Share (40%)</p>
          <p className="text-lg font-bold text-[#10263B]">
            {formatInrFromPaise(totals.platformSharePaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Owner Net</p>
          <p className="text-lg font-bold text-[#1E6B47]">
            {formatInrFromPaise(totals.ownerNetPaise)}
          </p>
        </div>
      </div>

      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Property &amp; Ref</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Rent Collected</th>
                <th className="py-3 px-4 text-right">8% Fee</th>
                <th className="py-3 px-4 text-right">Owner</th>
                <th className="py-3 px-4 text-right">Manager</th>
                <th className="py-3 px-4 text-right">Platform</th>
                <th className="py-3 px-4">Payout Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {filtered.map((c) => {
                const prop = state.properties.find((p) => p.id === c.propertyId);
                return (
                  <tr key={c.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#10263B]">{prop?.name}</div>
                      <div className="text-[11px] text-[#506070]">{c.reference}</div>
                    </td>
                    <td className="py-3 px-4 text-[#506070]">{formatShortDate(c.collectionDate)}</td>
                    <td className="py-3 px-4 text-right font-semibold">
                      {formatInrFromPaise(c.amountPaise)}
                    </td>
                    <td className="py-3 px-4 text-right text-[#875C3D]">
                      {formatInrFromPaise(c.feePaise)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1E6B47]">
                      {formatInrFromPaise(c.ownerNetPaise)}
                    </td>
                    <td className="py-3 px-4 text-right">{formatInrFromPaise(c.managerSharePaise)}</td>
                    <td className="py-3 px-4 text-right">{formatInrFromPaise(c.platformSharePaise)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge tone={payoutTone(c.payoutStatus)}>
                        {payoutLabel(c.payoutStatus)}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {c.payoutStatus === 'pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            actions.advanceCollectionPayoutStatus({
                              collectionId: c.id,
                              nextStatus: 'scheduled',
                              actorId: 'user-admin-meera',
                            })
                          }
                          className="px-2.5 py-1 rounded border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                        >
                          Schedule
                        </button>
                      )}
                      {c.payoutStatus === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() =>
                            actions.advanceCollectionPayoutStatus({
                              collectionId: c.id,
                              nextStatus: 'transferred',
                              actorId: 'user-admin-meera',
                            })
                          }
                          className="px-2.5 py-1 rounded bg-[#1E6B47] text-white text-xs font-semibold hover:bg-[#175337] cursor-pointer"
                        >
                          Mark transferred
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </PortalShell>
  );
}
