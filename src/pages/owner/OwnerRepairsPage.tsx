import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileCheck,
  MessageSquareWarning,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatInrFromPaise, formatIstTimestamp, formatShortDate } from '../../domain/format';
import { triggerSampleDocumentDownload } from '../../domain/pdf';
import type { DocumentRecord, RepairQuoteRecord } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { DocumentPreviewModal } from '../../components/ui/DocumentPreviewModal';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { repairStatusLabel, repairStatusTone, StatusBadge } from '../../components/ui/StatusBadge';

export function OwnerRepairsPage() {
  const { state, actions } = useDemoStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedRepairId = searchParams.get('repair');

  const [selectedRepairId, setSelectedRepairId] = useState<string>(() => {
    if (requestedRepairId && state.repairs.some((r) => r.id === requestedRepairId)) {
      return requestedRepairId;
    }
    return state.repairs[0]?.id ?? '';
  });

  useEffect(() => {
    if (requestedRepairId && state.repairs.some((r) => r.id === requestedRepairId)) {
      setSelectedRepairId(requestedRepairId);
    }
  }, [requestedRepairId, state.repairs]);

  useEffect(() => {
    if (window.location.hash === '#quotes') {
      const target = document.getElementById('quotes');
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }
  }, [selectedRepairId]);

  const [confirmQuote, setConfirmQuote] = useState<RepairQuoteRecord | null>(null);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionReason, setRevisionReason] = useState('');
  const [revisionError, setRevisionError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const selectedRepair =
    state.repairs.find((r) => r.id === selectedRepairId) ?? state.repairs[0] ?? null;
  const property = selectedRepair
    ? state.properties.find((p) => p.id === selectedRepair.propertyId)
    : null;
  const approvedQuote = selectedRepair?.quotes.find(
    (q) => q.id === selectedRepair.approvedQuoteId,
  );
  const invoiceDoc = selectedRepair?.invoiceId
    ? state.documents.find((d) => d.id === selectedRepair.invoiceId) ?? null
    : null;

  const handleSelectRepair = (id: string) => {
    setSelectedRepairId(id);
    setSearchParams({ repair: id });
  };

  return (
    <PortalShell
      portal="owner"
      pageTitle="Repairs & Quote Approvals"
      pageDescription="Compare vendor quotes side by side, approve exact terms, and verify completion with before/after proof"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List of Repairs */}
        <aside className="lg:col-span-4 space-y-3" aria-label="Repairs list">
          {state.repairs.map((rep) => {
            const prop = state.properties.find((p) => p.id === rep.propertyId);
            const active = selectedRepair?.id === rep.id;
            const repApproved = rep.quotes.find((q) => q.id === rep.approvedQuoteId);
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => handleSelectRepair(rep.id)}
                className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border-[#10263B] ring-1 ring-[#10263B] shadow-xs'
                    : 'bg-white border-[#DDE2E6] hover:border-[#875C3D]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-[#875C3D]">{prop?.name}</span>
                  <StatusBadge tone={repairStatusTone(rep.status)}>
                    {repairStatusLabel(rep.status)}
                  </StatusBadge>
                </div>
                <p className="font-semibold text-sm text-[#10263B] mt-1.5">{rep.title}</p>
                <div className="flex items-center justify-between text-xs text-[#506070] mt-2 tabular-nums">
                  <span>Est. {formatInrFromPaise(rep.initialEstimatePaise)}</span>
                  <span>
                    {repApproved
                      ? `Approved ${formatInrFromPaise(repApproved.amountPaise)}`
                      : `${rep.quotes.length} quote(s)`}
                  </span>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Detail Panel */}
        {selectedRepair && (
          <div className="lg:col-span-8 space-y-5">
            {/* Summary Card */}
            <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                    {property?.name} • {property?.area}
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#10263B] mt-0.5">
                    {selectedRepair.title}
                  </h2>
                  <p className="text-xs text-[#506070] mt-1">
                    Reported {formatShortDate(selectedRepair.reportedDate)} by{' '}
                    {selectedRepair.reportedBy} • Category: {selectedRepair.category}
                  </p>
                </div>
                <StatusBadge tone={repairStatusTone(selectedRepair.status)}>
                  {repairStatusLabel(selectedRepair.status)}
                </StatusBadge>
              </div>

              <p className="text-sm text-[#2E3E4E] leading-relaxed">{selectedRepair.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-[#F7F4ED] border border-[#E4DED3] p-4 text-xs">
                <div>
                  <span className="text-[#506070] block">Manager Initial Estimate</span>
                  <span className="text-base font-bold text-[#10263B] tabular-nums">
                    {formatInrFromPaise(selectedRepair.initialEstimatePaise)}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[#506070] block">Manager Assessment Notes</span>
                  <span className="text-[#10263B] leading-relaxed block mt-0.5">
                    {selectedRepair.managerNotes}
                  </span>
                </div>
              </div>

              {selectedRepair.revisionReason && (
                <div className="rounded-lg border border-[#F0C1C4] bg-[#FCEBEC] p-3.5 text-xs text-[#842029]">
                  <strong>Revision requested by owner:</strong> {selectedRepair.revisionReason}
                </div>
              )}
            </section>

            {/* Approved Terms Card (when approved/in_progress/completed) */}
            {approvedQuote && (
              <section className="rounded-xl bg-[#E7F4EC] border border-[#BFE2CD] p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#175337] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    Approved Terms Locked
                  </h3>
                  <span className="text-lg font-bold text-[#175337] tabular-nums">
                    {formatInrFromPaise(approvedQuote.amountPaise)}
                  </span>
                </div>
                <p className="text-xs text-[#1C4D34]">
                  <strong>Selected Vendor:</strong> {approvedQuote.vendorName} •{' '}
                  <strong>Warranty:</strong> {approvedQuote.warrantyDays} days •{' '}
                  <strong>Scheduled Visit:</strong> {approvedQuote.earliestVisitIst}
                </p>
                <p className="text-xs text-[#1C4D34]">
                  <strong>Approved Scope:</strong> {approvedQuote.scope}
                </p>
              </section>
            )}

            {/* Quote Comparison Section */}
            <section
              id="quotes"
              className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-4 scroll-mt-20"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-sans text-base font-semibold text-[#10263B]">
                    Comparable Vendor Quotes ({selectedRepair.quotes.length})
                  </h3>
                  <p className="text-xs text-[#506070]">
                    Every quote covers the confirmed scope. You choose the vendor before work starts.
                  </p>
                </div>
                {selectedRepair.status === 'awaiting_approval' && (
                  <button
                    type="button"
                    onClick={() => {
                      setRevisionError(null);
                      setRevisionOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#9F2F36] hover:bg-[#FCEBEC] cursor-pointer"
                  >
                    <MessageSquareWarning className="w-3.5 h-3.5" />
                    Request revision
                  </button>
                )}
              </div>

              {selectedRepair.quotes.length === 0 ? (
                <p className="text-sm text-[#506070] py-4">
                  Manager is collecting quotes from local Lucknow vendors.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {selectedRepair.quotes.map((quote) => {
                    const isSelected = selectedRepair.approvedQuoteId === quote.id;
                    return (
                      <div
                        key={quote.id}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                          isSelected
                            ? 'border-[#1E6B47] bg-[#F3FAF6] ring-1 ring-[#1E6B47]'
                            : quote.recommended
                              ? 'border-[#875C3D] bg-[#FBF8F4]'
                              : 'border-[#DDE2E6] bg-white'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-sm text-[#10263B]">
                              {quote.vendorName}
                            </h4>
                            {isSelected ? (
                              <StatusBadge tone="green">Approved</StatusBadge>
                            ) : quote.recommended ? (
                              <StatusBadge tone="amber" showDot={false}>
                                Recommended
                              </StatusBadge>
                            ) : null}
                          </div>

                          <p className="text-2xl font-bold text-[#10263B] tabular-nums">
                            {formatInrFromPaise(quote.amountPaise)}
                          </p>

                          <dl className="space-y-1 text-xs">
                            <div className="flex justify-between gap-2">
                              <dt className="text-[#506070]">Earliest visit:</dt>
                              <dd className="font-semibold text-[#10263B]">
                                {quote.earliestVisitLabel}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-2">
                              <dt className="text-[#506070]">IST Slot:</dt>
                              <dd className="text-[#10263B]">{quote.earliestVisitIst}</dd>
                            </div>
                            <div className="flex justify-between gap-2">
                              <dt className="text-[#506070]">Warranty:</dt>
                              <dd className="font-semibold text-[#1E6B47]">
                                {quote.warrantyDays} days
                              </dd>
                            </div>
                          </dl>

                          <p className="text-xs text-[#506070] leading-relaxed border-t border-[#E6EAEE] pt-2">
                            {quote.scope}
                          </p>
                          {quote.notes && (
                            <p className="text-[11px] text-[#875C3D] leading-snug">
                              {quote.notes}
                            </p>
                          )}
                        </div>

                        {selectedRepair.status === 'awaiting_approval' && (
                          <button
                            type="button"
                            onClick={() => setConfirmQuote(quote)}
                            className={`w-full py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              quote.recommended
                                ? 'bg-[#875C3D] text-white hover:bg-[#6D482E]'
                                : 'bg-[#10263B] text-white hover:bg-[#1A3754]'
                            }`}
                          >
                            Select &amp; Approve {formatInrFromPaise(quote.amountPaise)}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Evidence Photos (Before and After when published) */}
            {(selectedRepair.beforePhotos.length > 0 || selectedRepair.afterPhotos.length > 0) && (
              <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-sans text-base font-semibold text-[#10263B]">
                    Photo Evidence (Before &amp; After)
                  </h3>
                  <StatusBadge tone="neutral" showDot={false}>
                    <Sparkles className="w-3 h-3" />
                    Generated sample photos labeled
                  </StatusBadge>
                </div>

                {selectedRepair.completionNote && (
                  <div className="rounded-lg bg-[#F7F4ED] border border-[#E4DED3] p-3.5 text-xs text-[#10263B]">
                    <strong>Completion Note:</strong> {selectedRepair.completionNote}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedRepair.beforePhotos.map((photo) => (
                    <figure
                      key={photo.id}
                      className="rounded-xl border border-[#DDE2E6] overflow-hidden bg-[#F8FAFB]"
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        className="w-full h-56 object-cover"
                      />
                      <figcaption className="p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#10263B]">Before Work</span>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#EAECEF] text-[#455463]">
                            {photo.isGeneratedSample ? 'Generated sample photo' : 'Uploaded proof'}
                          </span>
                        </div>
                        <p className="text-xs text-[#506070]">{photo.caption}</p>
                      </figcaption>
                    </figure>
                  ))}

                  {selectedRepair.afterPhotos.map((photo) => (
                    <figure
                      key={photo.id}
                      className="rounded-xl border border-[#BFE2CD] overflow-hidden bg-[#F3FAF6]"
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        className="w-full h-56 object-cover"
                      />
                      <figcaption className="p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#175337]">After Repair</span>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#E7F4EC] text-[#175337]">
                            {photo.isGeneratedSample ? 'Generated sample photo' : 'Uploaded proof'}
                          </span>
                        </div>
                        <p className="text-xs text-[#2B5940]">{photo.caption}</p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Published Sample Invoice */}
            {invoiceDoc && (
              <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-[#1E6B47]" />
                    <h3 className="font-sans text-base font-semibold text-[#10263B]">
                      {invoiceDoc.title}
                    </h3>
                    <StatusBadge tone="amber">Sample Invoice</StatusBadge>
                  </div>
                  <p className="text-xs text-[#506070]">{invoiceDoc.subtitle}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(invoiceDoc)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerSampleDocumentDownload(invoiceDoc, property?.name ?? 'Lucknow Property')
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </button>
                </div>
              </section>
            )}

            {/* Repair Timeline */}
            <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-4">
              <h3 className="font-sans text-base font-semibold text-[#10263B] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#875C3D]" />
                Activity Timeline
              </h3>
              <ol className="space-y-3 border-l-2 border-[#E4DED3] pl-4">
                {selectedRepair.timeline.map((item) => (
                  <li key={item.id} className="space-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#10263B]">{item.title}</span>
                      <span className="text-[11px] text-[#506070]">
                        {formatIstTimestamp(item.atIso)}
                      </span>
                    </div>
                    <p className="text-xs text-[#506070]">{item.detail}</p>
                    <p className="text-[11px] text-[#875C3D]">Actor: {item.actorName}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}
      </div>

      {/* Confirmation Dialog for Approving a Quote */}
      <ModalDialog
        open={Boolean(confirmQuote)}
        onClose={() => setConfirmQuote(null)}
        title="Confirm Repair Quote Approval"
        subtitle={
          selectedRepair && property ? `${property.name} — ${selectedRepair.title}` : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {confirmQuote && selectedRepair && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-[#F7F4ED] border border-[#E4DED3] p-4 space-y-2.5">
              <div className="flex justify-between gap-3">
                <span className="text-xs text-[#506070]">Vendor</span>
                <span className="font-semibold text-[#10263B]">{confirmQuote.vendorName}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-xs text-[#506070]">Earliest Visit</span>
                <span className="font-medium text-[#10263B]">
                  {confirmQuote.earliestVisitLabel} ({confirmQuote.earliestVisitIst})
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-xs text-[#506070]">Workmanship Warranty</span>
                <span className="font-semibold text-[#1E6B47]">{confirmQuote.warrantyDays} days</span>
              </div>
              <div className="border-t border-[#E4DED3] pt-2">
                <span className="text-xs text-[#506070] block mb-1">Approved Scope</span>
                <p className="text-xs text-[#10263B] leading-relaxed">{confirmQuote.scope}</p>
              </div>
              <div className="flex justify-between items-center border-t border-[#E4DED3] pt-2.5">
                <span className="font-semibold text-[#10263B]">All-in Approved Total</span>
                <span className="text-xl font-bold text-[#10263B] tabular-nums">
                  {formatInrFromPaise(confirmQuote.amountPaise)}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#506070]">
              Approving locks these vendor terms and authorizes your local manager to start work.
              Repair charges are billed separately from your 8% monthly rent management fee.
            </p>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmQuote(null)}
                className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm font-medium text-[#10263B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = actions.approveRepairQuote({
                    repairId: selectedRepair.id,
                    quoteId: confirmQuote.id,
                    actorId: state.currentOwnerId,
                  });
                  if (res.ok) setConfirmQuote(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E6B47] text-white text-sm font-semibold hover:bg-[#175337] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve {formatInrFromPaise(confirmQuote.amountPaise)}
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Request Revision Modal */}
      <ModalDialog
        open={revisionOpen}
        onClose={() => setRevisionOpen(false)}
        title="Request Quote Revision"
        subtitle="Your reason will appear directly inside the Manager Repairs workspace."
        maxWidthClass="max-w-md"
      >
        {selectedRepair && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = actions.requestRepairRevision({
                repairId: selectedRepair.id,
                reason: revisionReason,
                actorId: state.currentOwnerId,
              });
              if (res.ok) {
                setRevisionReason('');
                setRevisionError(null);
                setRevisionOpen(false);
              } else {
                setRevisionError(res.error);
              }
            }}
            className="space-y-4"
          >
            {revisionError && (
              <p role="alert" className="text-xs text-[#9F2F36] bg-[#FCEBEC] p-2.5 rounded-lg">
                {revisionError}
              </p>
            )}
            <div>
              <label htmlFor="rev-reason" className="block text-xs font-semibold text-[#10263B] mb-1">
                Revision Reason *
              </label>
              <textarea
                id="rev-reason"
                rows={3}
                required
                value={revisionReason}
                onChange={(e) => setRevisionReason(e.target.value)}
                placeholder="e.g. Please confirm brass angle valve replacement is included in the ₹29,500 option."
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRevisionOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm font-medium text-[#10263B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#9F2F36] text-white text-sm font-semibold hover:bg-[#82252B] cursor-pointer"
              >
                Send revision request
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      <DocumentPreviewModal
        doc={previewDoc}
        propertyName={property?.name ?? 'Lucknow Property'}
        onClose={() => setPreviewDoc(null)}
      />
    </PortalShell>
  );
}
