import { useState } from 'react';
import { FilterX, Wallet } from 'lucide-react';
import { getManagerEarningsSummary } from '../../domain/actions';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { calculateRentFeeSplit } from '../../domain/money';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { payoutLabel, payoutTone, StatusBadge } from '../../components/ui/StatusBadge';

export function ManagerEarningsPage() {
  const { state } = useDemoStore();
  const [propertyFilter, setPropertyFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState(state.activePeriodId);
  const [statusFilter, setStatusFilter] = useState('all');

  const assignedProperties = state.properties.filter(
    (p) => p.managerId === state.currentManagerId,
  );
  const monthEarnings = getManagerEarningsSummary(
    state,
    state.currentManagerId,
    state.activePeriodId,
  );
  const allEarnings = getManagerEarningsSummary(state, state.currentManagerId);

  const filteredRows = allEarnings.rows
    .filter((row) => {
      if (propertyFilter !== 'all' && row.propertyId !== propertyFilter) return false;
      if (monthFilter !== 'all' && row.periodId !== monthFilter) return false;
      if (statusFilter !== 'all' && row.payoutStatus !== statusFilter) return false;
      return true;
    })
    .sort((a, b) => b.collectionDate.localeCompare(a.collectionDate));

  const exampleSplit = calculateRentFeeSplit(2500000);

  return (
    <PortalShell
      portal="manager"
      pageTitle="Manager Earnings Ledger"
      pageDescription="60% of the 8% management fee earned on actual rent collections across your assigned properties"
    >
      {/* Monthly Headline Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Earnings This Month (Dec)</span>
            <Wallet className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">
            {formatInrFromPaise(monthEarnings.totalManagerSharePaise)}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <p className="text-xs text-[#506070]">Transferred (Dec)</p>
          <p className="text-2xl font-bold text-[#1E6B47]">
            {formatInrFromPaise(monthEarnings.transferredPaise)}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <p className="text-xs text-[#506070]">Scheduled (Dec)</p>
          <p className="text-2xl font-bold text-[#10263B]">
            {formatInrFromPaise(monthEarnings.scheduledPaise)}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <p className="text-xs text-[#506070]">Pending (Dec)</p>
          <p className="text-2xl font-bold text-[#945610]">
            {formatInrFromPaise(monthEarnings.pendingPaise)}
          </p>
        </div>
      </div>

      {/* Explicit ₹25,000 Commission Example */}
      <section className="rounded-xl bg-[#F7F4ED] border border-[#E4DED3] p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
              Commission Rule Reference (₹25,000 Example)
            </p>
            <p className="text-sm text-[#10263B] mt-1">
              Every rupee collected earns 8% fee (60% Manager / 40% Platform). Uncollected rent
              earns ₹0; repairs are separate.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums shrink-0">
            <div className="bg-white rounded-lg border border-[#E4DED3] px-3 py-2">
              <span className="text-[#506070] block">Total Fee (8%)</span>
              <span className="font-bold text-[#10263B]">
                {formatInrFromPaise(exampleSplit.feePaise)}
              </span>
            </div>
            <div className="bg-white rounded-lg border border-[#E4DED3] px-3 py-2">
              <span className="text-[#506070] block">Manager Share</span>
              <span className="font-bold text-[#1E6B47]">
                {formatInrFromPaise(exampleSplit.managerSharePaise)}
              </span>
            </div>
            <div className="bg-white rounded-lg border border-[#E4DED3] px-3 py-2">
              <span className="text-[#506070] block">Platform Share</span>
              <span className="font-bold text-[#875C3D]">
                {formatInrFromPaise(exampleSplit.platformSharePaise)}
              </span>
            </div>
            <div className="bg-white rounded-lg border border-[#E4DED3] px-3 py-2">
              <span className="text-[#506070] block">Owner Amount</span>
              <span className="font-bold text-[#10263B]">
                {formatInrFromPaise(exampleSplit.ownerNetPaise)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="earn-prop-filter" className="text-xs font-semibold text-[#506070]">
            Property
          </label>
          <select
            id="earn-prop-filter"
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="rounded-lg border border-[#DDE2E6] px-3 py-1.5 text-sm bg-white"
          >
            <option value="all">All properties</option>
            {assignedProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="earn-month-filter" className="text-xs font-semibold text-[#506070]">
            Month
          </label>
          <select
            id="earn-month-filter"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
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
          <label htmlFor="earn-status-filter" className="text-xs font-semibold text-[#506070]">
            Payout Status
          </label>
          <select
            id="earn-status-filter"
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

        {(propertyFilter !== 'all' || monthFilter !== 'all' || statusFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setPropertyFilter('all');
              setMonthFilter('all');
              setStatusFilter('all');
            }}
            className="text-xs font-semibold text-[#875C3D] hover:underline cursor-pointer"
          >
            Show all entries
          </button>
        )}
      </div>

      {/* Earnings Ledger Table or Empty State */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        {filteredRows.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <FilterX className="w-8 h-8 text-[#875C3D] mx-auto" />
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              No matching commission entries
            </h2>
            <p className="text-xs text-[#506070] max-w-md mx-auto">
              No rent receipts match the current Property, Month, and Payout Status combination.
            </p>
            <button
              type="button"
              onClick={() => {
                setPropertyFilter('all');
                setMonthFilter('all');
                setStatusFilter('all');
              }}
              className="px-4 py-2 rounded-lg bg-[#10263B] text-white text-xs font-semibold cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm tabular-nums">
              <thead>
                <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-4 text-right">Rent Collected</th>
                  <th className="py-3 px-4">Collection Date</th>
                  <th className="py-3 px-4 text-right">Total Fee (8%)</th>
                  <th className="py-3 px-4 text-right">Manager Share (60%)</th>
                  <th className="py-3 px-4">Payout Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F4]">
                {filteredRows.map((row) => {
                  const prop = state.properties.find((p) => p.id === row.propertyId);
                  return (
                    <tr key={row.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#10263B]">{prop?.name}</div>
                        <div className="text-xs text-[#506070]">{row.reference}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        {formatInrFromPaise(row.amountPaise)}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#506070]">
                        {formatShortDate(row.collectionDate)}
                      </td>
                      <td className="py-3 px-4 text-right text-[#875C3D]">
                        {formatInrFromPaise(row.feePaise)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#1E6B47]">
                        {formatInrFromPaise(row.managerSharePaise)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge tone={payoutTone(row.payoutStatus)}>
                          {payoutLabel(row.payoutStatus)}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PortalShell>
  );
}
