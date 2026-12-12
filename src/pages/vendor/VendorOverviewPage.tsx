import { Link } from 'react-router-dom';
import { ArrowRight, Building2, ClipboardCheck, FileText, Receipt, Wrench } from 'lucide-react';
import { formatInrFromPaise } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { payoutLabel, payoutTone, StatusBadge } from '../../components/ui/StatusBadge';

export function VendorOverviewPage() {
  const { state } = useDemoStore();
  const { requests, quotes, workOrders, invoices, profile } = state.vendorPreview;
  const openRequests = requests.filter((r) => r.status === 'open').length;

  return (
    <PortalShell
      portal="vendor"
      pageTitle="Vendor Portal Overview (Future Expansion)"
      pageDescription={`${profile.businessName} • Preview workspace for vetted Lucknow service partners`}
      primaryAction={
        <Link
          to="/vendor/requests"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#6D482E]"
        >
          Browse service requests
          <ArrowRight className="w-4 h-4" />
        </Link>
      }
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Open Requests</span>
            <ClipboardCheck className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{openRequests}</p>
          <p className="text-xs text-[#506070]">{requests.length} total preview requests</p>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Submitted Quotes</span>
            <FileText className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{quotes.length}</p>
          <Link to="/vendor/quotations" className="text-xs font-semibold text-[#875C3D]">
            View quotations →
          </Link>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Active Work Orders</span>
            <Wrench className="w-4 h-4 text-[#1E6B47]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">
            {workOrders.filter((w) => w.status !== 'completed').length}
          </p>
          <Link to="/vendor/work-orders" className="text-xs font-semibold text-[#875C3D]">
            Post job progress →
          </Link>
        </div>

        <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#506070]">
            <span>Invoices Logged</span>
            <Receipt className="w-4 h-4 text-[#875C3D]" />
          </div>
          <p className="text-2xl font-bold text-[#10263B]">{invoices.length}</p>
          <Link to="/vendor/invoices" className="text-xs font-semibold text-[#875C3D]">
            View invoice ledger →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold text-[#10263B]">
              Recent Preview Quotations
            </h2>
            <StatusBadge tone="amber" showDot={false}>
              Future Expansion
            </StatusBadge>
          </div>
          <div className="space-y-2.5">
            {quotes.slice(0, 3).map((q) => (
              <div key={q.id} className="rounded-lg border border-[#EEF1F4] p-3 flex justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#10263B]">{q.requestTitle}</p>
                  <p className="text-xs text-[#506070]">
                    {q.propertyName} • {q.warrantyDays}d warranty
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-sm font-bold text-[#10263B]">
                    {formatInrFromPaise(q.amountPaise)}
                  </p>
                  <StatusBadge tone={q.status === 'shortlisted' ? 'green' : 'navy'}>
                    {q.status.replace(/_/g, ' ')}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-white border border-[#DDE2E6] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold text-[#10263B] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#875C3D]" />
              Invoices &amp; Profile Summary
            </h2>
          </div>
          <div className="space-y-2.5">
            {invoices.slice(0, 3).map((inv) => (
              <div key={inv.id} className="rounded-lg border border-[#EEF1F4] p-3 flex justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#10263B]">{inv.title}</p>
                  <p className="text-xs text-[#506070]">{inv.reference}</p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-sm font-bold text-[#10263B]">
                    {formatInrFromPaise(inv.amountPaise)}
                  </p>
                  <StatusBadge tone={payoutTone(inv.status)}>
                    {payoutLabel(inv.status)}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
