import { useState } from 'react';
import { formatIstTimestamp } from '../../domain/format';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function AdminAuditPage() {
  const { state } = useDemoStore();
  const [categoryFilter, setCategoryFilter] = useState('all');

  const events = state.auditEvents.filter(
    (evt) => categoryFilter === 'all' || evt.category === categoryFilter,
  );

  return (
    <PortalShell
      portal="admin"
      pageTitle="Audit Trail"
      pageDescription="Immutable IST record of rent collections, quote approvals, repair changes, verifications, and assignments"
    >
      <div className="rounded-xl bg-white border border-[#DDE2E6] p-4 flex flex-wrap items-center gap-3">
        <label htmlFor="audit-cat" className="text-xs font-semibold text-[#506070]">
          Category
        </label>
        <select
          id="audit-cat"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-[#DDE2E6] px-3 py-1.5 text-sm bg-white"
        >
          <option value="all">All events ({state.auditEvents.length})</option>
          <option value="rent">Rent &amp; Payouts</option>
          <option value="repair">Repairs &amp; Quotes</option>
          <option value="assignment">Manager Assignments</option>
          <option value="verification">Verifications</option>
          <option value="inspection">Inspections</option>
          <option value="property">Property Changes</option>
          <option value="vendor_preview">Vendor Preview</option>
        </select>
      </div>

      <section className="rounded-xl bg-white border border-[#DDE2E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F7F4ED] text-xs font-semibold text-[#506070] border-b border-[#DDE2E6]">
                <th className="py-3 px-4">Time (IST)</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Related Record</th>
                <th className="py-3 px-4">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {events.map((evt) => (
                <tr key={evt.id}>
                  <td className="py-3 px-4 text-xs text-[#506070] whitespace-nowrap">
                    {formatIstTimestamp(evt.atIso)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#10263B]">{evt.actorName}</div>
                    <div className="text-[11px] uppercase text-[#875C3D]">{evt.actorRole}</div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge tone="navy" showDot={false}>
                      {evt.action}
                    </StatusBadge>
                  </td>
                  <td className="py-3 px-4 font-medium text-[#10263B]">
                    {evt.relatedRecordLabel}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#506070] max-w-md">{evt.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PortalShell>
  );
}
