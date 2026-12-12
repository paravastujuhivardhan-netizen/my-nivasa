import { useState } from 'react';
import { ClipboardCheck, Download, Eye } from 'lucide-react';
import { triggerSampleDocumentDownload } from '../../domain/pdf';
import type { DocumentRecord } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { DocumentPreviewModal } from '../../components/ui/DocumentPreviewModal';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function OwnerInspectionsPage() {
  const { state } = useDemoStore();
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  return (
    <PortalShell
      portal="owner"
      pageTitle="Inspections"
      pageDescription="Room-by-room property condition reports with IST timestamps and photographic evidence"
    >
      <div className="space-y-6">
        {state.inspections.map((insp) => {
          const prop = state.properties.find((p) => p.id === insp.propertyId);
          const linkedDoc = insp.documentId
            ? state.documents.find((d) => d.id === insp.documentId) ?? null
            : null;

          return (
            <section
              key={insp.id}
              className="rounded-xl bg-white border border-[#DDE2E6] p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF1F4] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-[#875C3D]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                      {prop?.name} • {prop?.area}
                    </span>
                  </div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#10263B] mt-1">
                    {insp.title}
                  </h2>
                  <p className="text-xs text-[#506070] mt-1">
                    Inspector: {insp.inspectorName} • Visit Window: {insp.scheduledTimeIst}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone={insp.status === 'published' ? 'green' : 'navy'}>
                    {insp.status === 'published' ? 'Published to Owner' : 'Scheduled'}
                  </StatusBadge>
                  {linkedDoc && (
                    <>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(linkedDoc)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview Report
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerSampleDocumentDownload(linkedDoc, prop?.name ?? 'Property')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </button>
                    </>
                  )}
                </div>
              </div>

              <p className="text-sm text-[#2E3E4E]">{insp.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {insp.rooms.map((rm) => (
                  <div
                    key={rm.id}
                    className="rounded-xl border border-[#E4E8EC] bg-[#F8FAFB] overflow-hidden flex flex-col justify-between"
                  >
                    {rm.photoUrl && (
                      <div className="relative">
                        <img
                          src={rm.photoUrl}
                          alt={rm.photoCaption ?? rm.room}
                          className="w-full h-40 object-cover"
                        />
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#10263B]/85 text-white text-[10px] font-medium">
                          {rm.isGeneratedSample ? 'Generated sample photo' : 'Inspection photo'}
                        </span>
                      </div>
                    )}
                    <div className="p-4 space-y-2 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#10263B]">{rm.room}</h3>
                        <StatusBadge
                          tone={
                            rm.status === 'good'
                              ? 'green'
                              : rm.status === 'attention'
                                ? 'amber'
                                : 'red'
                          }
                        >
                          {rm.status === 'good'
                            ? 'Good'
                            : rm.status === 'attention'
                              ? 'Attention'
                              : 'Issue'}
                        </StatusBadge>
                      </div>
                      <p className="text-xs text-[#506070] leading-relaxed">{rm.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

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
