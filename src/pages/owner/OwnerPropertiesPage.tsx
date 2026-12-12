import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Plus, UserCheck } from 'lucide-react';
import { getPropertyPeriodStatus } from '../../domain/actions';
import { formatInrFromPaise, formatShortDate, parseRupeesInputToPaise } from '../../domain/format';
import type { PropertyRecord } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function OwnerPropertiesPage() {
  const { state, actions } = useDemoStore();
  const [addOpen, setAddOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyRecord | null>(null);
  const [linkedProperty, setLinkedProperty] = useState<PropertyRecord | null>(null);

  return (
    <PortalShell
      portal="owner"
      pageTitle="Properties"
      pageDescription="Tenants, monthly rent, assigned verified managers, and linked records across Lucknow"
      primaryAction={
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add property
        </button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {state.properties.map((prop) => {
          const tenancy = state.tenancies.find(
            (t) => t.propertyId === prop.id && t.status === 'active',
          );
          const manager = state.users.find((u) => u.id === prop.managerId);
          const decStatus = getPropertyPeriodStatus(state, prop.id, state.activePeriodId);
          const repairCount = state.repairs.filter((r) => r.propertyId === prop.id).length;
          const docCount = state.documents.filter((d) => d.propertyId === prop.id).length;

          return (
            <article
              key={prop.id}
              className="rounded-xl bg-white border border-[#DDE2E6] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#875C3D]" />
                      <h2 className="font-sans text-lg font-semibold text-[#10263B]">
                        {prop.name}
                      </h2>
                    </div>
                    <p className="text-xs text-[#506070] mt-0.5">
                      {prop.propertyType} • {prop.area}, {prop.city}
                    </p>
                  </div>
                  <StatusBadge tone={prop.occupancy === 'occupied' ? 'green' : 'neutral'}>
                    {prop.occupancy === 'occupied' ? 'Occupied' : 'Vacant'}
                  </StatusBadge>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-t border-[#EEF1F4] pt-3">
                  <div>
                    <dt className="text-[#506070]">Tenant</dt>
                    <dd className="font-semibold text-[#10263B] mt-0.5">
                      {tenancy ? tenancy.tenantName : 'Vacant — ready for leasing'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#506070]">Monthly Rent</dt>
                    <dd className="font-semibold text-[#10263B] tabular-nums mt-0.5">
                      {prop.occupancy === 'occupied'
                        ? formatInrFromPaise(prop.monthlyRentPaise)
                        : `Vacant (Target ${formatInrFromPaise(prop.targetRentPaise)})`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#506070]">Local Manager</dt>
                    <dd className="mt-0.5">
                      {manager ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#10263B]">
                          <UserCheck className="w-3.5 h-3.5 text-[#1E6B47]" />
                          {manager.name}
                        </span>
                      ) : (
                        <StatusBadge tone="amber">Assignment pending</StatusBadge>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#506070]">Lease End</dt>
                    <dd className="font-medium text-[#10263B] mt-0.5">
                      {tenancy ? formatShortDate(tenancy.leaseEnd) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#506070]">Dec Collection Status</dt>
                    <dd className="mt-0.5">
                      <StatusBadge
                        tone={
                          decStatus.collectionStatus === 'collected'
                            ? 'green'
                            : decStatus.collectionStatus === 'partial'
                              ? 'amber'
                              : decStatus.collectionStatus === 'unpaid'
                                ? 'red'
                                : 'neutral'
                        }
                      >
                        {decStatus.collectionStatus === 'collected'
                          ? 'Collected'
                          : decStatus.collectionStatus === 'partial'
                            ? 'Partial'
                            : decStatus.collectionStatus === 'unpaid'
                              ? 'Awaiting rent'
                              : 'Vacant'}
                      </StatusBadge>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#506070]">Linked Records</dt>
                    <dd className="text-[#10263B] font-medium mt-0.5">
                      {repairCount} repair(s) • {docCount} doc(s)
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EEF1F4]">
                <button
                  type="button"
                  onClick={() => setEditingProperty(prop)}
                  className="px-3.5 py-2 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  Update tenant details
                </button>
                <button
                  type="button"
                  onClick={() => setLinkedProperty(prop)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F7F4ED] border border-[#E4DED3] text-xs font-semibold text-[#875C3D] hover:bg-[#EFE7DA] cursor-pointer"
                >
                  View linked records
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Property Modal */}
      <AddPropertyModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={(payload) => {
          const res = actions.addOwnerProperty({
            ...payload,
            actorId: state.currentOwnerId,
          });
          if (res.ok) setAddOpen(false);
          return res.ok ? null : res.error;
        }}
      />

      {/* Update Tenant Modal */}
      <EditTenancyModal
        property={editingProperty}
        existingTenancy={
          editingProperty
            ? state.tenancies.find(
                (t) => t.propertyId === editingProperty.id && t.status === 'active',
              ) ?? null
            : null
        }
        onClose={() => setEditingProperty(null)}
        onSubmit={(payload) => {
          if (!editingProperty) return 'No property selected';
          const res = actions.updatePropertyTenancy({
            propertyId: editingProperty.id,
            ...payload,
            actorId: state.currentOwnerId,
          });
          if (res.ok) setEditingProperty(null);
          return res.ok ? null : res.error;
        }}
      />

      {/* Linked Records Modal */}
      <ModalDialog
        open={Boolean(linkedProperty)}
        onClose={() => setLinkedProperty(null)}
        title={linkedProperty ? `${linkedProperty.name} — Linked Records` : ''}
        subtitle={linkedProperty?.address}
        maxWidthClass="max-w-2xl"
      >
        {linkedProperty && (
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#875C3D] mb-2">
                Manager &amp; Assignment
              </h3>
              {(() => {
                const mgr = state.users.find((u) => u.id === linkedProperty.managerId);
                return mgr ? (
                  <p className="text-sm text-[#10263B]">
                    Assigned to verified manager <strong>{mgr.name}</strong> ({mgr.phone})
                  </p>
                ) : (
                  <p className="text-sm text-[#945610]">
                    Assignment pending — Admin can assign a verified manager from Admin →
                    Assignments.
                  </p>
                );
              })()}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#875C3D] mb-2">
                Repairs
              </h3>
              {state.repairs.filter((r) => r.propertyId === linkedProperty.id).length === 0 ? (
                <p className="text-xs text-[#506070]">No repairs recorded for this property.</p>
              ) : (
                <ul className="space-y-2">
                  {state.repairs
                    .filter((r) => r.propertyId === linkedProperty.id)
                    .map((r) => (
                      <li
                        key={r.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#DDE2E6] p-3"
                      >
                        <div>
                          <p className="font-semibold text-[#10263B]">{r.title}</p>
                          <p className="text-xs text-[#506070]">
                            Status: {r.status.replace(/_/g, ' ')}
                          </p>
                        </div>
                        <Link
                          to={`/owner/repairs?repair=${r.id}`}
                          className="text-xs font-semibold text-[#875C3D]"
                        >
                          Open repair
                        </Link>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#875C3D] mb-2">
                Documents ({state.documents.filter((d) => d.propertyId === linkedProperty.id).length})
              </h3>
              {state.documents.filter((d) => d.propertyId === linkedProperty.id).length === 0 ? (
                <p className="text-xs text-[#506070]">No documents uploaded yet.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {state.documents
                    .filter((d) => d.propertyId === linkedProperty.id)
                    .map((d) => (
                      <li key={d.id} className="flex justify-between gap-2 py-1 border-b border-[#EEF1F4]">
                        <span className="font-medium text-[#10263B]">{d.title}</span>
                        <span className="text-[#506070]">{formatShortDate(d.date)}</span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </PortalShell>
  );
}

function AddPropertyModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    area: string;
    address: string;
    propertyType: string;
    occupancy: 'occupied' | 'vacant';
    monthlyRentPaise: number;
    targetRentPaise: number;
    tenantName?: string;
    tenantPhone?: string;
    leaseEnd?: string;
  }) => string | null;
}) {
  const [name, setName] = useState('');
  const [area, setArea] = useState('Mahanagar');
  const [address, setAddress] = useState('');
  const [propertyType, setPropertyType] = useState('3 BHK Apartment');
  const [occupancy, setOccupancy] = useState<'occupied' | 'vacant'>('occupied');
  const [rentRupees, setRentRupees] = useState('30000');
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('+91 98390 ');
  const [leaseEnd, setLeaseEnd] = useState('2027-11-30');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPaise = parseRupeesInputToPaise(rentRupees) ?? 0;
    if (occupancy === 'occupied' && parsedPaise <= 0) {
      setError('Enter a monthly rent greater than ₹0.');
      return;
    }
    const err = onSubmit({
      name,
      area,
      address,
      propertyType,
      occupancy,
      monthlyRentPaise: occupancy === 'occupied' ? parsedPaise : 0,
      targetRentPaise: parsedPaise || 3000000,
      tenantName,
      tenantPhone,
      leaseEnd,
    });
    if (err) {
      setError(err);
    } else {
      setError(null);
      setName('');
      setAddress('');
      setTenantName('');
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Add Lucknow Property"
      subtitle="New properties enter Assignment pending until Operations assigns a verified manager."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="text-xs font-medium text-[#9F2F36] bg-[#FCEBEC] p-2.5 rounded-lg">
            {error}
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="prop-name" className="block text-xs font-semibold text-[#10263B] mb-1">
              Property Name *
            </label>
            <input
              id="prop-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aliganj Veranda"
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prop-area" className="block text-xs font-semibold text-[#10263B] mb-1">
              Lucknow Locality *
            </label>
            <input
              id="prop-area"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor="prop-address" className="block text-xs font-semibold text-[#10263B] mb-1">
            Full Address *
          </label>
          <input
            id="prop-address"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House/Apt No, Sector, Lucknow"
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="prop-type" className="block text-xs font-semibold text-[#10263B] mb-1">
              Property Type
            </label>
            <input
              id="prop-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prop-occupancy" className="block text-xs font-semibold text-[#10263B] mb-1">
              Occupancy
            </label>
            <select
              id="prop-occupancy"
              value={occupancy}
              onChange={(e) => setOccupancy(e.target.value as 'occupied' | 'vacant')}
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm bg-white"
            >
              <option value="occupied">Occupied</option>
              <option value="vacant">Vacant</option>
            </select>
          </div>
          <div>
            <label htmlFor="prop-rent" className="block text-xs font-semibold text-[#10263B] mb-1">
              {occupancy === 'occupied' ? 'Monthly Rent (₹) *' : 'Target Rent (₹)'}
            </label>
            <input
              id="prop-rent"
              value={rentRupees}
              onChange={(e) => setRentRupees(e.target.value)}
              inputMode="numeric"
              className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        {occupancy === 'occupied' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label htmlFor="prop-tenant" className="block text-xs font-semibold text-[#10263B] mb-1">
                Tenant Name *
              </label>
              <input
                id="prop-tenant"
                required
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-phone" className="block text-xs font-semibold text-[#10263B] mb-1">
                Tenant Phone
              </label>
              <input
                id="prop-phone"
                value={tenantPhone}
                onChange={(e) => setTenantPhone(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-lease-end" className="block text-xs font-semibold text-[#10263B] mb-1">
                Lease End *
              </label>
              <input
                id="prop-lease-end"
                type="date"
                required
                value={leaseEnd}
                onChange={(e) => setLeaseEnd(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm font-medium text-[#10263B] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754] cursor-pointer"
          >
            Save property
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function EditTenancyModal({
  property,
  existingTenancy,
  onClose,
  onSubmit,
}: {
  property: PropertyRecord | null;
  existingTenancy: {
    tenantName: string;
    tenantPhone: string;
    leaseEnd: string;
    monthlyRentPaise: number;
  } | null;
  onClose: () => void;
  onSubmit: (payload: {
    occupancy: 'occupied' | 'vacant';
    tenantName?: string;
    tenantPhone?: string;
    leaseEnd?: string;
    monthlyRentPaise: number;
  }) => string | null;
}) {
  const [occupancy, setOccupancy] = useState<'occupied' | 'vacant'>(
    property?.occupancy ?? 'occupied',
  );
  const [tenantName, setTenantName] = useState(existingTenancy?.tenantName ?? '');
  const [tenantPhone, setTenantPhone] = useState(existingTenancy?.tenantPhone ?? '+91 98390 12345');
  const [leaseEnd, setLeaseEnd] = useState(existingTenancy?.leaseEnd ?? '2027-11-30');
  const [rentRupees, setRentRupees] = useState(
    String(Math.round((property?.monthlyRentPaise || property?.targetRentPaise || 3000000) / 100)),
  );
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!property) return;
    setOccupancy(property.occupancy);
    setTenantName(existingTenancy?.tenantName ?? '');
    setTenantPhone(existingTenancy?.tenantPhone ?? '+91 98390 12345');
    setLeaseEnd(existingTenancy?.leaseEnd ?? '2027-11-30');
    setRentRupees(
      String(Math.round((property.monthlyRentPaise || property.targetRentPaise || 3000000) / 100)),
    );
    setError(null);
  }, [property, existingTenancy]);

  if (!property) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const paise = occupancy === 'occupied' ? parseRupeesInputToPaise(rentRupees) ?? 0 : 0;
    if (occupancy === 'occupied' && paise <= 0) {
      setError('Enter a valid monthly rent greater than ₹0.');
      return;
    }
    const err = onSubmit({
      occupancy,
      tenantName,
      tenantPhone,
      leaseEnd,
      monthlyRentPaise: paise,
    });
    if (err) setError(err);
  };

  return (
    <ModalDialog
      open={Boolean(property)}
      onClose={onClose}
      title={`Update Tenant — ${property.name}`}
      subtitle={property.area}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="text-xs font-medium text-[#9F2F36] bg-[#FCEBEC] p-2.5 rounded-lg">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="edit-occ" className="block text-xs font-semibold text-[#10263B] mb-1">
            Occupancy Status
          </label>
          <select
            id="edit-occ"
            value={occupancy}
            onChange={(e) => setOccupancy(e.target.value as 'occupied' | 'vacant')}
            className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm bg-white"
          >
            <option value="occupied">Occupied</option>
            <option value="vacant">Vacant</option>
          </select>
        </div>

        {occupancy === 'occupied' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-tname" className="block text-xs font-semibold text-[#10263B] mb-1">
                Tenant Name *
              </label>
              <input
                id="edit-tname"
                required
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="edit-tphone" className="block text-xs font-semibold text-[#10263B] mb-1">
                Tenant Phone
              </label>
              <input
                id="edit-tphone"
                value={tenantPhone}
                onChange={(e) => setTenantPhone(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="edit-rent" className="block text-xs font-semibold text-[#10263B] mb-1">
                Monthly Rent (₹) *
              </label>
              <input
                id="edit-rent"
                required
                inputMode="numeric"
                value={rentRupees}
                onChange={(e) => setRentRupees(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="edit-end" className="block text-xs font-semibold text-[#10263B] mb-1">
                Lease End *
              </label>
              <input
                id="edit-end"
                type="date"
                required
                value={leaseEnd}
                onChange={(e) => setLeaseEnd(e.target.value)}
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm font-medium text-[#10263B] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754] cursor-pointer"
          >
            Update details
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
