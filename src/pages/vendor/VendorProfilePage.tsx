import { BadgeCheck, MapPin, Wrench } from 'lucide-react';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function VendorProfilePage() {
  const { state } = useDemoStore();
  const profile = state.vendorPreview.profile;

  return (
    <PortalShell
      portal="vendor"
      pageTitle="Business Profile (Future Expansion)"
      pageDescription="Service categories, Lucknow coverage areas, and verification credentials"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl bg-white border border-[#DDE2E6] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF1F4] pb-4">
            <div>
              <h2 className="font-sans text-xl font-bold text-[#10263B]">{profile.businessName}</h2>
              <p className="text-xs text-[#506070] mt-1">
                Primary Contact: {profile.contactName} • {profile.city}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge tone="green">
                <BadgeCheck className="w-3.5 h-3.5" />
                Verified Partner
              </StatusBadge>
              <StatusBadge tone="amber" showDot={false}>
                Future Expansion
              </StatusBadge>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#506070]">GST Registration (Sample)</dt>
              <dd className="font-semibold text-[#10263B] mt-0.5">{profile.gstNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#506070]">Response SLA</dt>
              <dd className="font-medium text-[#10263B] mt-0.5">{profile.responseSla}</dd>
            </div>
          </dl>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#875C3D] flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" />
              Service Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.serviceCategories.map((cat) => (
                <span
                  key={cat}
                  className="px-3 py-1 rounded-full bg-[#F7F4ED] border border-[#E4DED3] text-xs font-medium text-[#10263B]"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl bg-white border border-[#DDE2E6] p-6 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#875C3D] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            Lucknow Coverage Areas
          </h3>
          <ul className="space-y-2 text-sm text-[#10263B]">
            {profile.coverageAreas.map((area) => (
              <li
                key={area}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F8FAFB] border border-[#EEF1F4]"
              >
                <span className="font-medium">{area}</span>
                <span className="text-xs text-[#1E6B47] font-semibold">Active</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PortalShell>
  );
}
