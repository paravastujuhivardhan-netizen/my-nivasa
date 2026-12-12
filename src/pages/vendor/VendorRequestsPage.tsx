import React, { useState } from 'react';
import { CheckCircle2, FileEdit } from 'lucide-react';
import { formatInrFromPaise, formatShortDate, parseRupeesInputToPaise } from '../../domain/format';
import type { VendorServiceRequest } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function VendorRequestsPage() {
  const { state, actions } = useDemoStore();
  const [activeRequest, setActiveRequest] = useState<VendorServiceRequest | null>(null);

  return (
    <PortalShell
      portal="vendor"
      pageTitle="Service Requests (Future Expansion)"
      pageDescription="Open local maintenance requests in the Vendor preview sandbox. Submitting a quote updates your Quotations ledger."
    >
      <div className="space-y-4">
        {state.vendorPreview.requests.map((req) => (
          <article
            key={req.id}
            className="rounded-xl bg-white border border-[#DDE2E6] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                  {req.propertyName} • {req.area}
                </span>
                <StatusBadge tone={req.status === 'quoted' ? 'green' : 'amber'}>
                  {req.status === 'quoted' ? 'Quote submitted' : 'Open for quotes'}
                </StatusBadge>
                <StatusBadge tone="neutral" showDot={false}>
                  Future Expansion
                </StatusBadge>
              </div>
              <h2 className="font-sans text-lg font-semibold text-[#10263B]">{req.title}</h2>
              <p className="text-xs text-[#506070]">
                Category: {req.category} • Requested {formatShortDate(req.requestedDate)} • Preferred
                visit: {req.preferredVisitIst}
              </p>
              <p className="text-sm text-[#394A5A]">{req.scopeSummary}</p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
              <div className="text-xs text-[#506070] tabular-nums">
                Estimated budget:{' '}
                <strong className="text-[#10263B]">{formatInrFromPaise(req.budgetHintPaise)}</strong>
              </div>
              <button
                type="button"
                onClick={() => setActiveRequest(req)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
              >
                <FileEdit className="w-3.5 h-3.5" />
                {req.status === 'quoted' ? 'Submit revised preview quote' : 'Draft & submit quote'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <VendorQuoteModal
        request={activeRequest}
        onClose={() => setActiveRequest(null)}
        onSubmit={(payload) => {
          const res = actions.submitVendorPreviewQuote(payload);
          if (res.ok) setActiveRequest(null);
          return res.ok ? null : res.error;
        }}
      />
    </PortalShell>
  );
}

function VendorQuoteModal({
  request,
  onClose,
  onSubmit,
}: {
  request: VendorServiceRequest | null;
  onClose: () => void;
  onSubmit: (payload: {
    requestId: string;
    amountPaise: number;
    scope: string;
    availabilityIst: string;
    warrantyDays: number;
  }) => string | null;
}) {
  const [amountRupees, setAmountRupees] = useState('5800');
  const [scope, setScope] = useState('');
  const [availabilityIst, setAvailabilityIst] = useState('14 Dec 2026, 11:30 AM IST');
  const [warrantyDays, setWarrantyDays] = useState('90');
  const [reviewMode, setReviewMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!request) return;
    setAmountRupees(String(Math.round(request.budgetHintPaise / 100) - 700));
    setScope(request.scopeSummary);
    setAvailabilityIst(request.preferredVisitIst);
    setWarrantyDays('90');
    setReviewMode(false);
    setError(null);
  }, [request]);

  if (!request) return null;

  const parsedPaise = parseRupeesInputToPaise(amountRupees);

  return (
    <ModalDialog
      open={Boolean(request)}
      onClose={onClose}
      title={reviewMode ? 'Review Vendor Quote Before Sending' : `Draft Quote — ${request.title}`}
      subtitle={`${request.propertyName} • Future Expansion Sandbox`}
      maxWidthClass="max-w-lg"
    >
      {!reviewMode ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!parsedPaise) {
              setError('Enter a quote amount greater than ₹0.');
              return;
            }
            if (scope.trim().length < 5) {
              setError('Provide clear scope details (at least 5 characters).');
              return;
            }
            setError(null);
            setReviewMode(true);
          }}
          className="space-y-4"
        >
          {error && (
            <p role="alert" className="text-xs text-[#9F2F36] bg-[#FCEBEC] p-2.5 rounded-lg">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vq-amount" className="block text-xs font-semibold text-[#10263B] mb-1">
                All-in Quote Amount (₹) *
              </label>
              <input
                id="vq-amount"
                required
                inputMode="numeric"
                value={amountRupees}
                onChange={(e) => setAmountRupees(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="vq-warranty" className="block text-xs font-semibold text-[#10263B] mb-1">
                Warranty (Days) *
              </label>
              <input
                id="vq-warranty"
                type="number"
                min={0}
                required
                value={warrantyDays}
                onChange={(e) => setWarrantyDays(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="vq-avail" className="block text-xs font-semibold text-[#10263B] mb-1">
              Availability (IST) *
            </label>
            <input
              id="vq-avail"
              required
              value={availabilityIst}
              onChange={(e) => setAvailabilityIst(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="vq-scope" className="block text-xs font-semibold text-[#10263B] mb-1">
              Work Scope &amp; Parts Included *
            </label>
            <textarea
              id="vq-scope"
              required
              rows={3}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#10263B] text-white text-sm font-semibold cursor-pointer"
            >
              Review quote
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="rounded-xl bg-[#F7F4ED] border border-[#E4DED3] p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#506070]">Request</span>
              <span className="font-semibold text-[#10263B]">{request.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#506070]">Quote Total</span>
              <span className="font-bold text-[#10263B] tabular-nums">
                {formatInrFromPaise(parsedPaise ?? 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#506070]">Visit Slot</span>
              <span className="font-medium text-[#10263B]">{availabilityIst}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#506070]">Warranty</span>
              <span className="font-semibold text-[#1E6B47]">{warrantyDays} days</span>
            </div>
            <div className="pt-2 border-t border-[#E4DED3]">
              <span className="text-[#506070] block">Scope</span>
              <p className="text-[#10263B] mt-0.5">{scope}</p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewMode(false)}
              className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm cursor-pointer"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                const err = onSubmit({
                  requestId: request.id,
                  amountPaise: parsedPaise ?? 0,
                  scope,
                  availabilityIst,
                  warrantyDays: Number(warrantyDays) || 0,
                });
                if (err) {
                  setError(err);
                  setReviewMode(false);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E6B47] text-white text-sm font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Submit quote
            </button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
