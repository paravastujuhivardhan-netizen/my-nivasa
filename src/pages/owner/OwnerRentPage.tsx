import { useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { getPropertyPeriodStatus, getRentPeriodSummary } from '../../domain/actions';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { triggerSampleDocumentDownload } from '../../domain/pdf';
import type { DocumentRecord } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { DocumentPreviewModal } from '../../components/ui/DocumentPreviewModal';
import { SixMonthRentChart } from '../../components/ui/SixMonthRentChart';
import { payoutLabel, payoutTone, StatusBadge } from '../../components/ui/StatusBadge';

export function OwnerRentPage() {
  const { state } = useDemoStore();
  const [selectedPeriodId, setSelectedPeriodId] = useState(state.activePeriodId);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const selectedPeriod =
    state.rentPeriods.find((p) => p.id === selectedPeriodId) ?? state.rentPeriods.at(-1)!;
  const periodSummary = getRentPeriodSummary(state, selectedPeriod.id);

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

  const repairInvoices = state.documents.filter((d) => d.type === 'repair_invoice');

  return (
    <PortalShell
      portal="owner"
      pageTitle="Rent & Payouts"
      pageDescription="Six-month collection history, 8% fee accounting, and separate repair invoices"
      primaryAction={
        <div className="flex items-center gap-2">
          <label htmlFor="owner-period-select" className="text-xs font-semibold text-[#506070]">
            Period:
          </label>
          <select
            id="owner-period-select"
            value={selectedPeriod.id}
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
      {/* Headline Metrics for Selected Period */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">{selectedPeriod.label} Rent Due</p>
          <p className="text-xl font-bold text-[#10263B] mt-1">
            {formatInrFromPaise(periodSummary.rentDuePaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Collected</p>
          <p className="text-xl font-bold text-[#10263B] mt-1">
            {formatInrFromPaise(periodSummary.collectedPaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Management Fee (8%)</p>
          <p className="text-xl font-bold text-[#875C3D] mt-1">
            {formatInrFromPaise(periodSummary.feePaise)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4">
          <p className="text-xs text-[#506070]">Owner After Fee</p>
          <p className="text-xl font-bold text-[#1E6B47] mt-1">
            {formatInrFromPaise(periodSummary.ownerNetPaise)}
          </p>
        </div>
      </div>

      {/* Six-Month Chart + Matching Six-Month Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-6 rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-4">
          <div>
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              Six-Month Rent Overview
            </h2>
            <p className="text-xs text-[#506070]">
              Visual trend matching the exact monthly figures in the adjacent table.
            </p>
          </div>
          <SixMonthRentChart data={sixMonthData} />
        </section>

        <section className="xl:col-span-6 rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DDE2E6]">
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              Six-Month Summary Table
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
              <thead>
                <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                  <th className="py-2.5 px-4">Month</th>
                  <th className="py-2.5 px-4 text-right">Due</th>
                  <th className="py-2.5 px-4 text-right">Collected</th>
                  <th className="py-2.5 px-4 text-right">Fee (8%)</th>
                  <th className="py-2.5 px-4 text-right">Owner Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F4]">
                {sixMonthData.map((row) => (
                  <tr
                    key={row.periodId}
                    className={row.periodId === selectedPeriod.id ? 'bg-[#FDF8F2]' : ''}
                  >
                    <td className="py-2.5 px-4 font-medium text-[#10263B]">{row.label}</td>
                    <td className="py-2.5 px-4 text-right">{formatInrFromPaise(row.rentDuePaise)}</td>
                    <td className="py-2.5 px-4 text-right font-semibold">
                      {formatInrFromPaise(row.collectedPaise)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-[#875C3D]">
                      {formatInrFromPaise(row.feePaise)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#1E6B47]">
                      {formatInrFromPaise(row.ownerNetPaise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Selected Period Property-Level Rent & Payouts */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DDE2E6]">
          <h2 className="font-sans text-base font-semibold text-[#10263B]">
            {selectedPeriod.fullLabel} — Property Rent &amp; Payout Breakdown
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4 text-right">Rent Due</th>
                <th className="py-3 px-4 text-right">Rent Received</th>
                <th className="py-3 px-4">Collection Date</th>
                <th className="py-3 px-4 text-right">8% Fee</th>
                <th className="py-3 px-4 text-right">Owner Amount</th>
                <th className="py-3 px-4">Payout Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {state.properties.map((prop) => {
                const st = getPropertyPeriodStatus(state, prop.id, selectedPeriod.id);
                const isVacant = st.rentDuePaise === 0;
                return (
                  <tr key={prop.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#10263B]">{prop.name}</div>
                      <div className="text-xs text-[#506070]">{prop.area}</div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isVacant ? 'Vacant' : formatInrFromPaise(st.rentDuePaise)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold">
                      {formatInrFromPaise(st.collectedPaise)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#506070]">
                      {st.lastCollectionDate ? formatShortDate(st.lastCollectionDate) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right text-[#875C3D]">
                      {formatInrFromPaise(st.feePaise)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1E6B47]">
                      {formatInrFromPaise(st.ownerNetPaise)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge tone={payoutTone(st.payoutStatus)}>
                        {payoutLabel(st.payoutStatus, isVacant)}
                      </StatusBadge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Separate Repair Invoices Section */}
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DDE2E6] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              Repair Invoices (Separate from Management Fee)
            </h2>
            <p className="text-xs text-[#506070]">
              Vendor repair costs are approved individually and never deducted from the 8% rent
              commission formula.
            </p>
          </div>
          <StatusBadge tone="neutral">{repairInvoices.length} invoice(s)</StatusBadge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Invoice</th>
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Vendor</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {repairInvoices.map((doc) => {
                const prop = state.properties.find((p) => p.id === doc.propertyId);
                return (
                  <tr key={doc.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#10263B]">{doc.title}</div>
                      <div className="text-xs text-[#506070]">{doc.approvedReference}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#10263B]">{prop?.name ?? 'Property'}</td>
                    <td className="py-3 px-4 text-xs text-[#10263B]">{doc.vendorName ?? '—'}</td>
                    <td className="py-3 px-4 text-xs text-[#506070]">
                      {formatShortDate(doc.date)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#10263B]">
                      {doc.amountPaise !== undefined ? formatInrFromPaise(doc.amountPaise) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerSampleDocumentDownload(doc, prop?.name ?? 'Property')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <DocumentPreviewModal
        doc={previewDoc}
        propertyName={
          state.properties.find((p) => p.id === previewDoc?.propertyId)?.name ?? 'Lucknow Property'
        }
        onClose={() => setPreviewDoc(null)}
      />
    </PortalShell>
  );
}
