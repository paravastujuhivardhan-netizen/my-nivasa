import React, { useState } from 'react';
import { Camera, Receipt, Upload } from 'lucide-react';
import { processImageAttachment } from '../../domain/attachments';
import { formatInrFromPaise, formatIstTimestamp, parseRupeesInputToPaise } from '../../domain/format';
import type { VendorWorkOrder } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function VendorWorkOrdersPage() {
  const { state, actions } = useDemoStore();
  const [updateTarget, setUpdateTarget] = useState<VendorWorkOrder | null>(null);
  const [invoiceTarget, setInvoiceTarget] = useState<VendorWorkOrder | null>(null);

  return (
    <PortalShell
      portal="vendor"
      pageTitle="Work Orders (Future Expansion)"
      pageDescription="Post technician progress updates with sample photos and raise work-order invoices"
    >
      <div className="space-y-5">
        {state.vendorPreview.workOrders.map((wo) => (
          <section
            key={wo.id}
            className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF1F4] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                    {wo.propertyName} • {wo.area}
                  </span>
                  <StatusBadge tone="amber" showDot={false}>
                    Future Expansion
                  </StatusBadge>
                </div>
                <h2 className="font-sans text-lg font-semibold text-[#10263B] mt-1">{wo.title}</h2>
                <p className="text-xs text-[#506070] mt-0.5">
                  Scheduled: {wo.scheduledVisitIst} • Approved:{' '}
                  <strong className="text-[#10263B] tabular-nums">
                    {formatInrFromPaise(wo.approvedAmountPaise)}
                  </strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={wo.status === 'completed' ? 'green' : 'navy'}>
                  {wo.status.replace(/_/g, ' ')}
                </StatusBadge>
                <button
                  type="button"
                  onClick={() => setUpdateTarget(wo)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Post progress + photo
                </button>
                {!wo.invoiceId && (
                  <button
                    type="button"
                    onClick={() => setInvoiceTarget(wo)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    Submit invoice
                  </button>
                )}
              </div>
            </div>

            <p className="text-sm text-[#394A5A]">{wo.scope}</p>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#506070]">
                Progress Log
              </p>
              {wo.updates.map((upd) => (
                <div
                  key={upd.id}
                  className="rounded-lg border border-[#EEF1F4] bg-[#F8FAFB] p-3 flex flex-col sm:flex-row gap-3"
                >
                  {upd.photoUrl && (
                    <img
                      src={upd.photoUrl}
                      alt={upd.photoCaption ?? 'Work order sample photo'}
                      className="w-28 h-20 object-cover rounded-md shrink-0"
                    />
                  )}
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#10263B]">{upd.note}</p>
                    <p className="text-[11px] text-[#506070]">
                      {formatIstTimestamp(upd.atIso)}
                      {upd.photoCaption ? ` • ${upd.photoCaption}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <WorkOrderProgressModal
        workOrder={updateTarget}
        onClose={() => setUpdateTarget(null)}
        onSubmit={(payload) => {
          const res = actions.postVendorWorkOrderUpdate(payload);
          if (res.ok) setUpdateTarget(null);
          return res.ok ? null : res.error;
        }}
      />

      <WorkOrderInvoiceModal
        workOrder={invoiceTarget}
        onClose={() => setInvoiceTarget(null)}
        onSubmit={(payload) => {
          const res = actions.submitVendorWorkOrderInvoice(payload);
          if (res.ok) setInvoiceTarget(null);
          return res.ok ? null : res.error;
        }}
      />
    </PortalShell>
  );
}

function WorkOrderProgressModal({
  workOrder,
  onClose,
  onSubmit,
}: {
  workOrder: VendorWorkOrder | null;
  onClose: () => void;
  onSubmit: (payload: {
    workOrderId: string;
    note: string;
    photoUrl?: string;
    photoCaption?: string;
    markCompleted?: boolean;
  }) => string | null;
}) {
  const [note, setNote] = useState(
    'Installed new stainless braided connectors and verified leak-free sink flow.',
  );
  const [photoUrl, setPhotoUrl] = useState('/assets/basin-after.jpg');
  const [photoCaption, setPhotoCaption] = useState('Generated sample photo — Work order completion');
  const [lifetimeNote, setLifetimeNote] = useState(
    'Using bundled sample photo (persisted across reloads).',
  );
  const [markCompleted, setMarkCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!workOrder) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await processImageAttachment(
      file,
      'Vendor progress photo',
      `Vendor upload: ${file.name}`,
    );
    setPhotoUrl(res.attachment.url);
    setPhotoCaption(res.attachment.caption);
    setLifetimeNote(res.lifetimeNotice);
  };

  return (
    <ModalDialog
      open={Boolean(workOrder)}
      onClose={onClose}
      title="Post Work Order Update"
      subtitle={workOrder.title}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const err = onSubmit({
            workOrderId: workOrder.id,
            note,
            photoUrl,
            photoCaption,
            markCompleted,
          });
          if (err) setError(err);
        }}
        className="space-y-4"
      >
        {error && (
          <p role="alert" className="text-xs text-[#9F2F36] bg-[#FCEBEC] p-2.5 rounded-lg">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="wo-note" className="block text-xs font-semibold text-[#10263B] mb-1">
            Progress Note *
          </label>
          <textarea
            id="wo-note"
            required
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-2">
          <img src={photoUrl} alt={photoCaption} className="w-full h-36 object-cover rounded-lg" />
          <label
            htmlFor="wo-upload"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Replace sample photo
          </label>
          <input
            id="wo-upload"
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="sr-only"
          />
          <p className="text-[11px] text-[#506070]">{lifetimeNote}</p>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-[#10263B]">
          <input
            type="checkbox"
            checked={markCompleted}
            onChange={(e) => setMarkCompleted(e.target.checked)}
          />
          Mark work order completed
        </label>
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
            Save update
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function WorkOrderInvoiceModal({
  workOrder,
  onClose,
  onSubmit,
}: {
  workOrder: VendorWorkOrder | null;
  onClose: () => void;
  onSubmit: (payload: { workOrderId: string; amountPaise: number; reference: string }) => string | null;
}) {
  const [amountRupees, setAmountRupees] = useState(
    workOrder ? String(Math.round(workOrder.approvedAmountPaise / 100)) : '5200',
  );
  const [reference, setReference] = useState('VND-INV-2026-120');
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!workOrder) return;
    setAmountRupees(String(Math.round(workOrder.approvedAmountPaise / 100)));
    setReference('VND-INV-2026-120');
    setError(null);
  }, [workOrder]);

  if (!workOrder) return null;

  return (
    <ModalDialog
      open={Boolean(workOrder)}
      onClose={onClose}
      title="Submit Work Order Invoice"
      subtitle={`${workOrder.propertyName} • Approved ${formatInrFromPaise(workOrder.approvedAmountPaise)}`}
      maxWidthClass="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const paise = parseRupeesInputToPaise(amountRupees);
          if (!paise) {
            setError('Enter a valid invoice amount.');
            return;
          }
          const err = onSubmit({
            workOrderId: workOrder.id,
            amountPaise: paise,
            reference,
          });
          if (err) setError(err);
        }}
        className="space-y-4"
      >
        {error && (
          <p role="alert" className="text-xs text-[#9F2F36] bg-[#FCEBEC] p-2.5 rounded-lg">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="vi-amt" className="block text-xs font-semibold text-[#10263B] mb-1">
            Invoice Amount (₹) *
          </label>
          <input
            id="vi-amt"
            required
            inputMode="numeric"
            value={amountRupees}
            onChange={(e) => setAmountRupees(e.target.value)}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="vi-ref" className="block text-xs font-semibold text-[#10263B] mb-1">
            Invoice Reference *
          </label>
          <input
            id="vi-ref"
            required
            value={reference}
            onChange={(e) => setReference(e.target.value)}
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
            className="px-4 py-2 rounded-lg bg-[#1E6B47] text-white text-sm font-semibold cursor-pointer"
          >
            Submit invoice
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
