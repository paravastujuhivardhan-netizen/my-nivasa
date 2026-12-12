import { Download, FileCheck2 } from 'lucide-react';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { triggerSampleDocumentDownload } from '../../domain/pdf';
import type { DocumentRecord } from '../../domain/types';
import { ModalDialog } from './ModalDialog';
import { StatusBadge } from './StatusBadge';

export function DocumentPreviewModal({
  doc,
  propertyName,
  onClose,
}: {
  doc: DocumentRecord | null;
  propertyName: string;
  onClose: () => void;
}) {
  if (!doc) return null;

  return (
    <ModalDialog
      open={Boolean(doc)}
      onClose={onClose}
      title={doc.title}
      subtitle={`${propertyName} • ${formatShortDate(doc.date)}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DDE2E6]">
          <div className="flex items-center gap-2">
            <StatusBadge tone="amber">
              {doc.type === 'repair_invoice' ? 'Sample Invoice' : 'Sample Document'}
            </StatusBadge>
            <span className="text-xs text-[#506070]">{doc.fileName}</span>
          </div>
          <button
            type="button"
            onClick={() => triggerSampleDocumentDownload(doc, propertyName)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#10263B] text-white text-xs font-medium hover:bg-[#1A3754] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>

        <div className="rounded-lg border border-[#E4DED3] bg-[#F7F4ED]/65 p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4DED3] pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#875C3D]">
                My Nivasa — Sample Property Record
              </p>
              <p className="text-base font-semibold text-[#10263B] mt-0.5">{doc.title}</p>
              <p className="text-xs text-[#506070] mt-0.5">{doc.subtitle}</p>
            </div>
            {doc.amountPaise !== undefined && (
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wider text-[#506070]">Document Total</p>
                <p className="text-xl font-bold text-[#10263B] tabular-nums">
                  {formatInrFromPaise(doc.amountPaise)}
                </p>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-[#506070]">Property</dt>
              <dd className="font-medium text-[#10263B]">{propertyName}</dd>
            </div>
            <div>
              <dt className="text-[#506070]">Issue Date</dt>
              <dd className="font-medium text-[#10263B]">{formatShortDate(doc.date)}</dd>
            </div>
            {doc.vendorName && (
              <div>
                <dt className="text-[#506070]">Approved Vendor</dt>
                <dd className="font-medium text-[#10263B]">{doc.vendorName}</dd>
              </div>
            )}
            {doc.approvedReference && (
              <div>
                <dt className="text-[#506070]">Reference ID</dt>
                <dd className="font-medium text-[#10263B]">{doc.approvedReference}</dd>
              </div>
            )}
          </dl>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-[#10263B] flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-[#1E6B47]" />
              Statement &amp; Scope Details
            </p>
            <ul className="space-y-1.5 text-xs text-[#2E3E4E] bg-white rounded-md border border-[#E4DED3] p-3.5">
              {doc.lines.map((line, idx) => (
                <li key={idx} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
