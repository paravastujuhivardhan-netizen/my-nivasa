import { useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { formatInrFromPaise, formatShortDate } from '../../domain/format';
import { triggerSampleDocumentDownload } from '../../domain/pdf';
import type { DocumentRecord } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { DocumentPreviewModal } from '../../components/ui/DocumentPreviewModal';
import { payoutLabel, payoutTone, StatusBadge } from '../../components/ui/StatusBadge';

export function VendorInvoicesPage() {
  const { state } = useDemoStore();
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const toDoc = (inv: (typeof state.vendorPreview.invoices)[number]): DocumentRecord => ({
    id: inv.id,
    propertyId: 'vendor-preview',
    type: 'repair_invoice',
    title: `Sample Vendor Invoice — ${inv.title}`,
    subtitle: `${state.vendorPreview.profile.businessName} • ${inv.reference}`,
    date: inv.submittedDate,
    amountPaise: inv.amountPaise,
    vendorName: state.vendorPreview.profile.businessName,
    approvedReference: inv.reference,
    isSampleDocument: true,
    fileName: `Sample-Vendor-Invoice-${inv.reference}.pdf`,
    lines: [
      `SAMPLE VENDOR INVOICE — FUTURE EXPANSION PREVIEW`,
      `Property: ${inv.propertyName}`,
      `Work Description: ${inv.title}`,
      `Amount: ${formatInrFromPaise(inv.amountPaise)}`,
      `Payment Status: ${payoutLabel(inv.status)}`,
    ],
  });

  return (
    <PortalShell
      portal="vendor"
      pageTitle="Vendor Invoices (Future Expansion)"
      pageDescription="Preview, download, and track review or payment status for vendor work-order bills"
    >
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Invoice Reference</th>
                <th className="py-3 px-4">Work Order</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Review / Payment Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {state.vendorPreview.invoices.map((inv) => {
                const doc = toDoc(inv);
                return (
                  <tr key={inv.id}>
                    <td className="py-3 px-4 font-semibold text-[#10263B]">{inv.reference}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#10263B]">{inv.title}</div>
                      <div className="text-xs text-[#506070]">{inv.propertyName}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#506070]">
                      {formatShortDate(inv.submittedDate)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#10263B]">
                      {formatInrFromPaise(inv.amountPaise)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge tone={payoutTone(inv.status)}>
                        {payoutLabel(inv.status)}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#DDE2E6] text-xs font-semibold text-[#10263B] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerSampleDocumentDownload(doc, inv.propertyName)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#10263B] text-white text-xs font-semibold cursor-pointer"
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
        propertyName={previewDoc?.subtitle ?? 'Lucknow Property'}
        onClose={() => setPreviewDoc(null)}
      />
    </PortalShell>
  );
}
