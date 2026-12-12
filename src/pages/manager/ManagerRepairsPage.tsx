import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Lock,
  Play,
  Plus,
  Send,
  Upload,
} from 'lucide-react';
import { processImageAttachment } from '../../domain/attachments';
import { formatInrFromPaise, formatIstTimestamp, parseRupeesInputToPaise } from '../../domain/format';
import type { MediaAttachment } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { repairStatusLabel, repairStatusTone, StatusBadge } from '../../components/ui/StatusBadge';

export function ManagerRepairsPage() {
  const { state, actions } = useDemoStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const assignedPropertyIds = new Set(
    state.properties.filter((p) => p.managerId === state.currentManagerId).map((p) => p.id),
  );
  const visibleRepairs = state.repairs.filter((r) => assignedPropertyIds.has(r.propertyId));

  const requestedId = searchParams.get('repair');
  const [selectedId, setSelectedId] = useState(
    requestedId && visibleRepairs.some((r) => r.id === requestedId)
      ? requestedId
      : visibleRepairs[0]?.id ?? '',
  );

  useEffect(() => {
    if (requestedId && visibleRepairs.some((r) => r.id === requestedId)) {
      setSelectedId(requestedId);
    }
  }, [requestedId, visibleRepairs]);

  const selected = visibleRepairs.find((r) => r.id === selectedId) ?? visibleRepairs[0] ?? null;
  const selectedProperty = selected
    ? state.properties.find((p) => p.id === selected.propertyId)
    : null;
  const approvedQuote = selected?.quotes.find((q) => q.id === selected.approvedQuoteId);

  const [newIssueOpen, setNewIssueOpen] = useState(false);
  const [addQuoteOpen, setAddQuoteOpen] = useState(false);
  const [progressNote, setProgressNote] = useState('');
  const [completeOpen, setCompleteOpen] = useState(false);

  return (
    <PortalShell
      portal="manager"
      pageTitle="Maintenance & Repairs"
      pageDescription="Log issues, gather comparable quotes, wait for owner approval, start work, and publish proof + invoice"
      primaryAction={
        <button
          type="button"
          onClick={() => setNewIssueOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Record new issue
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-3" aria-label="Assigned repair jobs">
          {visibleRepairs.map((rep) => {
            const prop = state.properties.find((p) => p.id === rep.propertyId);
            const active = selected?.id === rep.id;
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => {
                  setSelectedId(rep.id);
                  setSearchParams({ repair: rep.id });
                }}
                className={`w-full text-left rounded-xl border p-4 cursor-pointer transition-colors ${
                  active
                    ? 'bg-white border-[#10263B] ring-1 ring-[#10263B]'
                    : 'bg-white border-[#DDE2E6] hover:border-[#875C3D]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-[#875C3D]">{prop?.name}</span>
                  <StatusBadge tone={repairStatusTone(rep.status)}>
                    {repairStatusLabel(rep.status)}
                  </StatusBadge>
                </div>
                <p className="text-sm font-semibold text-[#10263B] mt-1">{rep.title}</p>
                <p className="text-xs text-[#506070] mt-1">
                  {rep.quotes.length} quote(s) • Est. {formatInrFromPaise(rep.initialEstimatePaise)}
                </p>
              </button>
            );
          })}
        </aside>

        {selected && (
          <div className="lg:col-span-8 space-y-5">
            <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                    {selectedProperty?.name} • {selectedProperty?.area}
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#10263B] mt-0.5">
                    {selected.title}
                  </h2>
                </div>
                <StatusBadge tone={repairStatusTone(selected.status)}>
                  {repairStatusLabel(selected.status)}
                </StatusBadge>
              </div>

              <p className="text-sm text-[#394A5A]">{selected.description}</p>

              {selected.revisionReason && (
                <div className="rounded-lg border border-[#F0C1C4] bg-[#FCEBEC] p-3.5 text-xs text-[#842029]">
                  <strong>Owner Revision Request:</strong> {selected.revisionReason}
                </div>
              )}

              {/* Action Controls Based on Status */}
              <div className="rounded-xl bg-[#F7F4ED] border border-[#E4DED3] p-4 flex flex-wrap items-center justify-between gap-3">
                {selected.status === 'awaiting_approval' && (
                  <div className="flex items-center gap-2 text-xs text-[#945610] font-medium">
                    <Lock className="w-4 h-4 shrink-0" />
                    Work is locked until the owner approves one of the {selected.quotes.length}{' '}
                    shared quotes.
                  </div>
                )}

                {['reported', 'quotes_pending', 'revision_requested'].includes(selected.status) && (
                  <>
                    <div className="text-xs text-[#10263B]">
                      Collect vendor quotes and share them with the owner for approval.
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setAddQuoteOpen(true)}
                        className="px-3.5 py-2 rounded-lg border border-[#10263B] text-xs font-semibold text-[#10263B] hover:bg-white cursor-pointer"
                      >
                        + Add quote
                      </button>
                      <button
                        type="button"
                        disabled={selected.quotes.length === 0}
                        onClick={() =>
                          actions.shareRepairQuotesWithOwner({
                            repairId: selected.id,
                            actorId: state.currentManagerId,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#875C3D] text-white text-xs font-semibold hover:bg-[#6D482E] disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Share quotes with owner
                      </button>
                    </div>
                  </>
                )}

                {selected.status === 'approved' && approvedQuote && (
                  <>
                    <div className="text-xs text-[#175337]">
                      <strong>Approved:</strong> {approvedQuote.vendorName} at{' '}
                      <strong>{formatInrFromPaise(approvedQuote.amountPaise)}</strong> (
                      {approvedQuote.warrantyDays}-day warranty). Ready to dispatch.
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        actions.startApprovedRepair({
                          repairId: selected.id,
                          actorId: state.currentManagerId,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start approved work
                    </button>
                  </>
                )}

                {selected.status === 'in_progress' && approvedQuote && (
                  <>
                    <div className="text-xs text-[#10263B]">
                      <strong>In Progress:</strong> {approvedQuote.vendorName} (
                      {formatInrFromPaise(approvedQuote.amountPaise)})
                    </div>
                    <button
                      type="button"
                      onClick={() => setCompleteOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E6B47] text-white text-xs font-semibold hover:bg-[#175337] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Publish completion &amp; invoice
                    </button>
                  </>
                )}

                {selected.status === 'completed' && approvedQuote && (
                  <div className="text-xs text-[#175337] font-medium">
                    Completed with {approvedQuote.vendorName} at{' '}
                    {formatInrFromPaise(approvedQuote.amountPaise)}. Proof and sample invoice are
                    published to Owner Portal.
                  </div>
                )}
              </div>

              {/* Progress Note Form while In Progress */}
              {selected.status === 'in_progress' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = actions.addRepairProgressUpdate({
                      repairId: selected.id,
                      note: progressNote,
                      actorId: state.currentManagerId,
                    });
                    if (res.ok) setProgressNote('');
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <label htmlFor="mgr-progress-note" className="sr-only">
                    Add progress update
                  </label>
                  <input
                    id="mgr-progress-note"
                    value={progressNote}
                    onChange={(e) => setProgressNote(e.target.value)}
                    placeholder="Add progress update (e.g., New chrome trap fitted, running pressure test...)"
                    className="flex-1 rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg border border-[#10263B] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                  >
                    Post update
                  </button>
                </form>
              )}
            </section>

            {/* Quotes List */}
            <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-3">
              <h3 className="font-sans text-base font-semibold text-[#10263B]">
                Submitted Vendor Quotes ({selected.quotes.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {selected.quotes.map((q) => (
                  <div
                    key={q.id}
                    className={`rounded-lg border p-3.5 text-xs space-y-1.5 ${
                      selected.approvedQuoteId === q.id
                        ? 'border-[#1E6B47] bg-[#E7F4EC]/50'
                        : 'border-[#DDE2E6]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-[#10263B]">{q.vendorName}</span>
                      {selected.approvedQuoteId === q.id && (
                        <StatusBadge tone="green">Approved</StatusBadge>
                      )}
                    </div>
                    <p className="text-base font-bold text-[#10263B] tabular-nums">
                      {formatInrFromPaise(q.amountPaise)}
                    </p>
                    <p className="text-[#506070]">
                      {q.earliestVisitLabel} • {q.warrantyDays} days warranty
                    </p>
                    <p className="text-[#506070] leading-snug">{q.scope}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Timeline */}
            <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-3">
              <h3 className="font-sans text-base font-semibold text-[#10263B]">Repair Timeline</h3>
              <ol className="space-y-2.5 border-l-2 border-[#E4DED3] pl-4 text-xs">
                {selected.timeline.map((item) => (
                  <li key={item.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-[#10263B]">{item.title}</span>
                      <span className="text-[#506070]">{formatIstTimestamp(item.atIso)}</span>
                    </div>
                    <p className="text-[#506070] mt-0.5">{item.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}
      </div>

      {/* Record New Issue Modal */}
      <NewIssueModal
        open={newIssueOpen}
        properties={state.properties.filter((p) => assignedPropertyIds.has(p.id))}
        onClose={() => setNewIssueOpen(false)}
        onSubmit={(payload) => {
          const res = actions.createRepairRequest({
            ...payload,
            actorId: state.currentManagerId,
          });
          if (res.ok) setNewIssueOpen(false);
          return res.ok ? null : res.error;
        }}
      />

      {/* Add Quote Modal */}
      <AddQuoteModal
        open={addQuoteOpen}
        onClose={() => setAddQuoteOpen(false)}
        onSubmit={(payload) => {
          if (!selected) return 'No repair selected';
          const res = actions.addRepairQuote({
            repairId: selected.id,
            ...payload,
            actorId: state.currentManagerId,
          });
          if (res.ok) setAddQuoteOpen(false);
          return res.ok ? null : res.error;
        }}
      />

      {/* Publish Completion Proof & Invoice Modal */}
      <PublishCompletionModal
        open={completeOpen}
        repairId={selected?.id ?? ''}
        repairTitle={selected?.title ?? ''}
        approvedVendorName={approvedQuote?.vendorName ?? ''}
        approvedAmountPaise={approvedQuote?.amountPaise ?? 0}
        existingBeforePhoto={selected?.beforePhotos[0] ?? null}
        onClose={() => setCompleteOpen(false)}
        onSubmit={(payload) => {
          if (!selected) return 'No repair selected';
          const res = actions.publishRepairCompletion({
            repairId: selected.id,
            ...payload,
            actorId: state.currentManagerId,
          });
          if (res.ok) setCompleteOpen(false);
          return res.ok ? null : res.error;
        }}
      />
    </PortalShell>
  );
}

function NewIssueModal({
  open,
  properties,
  onClose,
  onSubmit,
}: {
  open: boolean;
  properties: Array<{ id: string; name: string }>;
  onClose: () => void;
  onSubmit: (payload: {
    propertyId: string;
    title: string;
    description: string;
    category: string;
    initialEstimatePaise: number;
    managerNotes: string;
  }) => string | null;
}) {
  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Plumbing');
  const [estimateRupees, setEstimateRupees] = useState('8000');
  const [description, setDescription] = useState('');
  const [managerNotes, setManagerNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <ModalDialog open={open} onClose={onClose} title="Record Maintenance Issue">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const est = parseRupeesInputToPaise(estimateRupees);
          if (!est) {
            setError('Enter a valid initial estimate.');
            return;
          }
          const err = onSubmit({
            propertyId: propertyId || properties[0]?.id || '',
            title,
            category,
            initialEstimatePaise: est,
            description,
            managerNotes,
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="iss-prop" className="block text-xs font-semibold text-[#10263B] mb-1">
              Property *
            </label>
            <select
              id="iss-prop"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm bg-white"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="iss-est" className="block text-xs font-semibold text-[#10263B] mb-1">
              Initial Estimate (₹) *
            </label>
            <input
              id="iss-est"
              required
              inputMode="numeric"
              value={estimateRupees}
              onChange={(e) => setEstimateRupees(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="iss-title" className="block text-xs font-semibold text-[#10263B] mb-1">
              Issue Title *
            </label>
            <input
              id="iss-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Geyser thermostat replacement"
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="iss-cat" className="block text-xs font-semibold text-[#10263B] mb-1">
              Category
            </label>
            <input
              id="iss-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor="iss-desc" className="block text-xs font-semibold text-[#10263B] mb-1">
            Description *
          </label>
          <textarea
            id="iss-desc"
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="iss-notes" className="block text-xs font-semibold text-[#10263B] mb-1">
            Manager Inspection Note
          </label>
          <input
            id="iss-notes"
            value={managerNotes}
            onChange={(e) => setManagerNotes(e.target.value)}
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
            Create repair
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function AddQuoteModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    vendorName: string;
    amountPaise: number;
    scope: string;
    earliestVisitLabel: string;
    earliestVisitIst: string;
    warrantyDays: number;
    recommended: boolean;
  }) => string | null;
}) {
  const [vendorName, setVendorName] = useState('');
  const [amountRupees, setAmountRupees] = useState('5500');
  const [earliestVisitLabel, setEarliestVisitLabel] = useState('Tomorrow');
  const [earliestVisitIst, setEarliestVisitIst] = useState('14 Dec 2026, 11:00 AM IST');
  const [warrantyDays, setWarrantyDays] = useState('60');
  const [scope, setScope] = useState('');
  const [recommended, setRecommended] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <ModalDialog open={open} onClose={onClose} title="Add Comparable Vendor Quote">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const amountPaise = parseRupeesInputToPaise(amountRupees);
          if (!amountPaise) {
            setError('Enter a valid quote amount.');
            return;
          }
          const err = onSubmit({
            vendorName,
            amountPaise,
            scope,
            earliestVisitLabel,
            earliestVisitIst,
            warrantyDays: Number(warrantyDays) || 0,
            recommended,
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="q-vendor" className="block text-xs font-semibold text-[#10263B] mb-1">
              Vendor Name *
            </label>
            <input
              id="q-vendor"
              required
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="q-price" className="block text-xs font-semibold text-[#10263B] mb-1">
              All-in Price (₹) *
            </label>
            <input
              id="q-price"
              required
              inputMode="numeric"
              value={amountRupees}
              onChange={(e) => setAmountRupees(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="q-visit" className="block text-xs font-semibold text-[#10263B] mb-1">
              Earliest Visit *
            </label>
            <input
              id="q-visit"
              required
              value={earliestVisitLabel}
              onChange={(e) => setEarliestVisitLabel(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="q-warranty" className="block text-xs font-semibold text-[#10263B] mb-1">
              Warranty (Days) *
            </label>
            <input
              id="q-warranty"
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
          <label htmlFor="q-ist" className="block text-xs font-semibold text-[#10263B] mb-1">
            IST Slot *
          </label>
          <input
            id="q-ist"
            required
            value={earliestVisitIst}
            onChange={(e) => setEarliestVisitIst(e.target.value)}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="q-scope" className="block text-xs font-semibold text-[#10263B] mb-1">
            Work Scope *
          </label>
          <textarea
            id="q-scope"
            required
            rows={2}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-[#10263B]">
          <input
            type="checkbox"
            checked={recommended}
            onChange={(e) => setRecommended(e.target.checked)}
          />
          Mark as manager-recommended option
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
            Save quote
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function PublishCompletionModal({
  open,
  repairId,
  repairTitle,
  approvedVendorName,
  approvedAmountPaise,
  existingBeforePhoto,
  onClose,
  onSubmit,
}: {
  open: boolean;
  repairId: string;
  repairTitle: string;
  approvedVendorName: string;
  approvedAmountPaise: number;
  existingBeforePhoto: MediaAttachment | null;
  onClose: () => void;
  onSubmit: (payload: {
    completionNote: string;
    beforePhoto?: MediaAttachment;
    afterPhoto: MediaAttachment;
    invoiceReference?: string;
  }) => string | null;
}) {
  const defaultAfterUrl =
    repairId === 'rep-gomti-basin' ? '/assets/basin-after.jpg' : '/assets/drain-after.jpg';

  const [completionNote, setCompletionNote] = useState(
    'Replaced the under-basin chrome bottle sink trap and pressure-tested hot/cold lines for 30 minutes. Zero dripping and wall tiles completely dry.',
  );
  const [invoiceReference, setInvoiceReference] = useState('INV-JN-2026-1212');
  const [afterPhoto, setAfterPhoto] = useState<MediaAttachment>({
    id: `media-after-${repairId}`,
    label: 'Generated sample photo — After repair',
    url: defaultAfterUrl,
    caption: 'Newly fitted chrome sink trap, dry wall tiles & clean floor after leak test (IST)',
    isGeneratedSample: true,
    storageKind: 'bundled',
    uploadedAtIso: new Date().toISOString(),
  });
  const [uploadNotice, setUploadNotice] = useState(
    'Using bundled matching after-repair sample photo (persisted across reloads).',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setAfterPhoto({
      id: `media-after-${repairId}-${Date.now()}`,
      label: 'Generated sample photo — After repair',
      url: repairId === 'rep-gomti-basin' ? '/assets/basin-after.jpg' : '/assets/drain-after.jpg',
      caption: 'Newly fitted chrome sink trap, dry wall tiles & clean floor after leak test (IST)',
      isGeneratedSample: true,
      storageKind: 'bundled',
      uploadedAtIso: new Date().toISOString(),
    });
    setUploadNotice('Using bundled matching after-repair sample photo (persisted across reloads).');
    setError(null);
  }, [open, repairId]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await processImageAttachment(
      file,
      'Uploaded after-repair photo',
      `Manager upload: ${file.name}`,
    );
    setAfterPhoto(result.attachment);
    setUploadNotice(result.lifetimeNotice);
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Publish Completion Proof & Sample Invoice"
      subtitle={`${repairTitle} • ${approvedVendorName} (${formatInrFromPaise(approvedAmountPaise)})`}
      maxWidthClass="max-w-xl"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const err = onSubmit({
            completionNote,
            beforePhoto: existingBeforePhoto ?? undefined,
            afterPhoto,
            invoiceReference,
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

        <div className="rounded-lg bg-[#E7F4EC] border border-[#BFE2CD] p-3 text-xs text-[#175337] flex items-center justify-between">
          <span>
            Sample invoice will lock to approved vendor <strong>{approvedVendorName}</strong>
          </span>
          <span className="font-bold tabular-nums">
            {formatInrFromPaise(approvedAmountPaise)}
          </span>
        </div>

        <div>
          <label htmlFor="comp-note" className="block text-xs font-semibold text-[#10263B] mb-1">
            Completion &amp; Test Verification Note *
          </label>
          <textarea
            id="comp-note"
            required
            rows={3}
            value={completionNote}
            onChange={(e) => setCompletionNote(e.target.value)}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
          <div>
            <label htmlFor="comp-inv" className="block text-xs font-semibold text-[#10263B] mb-1">
              Sample Invoice Reference
            </label>
            <input
              id="comp-inv"
              value={invoiceReference}
              onChange={(e) => setInvoiceReference(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="comp-photo-upload" className="block text-xs font-semibold text-[#10263B] mb-1">
              After-Repair Photo (Optional Custom Upload)
            </label>
            <label
              htmlFor="comp-photo-upload"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer w-full justify-center"
            >
              <Upload className="w-3.5 h-3.5" />
              Replace with custom photo
            </label>
            <input
              id="comp-photo-upload"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {existingBeforePhoto && (
            <div className="rounded-lg border border-[#DDE2E6] overflow-hidden">
              <img
                src={existingBeforePhoto.url}
                alt="Before repair reference"
                className="w-full h-28 object-cover"
              />
              <p className="p-2 text-[11px] font-medium text-[#506070]">Before photo</p>
            </div>
          )}
          <div className="rounded-lg border border-[#BFE2CD] overflow-hidden">
            <img src={afterPhoto.url} alt="After repair proof" className="w-full h-28 object-cover" />
            <p className="p-2 text-[11px] font-medium text-[#175337] flex items-center gap-1">
              <Camera className="w-3 h-3" />
              After proof ready
            </p>
          </div>
        </div>

        <p className="text-[11px] text-[#506070]">{uploadNotice}</p>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#1E6B47] text-white text-sm font-semibold hover:bg-[#175337] cursor-pointer"
          >
            Publish proof &amp; invoice
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
