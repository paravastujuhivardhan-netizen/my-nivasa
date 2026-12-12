import { Link } from 'react-router-dom';
import { formatInrFromPaise, formatIstTimestamp } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function VendorQuotationsPage() {
  const { state } = useDemoStore();
  const quotes = state.vendorPreview.quotes;

  return (
    <PortalShell
      portal="vendor"
      pageTitle="Quotations (Future Expansion)"
      pageDescription="Quotes submitted in the Vendor preview workspace"
      primaryAction={
        <Link
          to="/vendor/requests"
          className="px-4 py-2 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754]"
        >
          Browse open requests
        </Link>
      }
    >
      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Request</th>
                <th className="py-3 px-4">Availability (IST)</th>
                <th className="py-3 px-4">Warranty</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {quotes.map((q) => (
                <tr key={q.id}>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#10263B]">{q.requestTitle}</div>
                    <div className="text-xs text-[#506070]">{q.propertyName}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#506070]">{q.availabilityIst}</td>
                  <td className="py-3 px-4 text-xs font-medium text-[#1E6B47]">
                    {q.warrantyDays} days
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-[#10263B]">
                    {formatInrFromPaise(q.amountPaise)}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#506070]">
                    {formatIstTimestamp(q.submittedAtIso)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge tone={q.status === 'shortlisted' ? 'green' : 'navy'}>
                      {q.status.replace(/_/g, ' ')}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PortalShell>
  );
}
