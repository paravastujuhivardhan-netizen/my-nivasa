import { useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { triggerSampleDocumentDownload } from '../../domain/pdf';
import type { DocumentRecord, DocumentType } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { DocumentPreviewModal } from '../../components/ui/DocumentPreviewModal';
import { StatusBadge } from '../../components/ui/StatusBadge';

const TYPE_LABELS: Record<DocumentType, string> = {
  lease: 'Lease Agreements',
  inspection_report: 'Inspection Reports',
  payout_statement: 'Payout Statements',
  repair_invoice: 'Repair Invoices',
};

export function OwnerDocumentsPage() {
  const { state } = useDemoStore();
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const filtered = state.documents.filter((d) => {
    if (propertyFilter !== 'all' && d.propertyId !== propertyFilter) return false;
    if (typeFilter !== 'all' && d.type !== typeFilter) return false;
    return true;
  });

  // Group by property
  const propertyIdsWithDocs = Array.from(new Set(filtered.map((d) => d.propertyId)));

  return (
    <PortalShell
      portal="owner"
      pageTitle="Documents Vault"
      pageDescription="Leases, inspection reports, payout statements, and sample repair invoices grouped by property"
    >
      {/* Filters */}
      <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="doc-prop-filter" className="text-xs font-semibold text-[#506070]">
            Property
          </label>
          <select
            id="doc-prop-filter"
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="rounded-lg border border-[#DDE2E6] px-3 py-1.5 text-sm bg-white"
          >
            <option value="all">All properties</option>
            {state.properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="doc-type-filter" className="text-xs font-semibold text-[#506070]">
            Document Type
          </label>
          <select
            id="doc-type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-[#DDE2E6] px-3 py-1.5 text-sm bg-white"
          >
            <option value="all">All types</option>
            <option value="lease">Lease Agreements</option>
            <option value="inspection_report">Inspection Reports</option>
            <option value="payout_statement">Payout Statements</option>
            <option value="repair_invoice">Repair Invoices</option>
          </select>
        </div>
      </div>

      {propertyIdsWithDocs.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-8 text-center text-sm text-[#506070]">
          No documents match your selected property and document type filters.
        </div>
      ) : (
        <div className="space-y-6">
          {propertyIdsWithDocs.map((propId) => {
            const prop = state.properties.find((p) => p.id === propId);
            const docs = filtered.filter((d) => d.propertyId === propId);
            return (
              <section
                key={propId}
                className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[#F7F4ED] border-b border-[#DDE2E6] flex items-center justify-between">
                  <h2 className="font-sans text-base font-semibold text-[#10263B]">
                    {prop?.name ?? 'Property'} — {prop?.area}
                  </h2>
                  <span className="text-xs text-[#506070]">{docs.length} file(s)</span>
                </div>
                <div className="divide-y divide-[#EEF1F4]">
                  {docs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#E9EFF5] text-[#10263B] flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm text-[#10263B]">
                              {doc.title}
                            </span>
                            <StatusBadge tone="navy" showDot={false}>
                              {TYPE_LABELS[doc.type]}
                            </StatusBadge>
                            {doc.isSampleDocument && (
                              <StatusBadge tone="amber" showDot={false}>
                                {doc.type === 'repair_invoice' ? 'Sample Invoice' : 'Sample File'}
                              </StatusBadge>
                            )}
                          </div>
                          <p className="text-xs text-[#506070]">
                            {doc.subtitle} • {formatShortDate(doc.date)}
                            {doc.amountPaise !== undefined
                              ? ` • ${formatInrFromPaise(doc.amountPaise)}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerSampleDocumentDownload(doc, prop?.name ?? 'Lucknow Property')
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10263B] text-white text-xs font-semibold hover:bg-[#1A3754] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download PDF
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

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
