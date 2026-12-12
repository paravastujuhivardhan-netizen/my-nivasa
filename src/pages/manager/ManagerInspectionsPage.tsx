import React, { useState } from 'react';
import { CalendarPlus, CheckCircle2, ClipboardList, Upload } from 'lucide-react';
import { processImageAttachment } from '../../domain/attachments';
import type { InspectionRoomFinding } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function ManagerInspectionsPage() {
  const { state, actions } = useDemoStore();
  const assignedIds = new Set(
    state.properties.filter((p) => p.managerId === state.currentManagerId).map((p) => p.id),
  );
  const inspections = state.inspections.filter((i) => assignedIds.has(i.propertyId));

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [findingModalInspId, setFindingModalInspId] = useState<string | null>(null);

  return (
    <PortalShell
      portal="manager"
      pageTitle="Inspections & Reports"
      pageDescription="Schedule IST walkthroughs, capture room-level findings, and publish PDF reports to the Owner vault"
      primaryAction={
        <button
          type="button"
          onClick={() => setScheduleOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754] cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" />
          Schedule inspection
        </button>
      }
    >
      <div className="space-y-5">
        {inspections.map((insp) => {
          const prop = state.properties.find((p) => p.id === insp.propertyId);
          return (
            <section
              key={insp.id}
              className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF1F4] pb-3.5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                    {prop?.name} • {insp.scheduledTimeIst}
                  </span>
                  <h2 className="font-editorial text-2xl font-semibold text-[#10263B] mt-0.5">
                    {insp.title}
                  </h2>
                  <p className="text-xs text-[#506070] mt-1">{insp.summary}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone={insp.status === 'published' ? 'green' : 'navy'}>
                    {insp.status === 'published' ? 'Published' : insp.status === 'draft' ? 'Draft' : 'Scheduled'}
                  </StatusBadge>
                  <button
                    type="button"
                    onClick={() => setFindingModalInspId(insp.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    Add / edit finding
                  </button>
                  {insp.status !== 'published' && (
                    <button
                      type="button"
                      onClick={() =>
                        actions.publishInspectionReport({
                          inspectionId: insp.id,
                          actorId: state.currentManagerId,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1E6B47] text-white text-xs font-semibold hover:bg-[#175337] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Publish report to Owner
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {insp.rooms.map((rm) => (
                  <div
                    key={rm.id}
                    className="rounded-lg border border-[#E4E8EC] bg-[#F8FAFB] p-3.5 space-y-2"
                  >
                    {rm.photoUrl && (
                      <img
                        src={rm.photoUrl}
                        alt={rm.photoCaption ?? rm.room}
                        className="w-full h-32 object-cover rounded-md"
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#10263B]">{rm.room}</span>
                      <StatusBadge
                        tone={
                          rm.status === 'good'
                            ? 'green'
                            : rm.status === 'attention'
                              ? 'amber'
                              : 'red'
                        }
                      >
                        {rm.status}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-[#506070]">{rm.notes}</p>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <ScheduleInspectionModal
        open={scheduleOpen}
        properties={state.properties.filter((p) => assignedIds.has(p.id))}
        onClose={() => setScheduleOpen(false)}
        onSubmit={(payload) => {
          const res = actions.scheduleInspection({
            ...payload,
            actorId: state.currentManagerId,
          });
          if (res.ok) setScheduleOpen(false);
          return res.ok ? null : res.error;
        }}
      />

      <RoomFindingModal
        inspectionId={findingModalInspId}
        onClose={() => setFindingModalInspId(null)}
        onSubmit={(payload) => {
          const res = actions.addOrUpdateInspectionFinding({
            ...payload,
            actorId: state.currentManagerId,
          });
          if (res.ok) setFindingModalInspId(null);
          return res.ok ? null : res.error;
        }}
      />
    </PortalShell>
  );
}

function ScheduleInspectionModal({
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
    scheduledDate: string;
    scheduledTimeIst: string;
    summary: string;
  }) => string | null;
}) {
  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-18');
  const [scheduledTimeIst, setScheduledTimeIst] = useState('11:00 AM IST');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <ModalDialog open={open} onClose={onClose} title="Schedule Property Inspection">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const err = onSubmit({
            propertyId: propertyId || properties[0]?.id || '',
            title,
            scheduledDate,
            scheduledTimeIst,
            summary,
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
          <label htmlFor="insp-prop" className="block text-xs font-semibold text-[#10263B] mb-1">
            Property *
          </label>
          <select
            id="insp-prop"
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
          <label htmlFor="insp-title" className="block text-xs font-semibold text-[#10263B] mb-1">
            Inspection Title *
          </label>
          <input
            id="insp-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Move-in Condition Check"
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="insp-date" className="block text-xs font-semibold text-[#10263B] mb-1">
              Date *
            </label>
            <input
              id="insp-date"
              type="date"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="insp-time" className="block text-xs font-semibold text-[#10263B] mb-1">
              Time (IST) *
            </label>
            <input
              id="insp-time"
              required
              value={scheduledTimeIst}
              onChange={(e) => setScheduledTimeIst(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor="insp-sum" className="block text-xs font-semibold text-[#10263B] mb-1">
            Focus Summary
          </label>
          <textarea
            id="insp-sum"
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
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
            Schedule visit
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function RoomFindingModal({
  inspectionId,
  onClose,
  onSubmit,
}: {
  inspectionId: string | null;
  onClose: () => void;
  onSubmit: (payload: {
    inspectionId: string;
    room: string;
    status: InspectionRoomFinding['status'];
    notes: string;
    photoUrl?: string;
    photoCaption?: string;
    isGeneratedSample?: boolean;
  }) => string | null;
}) {
  const [room, setRoom] = useState('Living & Dining Area');
  const [status, setStatus] = useState<InspectionRoomFinding['status']>('good');
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoCaption, setPhotoCaption] = useState<string | undefined>(undefined);
  const [lifetimeNote, setLifetimeNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!inspectionId) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const processed = await processImageAttachment(file, room, `Inspection upload: ${file.name}`);
    setPhotoUrl(processed.attachment.url);
    setPhotoCaption(processed.attachment.caption);
    setLifetimeNote(processed.lifetimeNotice);
  };

  return (
    <ModalDialog open={Boolean(inspectionId)} onClose={onClose} title="Record Room Inspection Finding">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const err = onSubmit({
            inspectionId,
            room,
            status,
            notes,
            photoUrl,
            photoCaption,
            isGeneratedSample: false,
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
            <label htmlFor="rm-name" className="block text-xs font-semibold text-[#10263B] mb-1">
              Room / Area *
            </label>
            <input
              id="rm-name"
              required
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rm-stat" className="block text-xs font-semibold text-[#10263B] mb-1">
              Condition
            </label>
            <select
              id="rm-stat"
              value={status}
              onChange={(e) => setStatus(e.target.value as InspectionRoomFinding['status'])}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm bg-white"
            >
              <option value="good">Good</option>
              <option value="attention">Needs attention</option>
              <option value="issue">Issue flagged</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="rm-notes" className="block text-xs font-semibold text-[#10263B] mb-1">
            Finding Notes *
          </label>
          <textarea
            id="rm-notes"
            required
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="rm-upload"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Attach room photo (optional)
          </label>
          <input
            id="rm-upload"
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="sr-only"
          />
          {lifetimeNote && <p className="text-[11px] text-[#506070] mt-1.5">{lifetimeNote}</p>}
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
            Save finding
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
