import React, { useState } from 'react';
import { IndianRupee, PlusCircle } from 'lucide-react';
import { getPropertyPeriodStatus, getRentPeriodSummary } from '../../domain/actions';
import { formatInrFromPaise, formatShortDate, parseRupeesInputToPaise } from '../../domain/format';
import { calculateIncrementalFeeSplit } from '../../domain/money';
import type { PropertyRecord } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { payoutLabel, payoutTone, StatusBadge } from '../../components/ui/StatusBadge';

export function ManagerRentPage() {
  const { state, actions } = useDemoStore();
  const [selectedPeriodId, setSelectedPeriodId] = useState(state.activePeriodId);
  const [modalProperty, setModalProperty] = useState<PropertyRecord | null>(null);
  const [submissionToken, setSubmissionToken] = useState('');

  const assignedProperties = state.properties.filter(
    (p) => p.managerId === state.currentManagerId,
  );
  const assignedIds = new Set(assignedProperties.map((p) => p.id));
  const summary = getRentPeriodSummary(state, selectedPeriodId, assignedIds);
  const periodObj =
    state.rentPeriods.find((p) => p.id === selectedPeriodId) ?? state.rentPeriods.at(-1)!;

  const openRecordModal = (prop: PropertyRecord) => {
    setSubmissionToken(`tok-${prop.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    setModalProperty(prop);
  };

  return (
    <PortalShell
      portal="manager"
      pageTitle="Rent Collection"
      pageDescription="Record full or partial rent receipts. Commission applies immediately and payout starts as Pending."
      primaryAction={
        <div className="flex items-center gap-2">
          <label htmlFor="mgr-period-select" className="text-xs font-semibold text-[#506070]">
            Period:
          </label>
          <select
            id="mgr-period-select"
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value)}
            className="rounded-lg border border-[#DDE2E6] bg-white px-3 py-2 text-sm font-semibold text-[#10263B]"
          >
            {[...state.rentPeriods]
              .sort((a, b) => b.sortOrder - a.sortOrder)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullLabel}
                </option>
              ))}
          </select>
        </div>
      }
    >
      {/* Totals Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">{periodObj.label} Rent Due</p>
          <p className="text-xl font-bold text-[#10263B] mt-1">
            {formatInrFromPaise(summary.rentDuePaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Collected</p>
          <p className="text-xl font-bold text-[#1E6B47] mt-1">
            {formatInrFromPaise(summary.collectedPaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Remaining Balance</p>
          <p className="text-xl font-bold text-[#945610] mt-1">
            {formatInrFromPaise(summary.outstandingPaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Manager Share (60% of 8%)</p>
          <p className="text-xl font-bold text-[#875C3D] mt-1">
            {formatInrFromPaise(summary.managerSharePaise)}
          </p>
        </div>
      </div>

      {/* Rent Collection Table */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DDE2E6]">
          <h2 className="font-sans text-base font-semibold text-[#10263B]">
            Assigned Properties — {periodObj.fullLabel}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Property &amp; Tenant</th>
                <th className="py-3 px-4 text-right">Amount Due</th>
                <th className="py-3 px-4 text-right">Received</th>
                <th className="py-3 px-4 text-right">Remaining</th>
                <th className="py-3 px-4">Payout Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {assignedProperties.map((prop) => {
                const tenancy = state.tenancies.find(
                  (t) => t.propertyId === prop.id && t.status === 'active',
                );
                const st = getPropertyPeriodStatus(state, prop.id, selectedPeriodId);
                const isVacant = st.rentDuePaise === 0;
                return (
                  <tr key={prop.id}>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#10263B]">{prop.name}</div>
                      <div className="text-xs text-[#506070]">
                        {tenancy ? tenancy.tenantName : 'Vacant'} • {prop.area}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium">
                      {isVacant ? 'Vacant' : formatInrFromPaise(st.rentDuePaise)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#1E6B47]">
                      {formatInrFromPaise(st.collectedPaise)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#945610]">
                      {formatInrFromPaise(st.remainingPaise)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge tone={payoutTone(st.payoutStatus)}>
                        {payoutLabel(st.payoutStatus, isVacant)}
                      </StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isVacant ? (
                        <span className="text-xs text-[#506070]">Vacant</span>
                      ) : st.remainingPaise === 0 ? (
                        <StatusBadge tone="green">Collected</StatusBadge>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openRecordModal(prop)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          Record rent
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

      {/* Receipt Ledger for Selected Period */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DDE2E6]">
          <h2 className="font-sans text-base font-semibold text-[#10263B]">
            Receipt Entries — {periodObj.fullLabel}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-2.5 px-4">Property</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Reference</th>
                <th className="py-2.5 px-4 text-right">Collected</th>
                <th className="py-2.5 px-4 text-right">8% Fee</th>
                <th className="py-2.5 px-4 text-right">Manager (60%)</th>
                <th className="py-2.5 px-4">Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {state.collections
                .filter((c) => c.periodId === selectedPeriodId && assignedIds.has(c.propertyId))
                .map((c) => {
                  const prop = state.properties.find((p) => p.id === c.propertyId);
                  return (
                    <tr key={c.id}>
                      <td className="py-2.5 px-4 font-semibold text-[#10263B]">{prop?.name}</td>
                      <td className="py-2.5 px-4 text-[#506070]">
                        {formatShortDate(c.collectionDate)}
                      </td>
                      <td className="py-2.5 px-4 text-[#506070]">{c.reference}</td>
                      <td className="py-2.5 px-4 text-right font-semibold">
                        {formatInrFromPaise(c.amountPaise)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-[#875C3D]">
                        {formatInrFromPaise(c.feePaise)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#1E6B47]">
                        {formatInrFromPaise(c.managerSharePaise)}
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

      <RecordRentModal
        property={modalProperty}
        periodId={selectedPeriodId}
        periodLabel={periodObj.fullLabel}
        submissionToken={submissionToken}
        onClose={() => setModalProperty(null)}
        onSubmit={(payload) => {
          const res = actions.recordRentCollection({
            ...payload,
            actorId: state.currentManagerId,
          });
          if (res.ok) setModalProperty(null);
          return res.ok ? null : res.error;
        }}
      />
    </PortalShell>
  );
}

function RecordRentModal({
  property,
  periodId,
  periodLabel,
  submissionToken,
  onClose,
  onSubmit,
}: {
  property: PropertyRecord | null;
  periodId: string;
  periodLabel: string;
  submissionToken: string;
  onClose: () => void;
  onSubmit: (payload: {
    propertyId: string;
    periodId: string;
    amountPaise: number;
    collectionDate: string;
    reference: string;
    submissionToken: string;
  }) => string | null;
}) {
  const { state } = useDemoStore();
  const status = property ? getPropertyPeriodStatus(state, property.id, periodId) : null;
  const [amountInput, setAmountInput] = useState('');
  const [collectionDate, setCollectionDate] = useState('2026-12-12');
  const [reference, setReference] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedLock, setSubmittedLock] = useState(false);

  React.useEffect(() => {
    if (!property || !status) return;
    setAmountInput(String(Math.round(status.remainingPaise / 100)));
    setCollectionDate('2026-12-12');
    setReference(`UPI-${periodId.replace('-', '')}-${property.name.slice(0, 4).toUpperCase()}`);
    setError(null);
    setSubmittedLock(false);
  }, [property?.id, periodId, submissionToken]);

  if (!property || !status) return null;

  const parsedPaise = parseRupeesInputToPaise(amountInput);
  const previewSplit =
    parsedPaise && parsedPaise > 0 && parsedPaise <= status.remainingPaise
      ? calculateIncrementalFeeSplit(status.collectedPaise, parsedPaise)
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittedLock) return;
    if (!parsedPaise) {
      setError('Enter a valid positive rent amount.');
      return;
    }
    const err = onSubmit({
      propertyId: property.id,
      periodId,
      amountPaise: parsedPaise,
      collectionDate,
      reference,
      submissionToken,
    });
    if (err) {
      setError(err);
    } else {
      setSubmittedLock(true);
    }
  };

  return (
    <ModalDialog
      open={Boolean(property)}
      onClose={onClose}
      title={`Record Rent — ${property.name}`}
      subtitle={`${periodLabel} • Remaining due: ${formatInrFromPaise(status.remainingPaise)}`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="text-xs font-medium text-[#9F2F36] bg-[#FCEBEC] p-3 rounded-lg">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="rent-amount" className="block text-xs font-semibold text-[#10263B] mb-1">
            Amount Received (₹) *
          </label>
          <div className="relative">
            <IndianRupee className="w-4 h-4 text-[#506070] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="rent-amount"
              type="text"
              inputMode="numeric"
              required
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-[#DDE2E6] pl-9 pr-3 py-2 text-sm font-semibold tabular-nums"
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <button
              type="button"
              onClick={() => setAmountInput(String(Math.round(status.remainingPaise / 100)))}
              className="text-[11px] font-medium px-2.5 py-1 rounded bg-[#F1F3F4] text-[#10263B] hover:bg-[#E2E6EA] cursor-pointer"
            >
              Full remaining ({formatInrFromPaise(status.remainingPaise)})
            </button>
            {status.remainingPaise >= 200000 && (
              <button
                type="button"
                onClick={() => setAmountInput(String(Math.round(status.remainingPaise / 200)))}
                className="text-[11px] font-medium px-2.5 py-1 rounded bg-[#F1F3F4] text-[#10263B] hover:bg-[#E2E6EA] cursor-pointer"
              >
                50% partial ({formatInrFromPaise(Math.round(status.remainingPaise / 2))})
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="rent-date" className="block text-xs font-semibold text-[#10263B] mb-1">
              Collection Date *
            </label>
            <input
              id="rent-date"
              type="date"
              required
              value={collectionDate}
              onChange={(e) => setCollectionDate(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rent-ref" className="block text-xs font-semibold text-[#10263B] mb-1">
              Payment Reference
            </label>
            <input
              id="rent-ref"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="UPI / NEFT reference"
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {previewSplit && (
          <div className="rounded-xl bg-[#F7F4ED] border border-[#E4DED3] p-3.5 space-y-1.5 text-xs tabular-nums">
            <p className="font-semibold text-[#10263B]">Incremental Commission Breakdown</p>
            <div className="flex justify-between">
              <span className="text-[#506070]">Management Fee (8%)</span>
              <span className="font-semibold text-[#875C3D]">
                {formatInrFromPaise(previewSplit.feePaise)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#506070]">Manager Share (60% of fee)</span>
              <span className="font-semibold text-[#1E6B47]">
                {formatInrFromPaise(previewSplit.managerSharePaise)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#506070]">Platform Share (40% of fee)</span>
              <span className="font-medium text-[#10263B]">
                {formatInrFromPaise(previewSplit.platformSharePaise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E4DED3] pt-1.5">
              <span className="font-semibold text-[#10263B]">Owner Net Amount</span>
              <span className="font-bold text-[#10263B]">
                {formatInrFromPaise(previewSplit.ownerNetPaise)}
              </span>
            </div>
            <p className="text-[11px] text-[#506070] pt-1">
              Payout status starts as <strong>Pending</strong> immediately on save.
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm font-medium text-[#10263B] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submittedLock}
            className="px-4 py-2 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754] disabled:opacity-60 cursor-pointer"
          >
            Confirm &amp; record rent
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
