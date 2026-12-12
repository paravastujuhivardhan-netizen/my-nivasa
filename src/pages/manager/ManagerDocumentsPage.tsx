import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Eye, FileText } from 'lucide-react';
import { formatIstTimestamp, formatShortDate } from '../../domain/format';
import { triggerSampleDocumentDownload } from '../../domain/pdf';
import type { DocumentRecord } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { DocumentPreviewModal } from '../../components/ui/DocumentPreviewModal';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function ManagerDocumentsPage() {
  const { state } = useDemoStore();
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const assignedIds = new Set(
    state.properties.filter((p) => p.managerId === state.currentManagerId).map((p) => p.id),
  );

  const docs = state.documents.filter((d) => assignedIds.has(d.propertyId));
  const recentActivity = state.auditEvents.filter(
    (e) =>
      e.category !== 'vendor_preview' &&
      (assignedIds.has(e.relatedRecordId) ||
        e.category === 'repair' ||
        e.category === 'inspection' ||
        e.category === 'assignment'),
  );

  return (
    <PortalShell
      portal="manager"
      pageTitle="Documents & Updates"
      pageDescription="Linked approvals, revision notes, published inspection reports, sample invoices, and recent activity"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Documents List */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DDE2E6]">
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              Property Documents ({docs.length})
            </h2>
          </div>
          <div className="divide-y divide-[#EEF1F4]">
            {docs.map((doc) => {
              const prop = state.properties.find((p) => p.id === doc.propertyId);
              return (
                <div key={doc.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <FileText className="w-4 h-4 text-[#875C3D] shrink-0 mt-1" />
                    <div>
                      <p className="text-sm font-semibold text-[#10263B]">{doc.title}</p>
                      <p className="text-xs text-[#506070]">
                        {prop?.name} • {formatShortDate(doc.date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerSampleDocumentDownload(doc, prop?.name ?? 'Property')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      PDF
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Linked Activity & Approvals Feed */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-4">
          <h2 className="font-sans text-base font-semibold text-[#10263B]">
            Approvals, Revisions &amp; Activity
          </h2>
          <div className="space-y-3">
            {recentActivity.slice(0, 12).map((evt) => {
              const targetLink =
                evt.category === 'repair'
                  ? `/manager/repairs?repair=${evt.relatedRecordId}`
                  : evt.category === 'inspection'
                    ? '/manager/inspections'
                    : evt.category === 'rent'
                      ? '/manager/rent'
                      : '/manager';

              return (
                <div key={evt.id} className="rounded-lg border border-[#EEF1F4] p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone="navy" showDot={false}>
                      {evt.action}
                    </StatusBadge>
                    <span className="text-[11px] text-[#506070]">
                      {formatIstTimestamp(evt.atIso)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#10263B]">{evt.relatedRecordLabel}</p>
                  <p className="text-xs text-[#506070]">{evt.detail}</p>
                  <Link
                    to={targetLink}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#875C3D] pt-0.5"
                  >
                    Open linked record
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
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
