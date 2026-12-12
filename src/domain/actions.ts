import { formatInrFromPaise, formatShortDate } from './format';
import { calculateIncrementalFeeSplit, sumCollectionFinancials } from './money';
import type {
  AuditEvent,
  CollectionRecord,
  CollectionStatus,
  DemoState,
  DocumentRecord,
  InspectionRoomFinding,
  MediaAttachment,
  PayoutStatus,
  PropertyRecord,
  RepairQuoteRecord,
  UserRole,
} from './types';

export type ActionResult =
  | { ok: true; state: DemoState; message: string }
  | { ok: false; error: string };

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function appendAudit(
  state: DemoState,
  event: Omit<AuditEvent, 'id' | 'atIso'> & { atIso?: string },
): AuditEvent[] {
  const newEvent: AuditEvent = {
    id: makeId('aud'),
    atIso: event.atIso ?? nowIso(),
    actorName: event.actorName,
    actorRole: event.actorRole,
    action: event.action,
    category: event.category,
    relatedRecordType: event.relatedRecordType,
    relatedRecordId: event.relatedRecordId,
    relatedRecordLabel: event.relatedRecordLabel,
    detail: event.detail,
  };
  return [newEvent, ...state.auditEvents];
}

function resolveUser(state: DemoState, userId: string, fallbackName: string, fallbackRole: UserRole) {
  const found = state.users.find((u) => u.id === userId);
  return {
    name: found?.name ?? fallbackName,
    role: found?.role ?? fallbackRole,
  };
}

export interface PeriodSummary {
  periodId: string;
  rentDuePaise: number;
  collectedPaise: number;
  outstandingPaise: number;
  feePaise: number;
  managerSharePaise: number;
  platformSharePaise: number;
  ownerNetPaise: number;
}

export function getRentPeriodSummary(
  state: DemoState,
  periodId: string,
  propertyIds?: Set<string>,
): PeriodSummary {
  const expectations = state.rentExpectations.filter(
    (e) => e.periodId === periodId && (!propertyIds || propertyIds.has(e.propertyId)),
  );
  const collections = state.collections.filter(
    (c) => c.periodId === periodId && (!propertyIds || propertyIds.has(c.propertyId)),
  );
  const rentDuePaise = expectations.reduce((acc, e) => acc + e.rentDuePaise, 0);
  const financials = sumCollectionFinancials(collections);

  return {
    periodId,
    rentDuePaise,
    collectedPaise: financials.collectedPaise,
    outstandingPaise: Math.max(0, rentDuePaise - financials.collectedPaise),
    feePaise: financials.feePaise,
    managerSharePaise: financials.managerSharePaise,
    platformSharePaise: financials.platformSharePaise,
    ownerNetPaise: financials.ownerNetPaise,
  };
}

export interface PropertyPeriodStatus {
  propertyId: string;
  periodId: string;
  rentDuePaise: number;
  collectedPaise: number;
  remainingPaise: number;
  feePaise: number;
  managerSharePaise: number;
  platformSharePaise: number;
  ownerNetPaise: number;
  collectionStatus: CollectionStatus;
  payoutStatus: PayoutStatus;
  lastCollectionDate: string | null;
  collections: CollectionRecord[];
}

export function getPropertyPeriodStatus(
  state: DemoState,
  propertyId: string,
  periodId: string,
): PropertyPeriodStatus {
  const expectation = state.rentExpectations.find(
    (e) => e.propertyId === propertyId && e.periodId === periodId,
  );
  const rentDuePaise = expectation?.rentDuePaise ?? 0;
  const collections = state.collections.filter(
    (c) => c.propertyId === propertyId && c.periodId === periodId,
  );
  const financials = sumCollectionFinancials(collections);
  const remainingPaise = Math.max(0, rentDuePaise - financials.collectedPaise);

  let collectionStatus: CollectionStatus = 'unpaid';
  if (rentDuePaise === 0) {
    collectionStatus = 'not_applicable';
  } else if (financials.collectedPaise === 0) {
    collectionStatus = 'unpaid';
  } else if (financials.collectedPaise < rentDuePaise) {
    collectionStatus = 'partial';
  } else {
    collectionStatus = 'collected';
  }

  let payoutStatus: PayoutStatus = 'none';
  if (collections.length > 0) {
    const statuses = new Set(collections.map((c) => c.payoutStatus));
    if (statuses.size === 1) {
      payoutStatus = collections[0]!.payoutStatus;
    } else if (statuses.has('pending')) {
      payoutStatus = 'pending';
    } else {
      payoutStatus = 'scheduled';
    }
  }

  const lastCollectionDate =
    collections.length > 0
      ? collections
          .map((c) => c.collectionDate)
          .sort()
          .at(-1) ?? null
      : null;

  return {
    propertyId,
    periodId,
    rentDuePaise,
    collectedPaise: financials.collectedPaise,
    remainingPaise,
    feePaise: financials.feePaise,
    managerSharePaise: financials.managerSharePaise,
    platformSharePaise: financials.platformSharePaise,
    ownerNetPaise: financials.ownerNetPaise,
    collectionStatus,
    payoutStatus,
    lastCollectionDate,
    collections,
  };
}

export function getManagerEarningsSummary(state: DemoState, managerId: string, periodId?: string) {
  const assignedPropertyIds = new Set(
    state.properties.filter((p) => p.managerId === managerId).map((p) => p.id),
  );
  const rows = state.collections.filter(
    (c) =>
      assignedPropertyIds.has(c.propertyId) &&
      (!periodId || c.periodId === periodId),
  );
  let totalManagerSharePaise = 0;
  let transferredPaise = 0;
  let scheduledPaise = 0;
  let pendingPaise = 0;

  for (const row of rows) {
    totalManagerSharePaise += row.managerSharePaise;
    if (row.payoutStatus === 'transferred') transferredPaise += row.managerSharePaise;
    else if (row.payoutStatus === 'scheduled') scheduledPaise += row.managerSharePaise;
    else pendingPaise += row.managerSharePaise;
  }

  return {
    rows,
    totalManagerSharePaise,
    transferredPaise,
    scheduledPaise,
    pendingPaise,
  };
}

export function recordRentCollection(
  state: DemoState,
  input: {
    propertyId: string;
    periodId: string;
    amountPaise: number;
    collectionDate: string;
    reference?: string;
    actorId: string;
    submissionToken?: string;
  },
): ActionResult {
  const property = state.properties.find((p) => p.id === input.propertyId);
  if (!property) {
    return { ok: false, error: 'Selected property was not found.' };
  }

  const period = state.rentPeriods.find((p) => p.id === input.periodId);
  if (!period) {
    return { ok: false, error: 'Selected rent period was not found.' };
  }

  if (input.submissionToken) {
    const duplicate = state.collections.find(
      (c) => c.submissionToken && c.submissionToken === input.submissionToken,
    );
    if (duplicate) {
      return {
        ok: false,
        error: 'Duplicate submission blocked: this collection entry has already been recorded.',
      };
    }
  }

  if (!Number.isFinite(input.amountPaise) || !Number.isInteger(input.amountPaise) || input.amountPaise <= 0) {
    return { ok: false, error: 'Enter a valid rent amount greater than ₹0.' };
  }

  if (!input.collectionDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.collectionDate)) {
    return { ok: false, error: 'Choose a valid collection date.' };
  }

  const currentStatus = getPropertyPeriodStatus(state, property.id, period.id);
  if (currentStatus.rentDuePaise <= 0) {
    return {
      ok: false,
      error: `${property.name} has no rent due in ${period.fullLabel} (vacant).`,
    };
  }

  if (currentStatus.remainingPaise <= 0) {
    return {
      ok: false,
      error: `${property.name} is already fully collected for ${period.fullLabel}. Duplicate payment blocked.`,
    };
  }

  if (input.amountPaise > currentStatus.remainingPaise) {
    return {
      ok: false,
      error: `Overpayment rejected: only ${formatInrFromPaise(currentStatus.remainingPaise)} remains due for ${property.name} in ${period.label}.`,
    };
  }

  const split = calculateIncrementalFeeSplit(currentStatus.collectedPaise, input.amountPaise);
  const activeTenancy = state.tenancies.find(
    (t) => t.propertyId === property.id && t.status === 'active',
  );
  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const reference =
    input.reference?.trim() ||
    `RCPT-${period.id.replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;
  const timestamp = nowIso();
  const collectionId = makeId('col');

  const newCollection: CollectionRecord = {
    id: collectionId,
    propertyId: property.id,
    periodId: period.id,
    tenancyId: activeTenancy?.id ?? null,
    amountPaise: split.collectedPaise,
    feePaise: split.feePaise,
    managerSharePaise: split.managerSharePaise,
    platformSharePaise: split.platformSharePaise,
    ownerNetPaise: split.ownerNetPaise,
    collectionDate: input.collectionDate,
    reference,
    recordedBy: input.actorId,
    payoutStatus: 'pending',
    createdAtIso: timestamp,
    submissionToken: input.submissionToken,
  };

  const newPayout = {
    id: `pay-${collectionId}`,
    propertyId: property.id,
    periodId: period.id,
    collectionIds: [collectionId],
    ownerNetPaise: split.ownerNetPaise,
    managerSharePaise: split.managerSharePaise,
    status: 'pending' as const,
  };

  const newState: DemoState = {
    ...state,
    collections: [...state.collections, newCollection],
    payouts: [...state.payouts, newPayout],
    auditEvents: appendAudit(state, {
      atIso: timestamp,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'Rent collection recorded',
      category: 'rent',
      relatedRecordType: 'Property',
      relatedRecordId: property.id,
      relatedRecordLabel: `${property.name} (${period.label})`,
      detail: `Collected ${formatInrFromPaise(split.collectedPaise)} on ${formatShortDate(input.collectionDate)} (${reference}). Fee ${formatInrFromPaise(split.feePaise)}, Manager ${formatInrFromPaise(split.managerSharePaise)}, Owner ${formatInrFromPaise(split.ownerNetPaise)}. Payout status: Pending.`,
    }),
  };

  return {
    ok: true,
    state: newState,
    message: `Recorded ${formatInrFromPaise(split.collectedPaise)} for ${property.name} (${period.label}). Payout starts as Pending.`,
  };
}

export function approveRepairQuote(
  state: DemoState,
  input: {
    repairId: string;
    quoteId: string;
    actorId: string;
  },
): ActionResult {
  const repair = state.repairs.find((r) => r.id === input.repairId);
  if (!repair) {
    return { ok: false, error: 'Repair record not found.' };
  }
  if (repair.status !== 'awaiting_approval') {
    return {
      ok: false,
      error: `Cannot approve quote because repair status is currently "${repair.status.replace(/_/g, ' ')}". Duplicate approvals are blocked.`,
    };
  }
  const quote = repair.quotes.find((q) => q.id === input.quoteId);
  if (!quote) {
    return { ok: false, error: 'Selected vendor quote was not found on this repair.' };
  }

  const property = state.properties.find((p) => p.id === repair.propertyId);
  const actor = resolveUser(state, input.actorId, 'Rohan Kapoor', 'owner');
  const timestamp = nowIso();

  const updatedRepairs = state.repairs.map((r) =>
    r.id === repair.id
      ? {
          ...r,
          status: 'approved' as const,
          approvedQuoteId: quote.id,
          approvedAtIso: timestamp,
          revisionReason: null,
          timeline: [
            ...r.timeline,
            {
              id: makeId('tl'),
              atIso: timestamp,
              actorName: actor.name,
              actorRole: actor.role,
              title: `Approved ${quote.vendorName} at ${formatInrFromPaise(quote.amountPaise)}`,
              detail: `Scope: ${quote.scope} Earliest visit: ${quote.earliestVisitIst}. Warranty: ${quote.warrantyDays} days.`,
            },
          ],
        }
      : r,
  );

  return {
    ok: true,
    state: {
      ...state,
      repairs: updatedRepairs,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Repair quote approved',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repair.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${repair.title}`,
        detail: `Approved ${quote.vendorName} for ${formatInrFromPaise(quote.amountPaise)} (${quote.warrantyDays}-day warranty).`,
      }),
    },
    message: `Approved ${quote.vendorName} at ${formatInrFromPaise(quote.amountPaise)}. Manager can now start work.`,
  };
}

export function requestRepairRevision(
  state: DemoState,
  input: {
    repairId: string;
    reason: string;
    actorId: string;
  },
): ActionResult {
  const repair = state.repairs.find((r) => r.id === input.repairId);
  if (!repair) return { ok: false, error: 'Repair record not found.' };
  if (repair.status !== 'awaiting_approval') {
    return {
      ok: false,
      error: 'Revisions can only be requested while quotes are awaiting approval.',
    };
  }
  const cleanReason = input.reason.trim();
  if (cleanReason.length < 5) {
    return { ok: false, error: 'Enter a clear revision reason (at least 5 characters).' };
  }

  const property = state.properties.find((p) => p.id === repair.propertyId);
  const actor = resolveUser(state, input.actorId, 'Rohan Kapoor', 'owner');
  const timestamp = nowIso();

  const updatedRepairs = state.repairs.map((r) =>
    r.id === repair.id
      ? {
          ...r,
          status: 'revision_requested' as const,
          revisionReason: cleanReason,
          timeline: [
            ...r.timeline,
            {
              id: makeId('tl'),
              atIso: timestamp,
              actorName: actor.name,
              actorRole: actor.role,
              title: 'Revision requested by owner',
              detail: cleanReason,
            },
          ],
        }
      : r,
  );

  return {
    ok: true,
    state: {
      ...state,
      repairs: updatedRepairs,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Repair quote revision requested',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repair.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${repair.title}`,
        detail: cleanReason,
      }),
    },
    message: 'Revision request sent to local manager.',
  };
}

export function createRepairRequest(
  state: DemoState,
  input: {
    propertyId: string;
    title: string;
    description: string;
    category: string;
    initialEstimatePaise: number;
    managerNotes: string;
    actorId: string;
  },
): ActionResult {
  const property = state.properties.find((p) => p.id === input.propertyId);
  if (!property) return { ok: false, error: 'Select a valid assigned property.' };
  if (!input.title.trim()) return { ok: false, error: 'Repair title is required.' };
  if (!input.description.trim()) return { ok: false, error: 'Issue description is required.' };
  if (!Number.isFinite(input.initialEstimatePaise) || input.initialEstimatePaise <= 0) {
    return { ok: false, error: 'Initial estimate must be greater than ₹0.' };
  }

  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const timestamp = nowIso();
  const today = timestamp.slice(0, 10);
  const repairId = makeId('rep');

  const newRepair = {
    id: repairId,
    propertyId: property.id,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category.trim() || 'General Maintenance',
    reportedDate: today,
    reportedBy: actor.name,
    initialEstimatePaise: Math.round(input.initialEstimatePaise),
    managerNotes: input.managerNotes.trim() || 'Logged for vendor quote collection.',
    status: 'quotes_pending' as const,
    quotes: [],
    approvedQuoteId: null,
    approvedAtIso: null,
    revisionReason: null,
    startedAtIso: null,
    completedAtIso: null,
    completionNote: null,
    beforePhotos: [],
    afterPhotos: [],
    invoiceId: null,
    timeline: [
      {
        id: makeId('tl'),
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        title: 'Issue recorded by local manager',
        detail: `Initial estimate: ${formatInrFromPaise(input.initialEstimatePaise)}. ${input.description.trim()}`,
      },
    ],
  };

  return {
    ok: true,
    state: {
      ...state,
      repairs: [newRepair, ...state.repairs],
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Maintenance issue created',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repairId,
        relatedRecordLabel: `${property.name} — ${newRepair.title}`,
        detail: `Initial estimate ${formatInrFromPaise(newRepair.initialEstimatePaise)}.`,
      }),
    },
    message: `Created repair request "${newRepair.title}" for ${property.name}.`,
  };
}

export function addRepairQuote(
  state: DemoState,
  input: {
    repairId: string;
    vendorName: string;
    amountPaise: number;
    scope: string;
    earliestVisitLabel: string;
    earliestVisitIst: string;
    warrantyDays: number;
    recommended?: boolean;
    actorId: string;
  },
): ActionResult {
  const repair = state.repairs.find((r) => r.id === input.repairId);
  if (!repair) return { ok: false, error: 'Repair record not found.' };
  if (['approved', 'in_progress', 'completed'].includes(repair.status)) {
    return {
      ok: false,
      error: 'Cannot add quotes after a repair has already been approved or started.',
    };
  }
  if (!input.vendorName.trim()) return { ok: false, error: 'Vendor name is required.' };
  if (!Number.isFinite(input.amountPaise) || input.amountPaise <= 0) {
    return { ok: false, error: 'Quote price must be greater than ₹0.' };
  }
  if (!input.scope.trim()) return { ok: false, error: 'Quote scope is required.' };
  if (!Number.isFinite(input.warrantyDays) || input.warrantyDays < 0) {
    return { ok: false, error: 'Warranty days cannot be negative.' };
  }

  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const property = state.properties.find((p) => p.id === repair.propertyId);
  const timestamp = nowIso();

  const newQuote: RepairQuoteRecord = {
    id: makeId('quote'),
    repairId: repair.id,
    vendorId: makeId('vendor'),
    vendorName: input.vendorName.trim(),
    amountPaise: Math.round(input.amountPaise),
    scope: input.scope.trim(),
    earliestVisitLabel: input.earliestVisitLabel.trim() || 'Tomorrow',
    earliestVisitIst: input.earliestVisitIst.trim() || '14 Dec 2026, 11:00 AM IST',
    warrantyDays: Math.round(input.warrantyDays),
    recommended: Boolean(input.recommended),
  };

  const updatedRepairs = state.repairs.map((r) => {
    if (r.id !== repair.id) return r;
    const baseQuotes = input.recommended
      ? r.quotes.map((q) => ({ ...q, recommended: false }))
      : r.quotes;
    return {
      ...r,
      status: r.status === 'reported' ? ('quotes_pending' as const) : r.status,
      quotes: [...baseQuotes, newQuote],
      timeline: [
        ...r.timeline,
        {
          id: makeId('tl'),
          atIso: timestamp,
          actorName: actor.name,
          actorRole: actor.role,
          title: `Quote added: ${newQuote.vendorName} (${formatInrFromPaise(newQuote.amountPaise)})`,
          detail: `${newQuote.scope} (${newQuote.warrantyDays} days warranty, ${newQuote.earliestVisitIst})`,
        },
      ],
    };
  });

  return {
    ok: true,
    state: {
      ...state,
      repairs: updatedRepairs,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Vendor quote added to repair',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repair.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${repair.title}`,
        detail: `Added ${newQuote.vendorName} quote for ${formatInrFromPaise(newQuote.amountPaise)}.`,
      }),
    },
    message: `Added ${newQuote.vendorName} quote (${formatInrFromPaise(newQuote.amountPaise)}).`,
  };
}

export function shareRepairQuotesWithOwner(
  state: DemoState,
  input: { repairId: string; managerNotes?: string; actorId: string },
): ActionResult {
  const repair = state.repairs.find((r) => r.id === input.repairId);
  if (!repair) return { ok: false, error: 'Repair record not found.' };
  if (!['reported', 'quotes_pending', 'revision_requested'].includes(repair.status)) {
    return {
      ok: false,
      error: `Quotes cannot be shared from status "${repair.status.replace(/_/g, ' ')}".`,
    };
  }
  if (repair.quotes.length === 0) {
    return { ok: false, error: 'Add at least one vendor quote before sharing with the owner.' };
  }

  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const property = state.properties.find((p) => p.id === repair.propertyId);
  const timestamp = nowIso();

  const updatedRepairs = state.repairs.map((r) =>
    r.id === repair.id
      ? {
          ...r,
          status: 'awaiting_approval' as const,
          revisionReason: null,
          managerNotes: input.managerNotes?.trim() || r.managerNotes,
          timeline: [
            ...r.timeline,
            {
              id: makeId('tl'),
              atIso: timestamp,
              actorName: actor.name,
              actorRole: actor.role,
              title: 'Quotes shared with owner for approval',
              detail: `${r.quotes.length} quote(s) sent to owner portal for comparison.`,
            },
          ],
        }
      : r,
  );

  return {
    ok: true,
    state: {
      ...state,
      repairs: updatedRepairs,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Repair quotes shared with owner',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repair.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${repair.title}`,
        detail: `Shared ${repair.quotes.length} comparable quote(s) for owner approval.`,
      }),
    },
    message: 'Quotes shared with the owner. Status is now Awaiting approval.',
  };
}

export function startApprovedRepair(
  state: DemoState,
  input: { repairId: string; actorId: string },
): ActionResult {
  const repair = state.repairs.find((r) => r.id === input.repairId);
  if (!repair) return { ok: false, error: 'Repair record not found.' };
  if (repair.status !== 'approved' || !repair.approvedQuoteId) {
    return {
      ok: false,
      error: 'Owner approval is required before repair work can start.',
    };
  }

  const approvedQuote = repair.quotes.find((q) => q.id === repair.approvedQuoteId);
  if (!approvedQuote) {
    return { ok: false, error: 'Approved quote details missing; cannot start work.' };
  }

  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const property = state.properties.find((p) => p.id === repair.propertyId);
  const timestamp = nowIso();

  const updatedRepairs = state.repairs.map((r) =>
    r.id === repair.id
      ? {
          ...r,
          status: 'in_progress' as const,
          startedAtIso: timestamp,
          timeline: [
            ...r.timeline,
            {
              id: makeId('tl'),
              atIso: timestamp,
              actorName: actor.name,
              actorRole: actor.role,
              title: `Work started with ${approvedQuote.vendorName}`,
              detail: `Dispatched technician under approved ${formatInrFromPaise(approvedQuote.amountPaise)} scope.`,
            },
          ],
        }
      : r,
  );

  return {
    ok: true,
    state: {
      ...state,
      repairs: updatedRepairs,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Approved repair work started',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repair.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${repair.title}`,
        detail: `Dispatched ${approvedQuote.vendorName} (${formatInrFromPaise(approvedQuote.amountPaise)}).`,
      }),
    },
    message: `Started work with ${approvedQuote.vendorName}.`,
  };
}

export function addRepairProgressUpdate(
  state: DemoState,
  input: { repairId: string; note: string; actorId: string },
): ActionResult {
  const repair = state.repairs.find((r) => r.id === input.repairId);
  if (!repair) return { ok: false, error: 'Repair record not found.' };
  if (repair.status !== 'in_progress') {
    return { ok: false, error: 'Progress updates can only be added while work is in progress.' };
  }
  const cleanNote = input.note.trim();
  if (!cleanNote) return { ok: false, error: 'Progress note cannot be empty.' };

  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const property = state.properties.find((p) => p.id === repair.propertyId);
  const timestamp = nowIso();

  const updatedRepairs = state.repairs.map((r) =>
    r.id === repair.id
      ? {
          ...r,
          timeline: [
            ...r.timeline,
            {
              id: makeId('tl'),
              atIso: timestamp,
              actorName: actor.name,
              actorRole: actor.role,
              title: 'Progress update posted',
              detail: cleanNote,
            },
          ],
        }
      : r,
  );

  return {
    ok: true,
    state: {
      ...state,
      repairs: updatedRepairs,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Repair progress updated',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repair.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${repair.title}`,
        detail: cleanNote,
      }),
    },
    message: 'Added progress update to repair timeline.',
  };
}

export function publishRepairCompletion(
  state: DemoState,
  input: {
    repairId: string;
    completionNote: string;
    beforePhoto?: MediaAttachment;
    afterPhoto: MediaAttachment;
    invoiceReference?: string;
    actorId: string;
  },
): ActionResult {
  const repair = state.repairs.find((r) => r.id === input.repairId);
  if (!repair) return { ok: false, error: 'Repair record not found.' };
  if (repair.status !== 'in_progress') {
    return {
      ok: false,
      error: 'Start the approved work before publishing completion proof and invoice.',
    };
  }
  const approvedQuote = repair.quotes.find((q) => q.id === repair.approvedQuoteId);
  if (!approvedQuote) {
    return { ok: false, error: 'Approved quote record is missing.' };
  }
  if (input.completionNote.trim().length < 5) {
    return { ok: false, error: 'Provide a completion note (at least 5 characters).' };
  }
  if (!input.afterPhoto?.url) {
    return { ok: false, error: 'After-repair photo evidence is required.' };
  }

  const property = state.properties.find((p) => p.id === repair.propertyId);
  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const timestamp = nowIso();
  const invoiceDate = timestamp.slice(0, 10);
  const invoiceId = makeId('doc-inv');
  const ref = input.invoiceReference?.trim() || `INV-JN-${invoiceDate.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 899)}`;

  const invoiceDoc: DocumentRecord = {
    id: invoiceId,
    propertyId: repair.propertyId,
    type: 'repair_invoice',
    title: `Sample Repair Invoice — ${repair.title}`,
    subtitle: `${approvedQuote.vendorName} • ${formatInrFromPaise(approvedQuote.amountPaise)} (Billed separately from 8% fee)`,
    date: invoiceDate,
    amountPaise: approvedQuote.amountPaise,
    vendorName: approvedQuote.vendorName,
    scopeSummary: approvedQuote.scope,
    approvedReference: ref,
    linkedRecordId: repair.id,
    isSampleDocument: true,
    fileName: `Sample-Invoice-${(property?.name ?? 'Property').replace(/\s+/g, '-')}-${ref}.pdf`,
    lines: [
      'SAMPLE INVOICE — MY NIVASA LUCKNOW DEMO',
      `Invoice Reference: ${ref}  |  Date: ${formatShortDate(invoiceDate)}`,
      `Property: ${property?.name ?? repair.propertyId} (${property?.address ?? ''})`,
      `Approved Vendor: ${approvedQuote.vendorName}`,
      `Approved Scope: ${approvedQuote.scope}`,
      `Approved Warranty: ${approvedQuote.warrantyDays} days`,
      `Approved Amount: ${formatInrFromPaise(approvedQuote.amountPaise)} (Separate from 8% rent fee)`,
      `Manager Completion Note: ${input.completionNote.trim()}`,
    ],
  };

  const nextBeforePhotos = input.beforePhoto
    ? repair.beforePhotos.some((p) => p.url === input.beforePhoto!.url)
      ? repair.beforePhotos
      : [...repair.beforePhotos, input.beforePhoto]
    : repair.beforePhotos;

  const updatedRepairs = state.repairs.map((r) =>
    r.id === repair.id
      ? {
          ...r,
          status: 'completed' as const,
          completedAtIso: timestamp,
          completionNote: input.completionNote.trim(),
          beforePhotos: nextBeforePhotos,
          afterPhotos: [...r.afterPhotos, input.afterPhoto],
          invoiceId,
          timeline: [
            ...r.timeline,
            {
              id: makeId('tl'),
              atIso: timestamp,
              actorName: actor.name,
              actorRole: actor.role,
              title: 'Completion proof & invoice published',
              detail: `${approvedQuote.vendorName} completed work for ${formatInrFromPaise(approvedQuote.amountPaise)}. Sample invoice ${ref} published to Owner portal.`,
            },
          ],
        }
      : r,
  );

  return {
    ok: true,
    state: {
      ...state,
      repairs: updatedRepairs,
      documents: [invoiceDoc, ...state.documents],
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Repair completion proof & invoice published',
        category: 'repair',
        relatedRecordType: 'Repair',
        relatedRecordId: repair.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${repair.title}`,
        detail: `Published before/after photos and sample invoice ${ref} for ${approvedQuote.vendorName} (${formatInrFromPaise(approvedQuote.amountPaise)}).`,
      }),
    },
    message: `Completion proof and sample invoice (${formatInrFromPaise(approvedQuote.amountPaise)}) published to Owner portal.`,
  };
}

export function addOwnerProperty(
  state: DemoState,
  input: {
    name: string;
    area: string;
    address: string;
    propertyType: string;
    occupancy: 'occupied' | 'vacant';
    monthlyRentPaise: number;
    targetRentPaise: number;
    tenantName?: string;
    tenantPhone?: string;
    tenantEmail?: string;
    leaseStart?: string;
    leaseEnd?: string;
    actorId: string;
  },
): ActionResult {
  if (!input.name.trim()) return { ok: false, error: 'Property name is required.' };
  if (!input.area.trim()) return { ok: false, error: 'Lucknow area/locality is required.' };
  if (!input.address.trim()) return { ok: false, error: 'Street address is required.' };

  if (input.occupancy === 'occupied') {
    if (!Number.isFinite(input.monthlyRentPaise) || input.monthlyRentPaise <= 0) {
      return { ok: false, error: 'Occupied properties require a monthly rent greater than ₹0.' };
    }
    if (!input.tenantName?.trim()) {
      return { ok: false, error: 'Occupied properties require a tenant name.' };
    }
    if (!input.leaseEnd?.trim()) {
      return { ok: false, error: 'Lease end date is required for occupied properties.' };
    }
  }

  const propertyId = makeId('prop');
  const actor = resolveUser(state, input.actorId, 'Rohan Kapoor', 'owner');
  const timestamp = nowIso();
  const effectiveRentPaise =
    input.occupancy === 'occupied' ? Math.round(input.monthlyRentPaise) : 0;

  const newProperty: PropertyRecord = {
    id: propertyId,
    name: input.name.trim(),
    area: input.area.trim(),
    city: 'Lucknow',
    address: input.address.trim(),
    propertyType: input.propertyType.trim() || '3 BHK Residence',
    ownerId: state.currentOwnerId,
    occupancy: input.occupancy,
    monthlyRentPaise: effectiveRentPaise,
    targetRentPaise: Math.round(input.targetRentPaise || effectiveRentPaise || 3000000),
    managerId: null, // New properties enter Assignment pending
  };

  const newTenancies = [...state.tenancies];
  if (input.occupancy === 'occupied' && input.tenantName?.trim()) {
    newTenancies.push({
      id: makeId('ten'),
      propertyId,
      tenantName: input.tenantName.trim(),
      tenantPhone: input.tenantPhone?.trim() || '+91 98390 00000',
      tenantEmail: input.tenantEmail?.trim() || 'tenant@example.com',
      leaseStart: input.leaseStart || '2026-12-01',
      leaseEnd: input.leaseEnd || '2027-11-30',
      monthlyRentPaise: effectiveRentPaise,
      depositPaise: effectiveRentPaise * 2,
      status: 'active',
    });
  }

  const newExpectations = [
    ...state.rentExpectations,
    ...state.rentPeriods.map((period) => ({
      id: `exp-${propertyId}-${period.id}`,
      propertyId,
      periodId: period.id,
      rentDuePaise: period.id === state.activePeriodId ? effectiveRentPaise : 0,
    })),
  ];

  return {
    ok: true,
    state: {
      ...state,
      properties: [...state.properties, newProperty],
      tenancies: newTenancies,
      rentExpectations: newExpectations,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Property added to portfolio',
        category: 'property',
        relatedRecordType: 'Property',
        relatedRecordId: propertyId,
        relatedRecordLabel: `${newProperty.name} (${newProperty.area})`,
        detail: `Added ${newProperty.propertyType} (${newProperty.occupancy}). Status: Assignment pending.`,
      }),
    },
    message: `Added ${newProperty.name}. Local manager assignment is pending.`,
  };
}

export function updatePropertyTenancy(
  state: DemoState,
  input: {
    propertyId: string;
    occupancy: 'occupied' | 'vacant';
    tenantName?: string;
    tenantPhone?: string;
    tenantEmail?: string;
    leaseStart?: string;
    leaseEnd?: string;
    monthlyRentPaise: number;
    actorId: string;
  },
): ActionResult {
  const property = state.properties.find((p) => p.id === input.propertyId);
  if (!property) return { ok: false, error: 'Property not found.' };

  if (input.occupancy === 'occupied') {
    if (!input.tenantName?.trim()) return { ok: false, error: 'Tenant name is required.' };
    if (!Number.isFinite(input.monthlyRentPaise) || input.monthlyRentPaise <= 0) {
      return { ok: false, error: 'Monthly rent must be greater than ₹0 for an occupied property.' };
    }
    if (!input.leaseEnd?.trim()) return { ok: false, error: 'Lease end date is required.' };
  }

  const activeStatus = getPropertyPeriodStatus(state, property.id, state.activePeriodId);
  const nextRentPaise = input.occupancy === 'occupied' ? Math.round(input.monthlyRentPaise) : 0;

  if (nextRentPaise < activeStatus.collectedPaise) {
    return {
      ok: false,
      error: `Cannot reduce December rent due below already collected ${formatInrFromPaise(activeStatus.collectedPaise)}.`,
    };
  }

  const actor = resolveUser(state, input.actorId, 'Rohan Kapoor', 'owner');
  const timestamp = nowIso();

  const updatedProperties = state.properties.map((p) =>
    p.id === property.id
      ? {
          ...p,
          occupancy: input.occupancy,
          monthlyRentPaise: nextRentPaise,
          targetRentPaise: input.occupancy === 'occupied' ? nextRentPaise : p.targetRentPaise,
        }
      : p,
  );

  const existingActive = state.tenancies.find(
    (t) => t.propertyId === property.id && t.status === 'active',
  );

  let updatedTenancies = state.tenancies.map((t) => {
    if (t.propertyId !== property.id || t.status !== 'active') return t;
    if (input.occupancy === 'vacant') {
      return { ...t, status: 'ended' as const };
    }
    return {
      ...t,
      tenantName: input.tenantName!.trim(),
      tenantPhone: input.tenantPhone?.trim() || t.tenantPhone,
      tenantEmail: input.tenantEmail?.trim() || t.tenantEmail,
      leaseStart: input.leaseStart || t.leaseStart,
      leaseEnd: input.leaseEnd || t.leaseEnd,
      monthlyRentPaise: nextRentPaise,
    };
  });

  if (input.occupancy === 'occupied' && !existingActive) {
    updatedTenancies = [
      ...updatedTenancies,
      {
        id: makeId('ten'),
        propertyId: property.id,
        tenantName: input.tenantName!.trim(),
        tenantPhone: input.tenantPhone?.trim() || '+91 98390 00000',
        tenantEmail: input.tenantEmail?.trim() || 'tenant@example.com',
        leaseStart: input.leaseStart || '2026-12-01',
        leaseEnd: input.leaseEnd || '2027-11-30',
        monthlyRentPaise: nextRentPaise,
        depositPaise: nextRentPaise * 2,
        status: 'active',
      },
    ];
  }

  const updatedExpectations = state.rentExpectations.map((exp) =>
    exp.propertyId === property.id && exp.periodId === state.activePeriodId
      ? { ...exp, rentDuePaise: nextRentPaise }
      : exp,
  );

  return {
    ok: true,
    state: {
      ...state,
      properties: updatedProperties,
      tenancies: updatedTenancies,
      rentExpectations: updatedExpectations,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Tenant & occupancy details updated',
        category: 'property',
        relatedRecordType: 'Property',
        relatedRecordId: property.id,
        relatedRecordLabel: property.name,
        detail:
          input.occupancy === 'occupied'
            ? `Updated tenant to ${input.tenantName!.trim()} (${formatInrFromPaise(nextRentPaise)}/mo, lease ends ${input.leaseEnd}).`
            : 'Marked property as vacant for active cycle.',
      }),
    },
    message: `Updated tenant details for ${property.name}.`,
  };
}

export function assignManagerToProperty(
  state: DemoState,
  input: { propertyId: string; managerId: string; actorId: string },
): ActionResult {
  const property = state.properties.find((p) => p.id === input.propertyId);
  if (!property) return { ok: false, error: 'Property not found.' };

  const manager = state.users.find(
    (u) => u.id === input.managerId && u.role === 'manager',
  );
  if (!manager) return { ok: false, error: 'Select a valid local manager.' };
  if (manager.verificationStatus !== 'verified') {
    return { ok: false, error: `${manager.name} must be verified before property assignment.` };
  }

  const actor = resolveUser(state, input.actorId, 'Meera Kulkarni', 'admin');
  const timestamp = nowIso();

  const updatedProperties = state.properties.map((p) =>
    p.id === property.id ? { ...p, managerId: manager.id } : p,
  );

  const updatedAssignments = [
    ...state.assignments.map((a) =>
      a.propertyId === property.id && a.status === 'active'
        ? { ...a, status: 'reassigned' as const }
        : a,
    ),
    {
      id: makeId('assign'),
      propertyId: property.id,
      managerId: manager.id,
      assignedAtIso: timestamp,
      assignedBy: actor.name,
      status: 'active' as const,
    },
  ];

  return {
    ok: true,
    state: {
      ...state,
      properties: updatedProperties,
      assignments: updatedAssignments,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Verified manager assigned',
        category: 'assignment',
        relatedRecordType: 'Property',
        relatedRecordId: property.id,
        relatedRecordLabel: property.name,
        detail: `Assigned ${property.name} (${property.area}) to verified manager ${manager.name}.`,
      }),
    },
    message: `Assigned ${property.name} to ${manager.name}. Visible across Owner & Manager portals.`,
  };
}

export function updateVerificationApplication(
  state: DemoState,
  input: {
    applicationId: string;
    decision: 'verified' | 'needs_review';
    reviewNotes: string;
    actorId: string;
  },
): ActionResult {
  const app = state.verificationApplications.find((a) => a.id === input.applicationId);
  if (!app) return { ok: false, error: 'Verification application not found.' };

  const cleanNote = input.reviewNotes.trim();
  if (input.decision === 'needs_review' && cleanNote.length < 5) {
    return {
      ok: false,
      error: 'Enter a review note (at least 5 characters) when requesting further review.',
    };
  }

  const actor = resolveUser(state, input.actorId, 'Meera Kulkarni', 'admin');
  const timestamp = nowIso();

  let linkedUserId = app.linkedUserId;
  let updatedUsers = [...state.users];

  if (linkedUserId) {
    updatedUsers = updatedUsers.map((u) =>
      u.id === linkedUserId ? { ...u, verificationStatus: input.decision } : u,
    );
  } else if (input.decision === 'verified') {
    const newUserId = makeId(app.applicantType === 'manager' ? 'user-mgr' : 'user-vendor');
    linkedUserId = newUserId;
    updatedUsers.push({
      id: newUserId,
      name: app.applicantName,
      role: app.applicantType,
      location: app.area,
      email: `${app.applicantName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@juicynivasa.demo`,
      phone: '+91 98390 55100',
      verificationStatus: 'verified',
      specialty: app.credentialsSummary,
    });
  }

  const updatedApps = state.verificationApplications.map((a) =>
    a.id === app.id
      ? {
          ...a,
          status: input.decision,
          reviewNotes: cleanNote || a.reviewNotes,
          linkedUserId,
        }
      : a,
  );

  return {
    ok: true,
    state: {
      ...state,
      users: updatedUsers,
      verificationApplications: updatedApps,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action:
          input.decision === 'verified'
            ? `Verified ${app.applicantType} applicant`
            : `Requested further review (${app.applicantType})`,
        category: 'verification',
        relatedRecordType: 'Verification',
        relatedRecordId: app.id,
        relatedRecordLabel: app.applicantName,
        detail: cleanNote || `Status updated to ${input.decision}.`,
      }),
    },
    message:
      input.decision === 'verified'
        ? `${app.applicantName} verified and added to the active directory.`
        : `Requested further review for ${app.applicantName}.`,
  };
}

export function scheduleInspection(
  state: DemoState,
  input: {
    propertyId: string;
    title: string;
    scheduledDate: string;
    scheduledTimeIst: string;
    summary: string;
    actorId: string;
  },
): ActionResult {
  const property = state.properties.find((p) => p.id === input.propertyId);
  if (!property) return { ok: false, error: 'Property not found.' };
  if (!input.title.trim()) return { ok: false, error: 'Inspection title is required.' };
  if (!input.scheduledDate) return { ok: false, error: 'Scheduled date is required.' };

  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const timestamp = nowIso();
  const timeSlot = input.scheduledTimeIst.trim().includes('IST')
    ? input.scheduledTimeIst.trim()
    : `${formatShortDate(input.scheduledDate)}, ${input.scheduledTimeIst.trim() || '11:00 AM'} IST`;

  const inspId = makeId('insp');
  const newInspection = {
    id: inspId,
    propertyId: property.id,
    title: input.title.trim(),
    scheduledDate: input.scheduledDate,
    scheduledTimeIst: timeSlot,
    inspectorId: input.actorId,
    inspectorName: actor.name,
    status: 'scheduled' as const,
    summary: input.summary.trim() || 'Routine room-by-room condition inspection scheduled.',
    publishedAtIso: null,
    documentId: null,
    rooms: [
      { id: makeId('rm'), room: 'Living & Dining Area', status: 'good' as const, notes: 'Scheduled check' },
      { id: makeId('rm'), room: 'Kitchen & Utility', status: 'good' as const, notes: 'Scheduled check' },
      { id: makeId('rm'), room: 'Bathrooms & Plumbing', status: 'good' as const, notes: 'Scheduled check' },
    ],
  };

  return {
    ok: true,
    state: {
      ...state,
      inspections: [newInspection, ...state.inspections],
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Inspection scheduled',
        category: 'inspection',
        relatedRecordType: 'Inspection',
        relatedRecordId: inspId,
        relatedRecordLabel: `${property.name} — ${newInspection.title}`,
        detail: `Scheduled for ${timeSlot}.`,
      }),
    },
    message: `Scheduled "${newInspection.title}" for ${timeSlot}.`,
  };
}

export function addOrUpdateInspectionFinding(
  state: DemoState,
  input: {
    inspectionId: string;
    room: string;
    status: InspectionRoomFinding['status'];
    notes: string;
    photoUrl?: string;
    photoCaption?: string;
    isGeneratedSample?: boolean;
    actorId: string;
  },
): ActionResult {
  const inspection = state.inspections.find((i) => i.id === input.inspectionId);
  if (!inspection) return { ok: false, error: 'Inspection not found.' };
  if (!input.room.trim()) return { ok: false, error: 'Room name is required.' };
  if (!input.notes.trim()) return { ok: false, error: 'Finding notes are required.' };

  const updatedInspections = state.inspections.map((insp) => {
    if (insp.id !== inspection.id) return insp;
    const existingIndex = insp.rooms.findIndex(
      (r) => r.room.toLowerCase() === input.room.trim().toLowerCase(),
    );
    const updatedRoom: InspectionRoomFinding = {
      id: existingIndex >= 0 ? insp.rooms[existingIndex]!.id : makeId('rm'),
      room: input.room.trim(),
      status: input.status,
      notes: input.notes.trim(),
      photoUrl: input.photoUrl ?? (existingIndex >= 0 ? insp.rooms[existingIndex]!.photoUrl : undefined),
      photoCaption:
        input.photoCaption ?? (existingIndex >= 0 ? insp.rooms[existingIndex]!.photoCaption : undefined),
      isGeneratedSample:
        input.isGeneratedSample ??
        (existingIndex >= 0 ? insp.rooms[existingIndex]!.isGeneratedSample : false),
    };
    const nextRooms =
      existingIndex >= 0
        ? insp.rooms.map((r, idx) => (idx === existingIndex ? updatedRoom : r))
        : [...insp.rooms, updatedRoom];

    return {
      ...insp,
      status: insp.status === 'scheduled' ? ('draft' as const) : insp.status,
      rooms: nextRooms,
    };
  });

  return {
    ok: true,
    state: {
      ...state,
      inspections: updatedInspections,
    },
    message: `Saved room finding for ${input.room.trim()}.`,
  };
}

export function publishInspectionReport(
  state: DemoState,
  input: { inspectionId: string; summary?: string; actorId: string },
): ActionResult {
  const inspection = state.inspections.find((i) => i.id === input.inspectionId);
  if (!inspection) return { ok: false, error: 'Inspection record not found.' };

  const property = state.properties.find((p) => p.id === inspection.propertyId);
  const actor = resolveUser(state, input.actorId, 'Anika Mehta', 'manager');
  const timestamp = nowIso();
  const docId = inspection.documentId ?? makeId('doc-insp');
  const finalSummary = input.summary?.trim() || inspection.summary;

  const docRecord: DocumentRecord = {
    id: docId,
    propertyId: inspection.propertyId,
    type: 'inspection_report',
    title: `${inspection.title} — ${property?.name ?? 'Property'}`,
    subtitle: `Published ${formatShortDate(timestamp.slice(0, 10))} by ${actor.name}`,
    date: timestamp.slice(0, 10),
    linkedRecordId: inspection.id,
    isSampleDocument: true,
    fileName: `Sample-Inspection-${(property?.name ?? 'Property').replace(/\s+/g, '-')}-${inspection.scheduledDate}.pdf`,
    lines: [
      `Property: ${property?.name ?? inspection.propertyId} (${property?.address ?? ''})`,
      `Inspector: ${actor.name}  |  Slot: ${inspection.scheduledTimeIst}`,
      `Summary: ${finalSummary}`,
      ...inspection.rooms.map(
        (rm) => `${rm.room} [${rm.status.toUpperCase()}]: ${rm.notes}`,
      ),
    ],
  };

  const updatedInspections = state.inspections.map((i) =>
    i.id === inspection.id
      ? {
          ...i,
          status: 'published' as const,
          summary: finalSummary,
          publishedAtIso: timestamp,
          documentId: docId,
        }
      : i,
  );

  const existingDocIndex = state.documents.findIndex((d) => d.id === docId);
  const nextDocs =
    existingDocIndex >= 0
      ? state.documents.map((d) => (d.id === docId ? docRecord : d))
      : [docRecord, ...state.documents];

  return {
    ok: true,
    state: {
      ...state,
      inspections: updatedInspections,
      documents: nextDocs,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'Inspection report published',
        category: 'inspection',
        relatedRecordType: 'Inspection',
        relatedRecordId: inspection.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} — ${inspection.title}`,
        detail: `Published ${inspection.rooms.length} room finding(s) to Owner Inspections & Documents vault.`,
      }),
    },
    message: `Published inspection report for ${property?.name ?? 'Property'} to Owner portal.`,
  };
}

export function advanceCollectionPayoutStatus(
  state: DemoState,
  input: {
    collectionId: string;
    nextStatus: 'scheduled' | 'transferred';
    actorId: string;
  },
): ActionResult {
  const collection = state.collections.find((c) => c.id === input.collectionId);
  if (!collection) return { ok: false, error: 'Collection record not found.' };
  if (collection.payoutStatus === 'transferred') {
    return { ok: false, error: 'This payout has already been transferred.' };
  }

  const property = state.properties.find((p) => p.id === collection.propertyId);
  const actor = resolveUser(state, input.actorId, 'Meera Kulkarni', 'admin');
  const timestamp = nowIso();

  const updatedCollections = state.collections.map((c) =>
    c.id === collection.id ? { ...c, payoutStatus: input.nextStatus } : c,
  );
  const updatedPayouts = state.payouts.map((p) =>
    p.collectionIds.includes(collection.id)
      ? {
          ...p,
          status: input.nextStatus,
          scheduledDate: input.nextStatus === 'scheduled' ? timestamp.slice(0, 10) : p.scheduledDate,
          transferredDate: input.nextStatus === 'transferred' ? timestamp.slice(0, 10) : p.transferredDate,
          utrReference:
            input.nextStatus === 'transferred'
              ? p.utrReference ?? `UTR${timestamp.slice(0, 10).replace(/-/g, '')}`
              : p.utrReference,
        }
      : p,
  );

  return {
    ok: true,
    state: {
      ...state,
      collections: updatedCollections,
      payouts: updatedPayouts,
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: actor.name,
        actorRole: actor.role,
        action: `Payout marked ${input.nextStatus}`,
        category: 'rent',
        relatedRecordType: 'Collection',
        relatedRecordId: collection.id,
        relatedRecordLabel: `${property?.name ?? 'Property'} (${collection.reference})`,
        detail: `Owner net ${formatInrFromPaise(collection.ownerNetPaise)} & manager share ${formatInrFromPaise(collection.managerSharePaise)} moved to ${input.nextStatus}.`,
      }),
    },
    message: `Payout status updated to ${input.nextStatus}.`,
  };
}

// --- Vendor Portal (Future Expansion) Isolated Preview Actions ---

export function submitVendorPreviewQuote(
  state: DemoState,
  input: {
    requestId: string;
    amountPaise: number;
    scope: string;
    availabilityIst: string;
    warrantyDays: number;
  },
): ActionResult {
  const req = state.vendorPreview.requests.find((r) => r.id === input.requestId);
  if (!req) return { ok: false, error: 'Service request not found in Vendor preview.' };
  if (!Number.isFinite(input.amountPaise) || input.amountPaise <= 0) {
    return { ok: false, error: 'Quote amount must be greater than ₹0.' };
  }
  if (input.scope.trim().length < 5) {
    return { ok: false, error: 'Describe the work scope (at least 5 characters).' };
  }
  if (!input.availabilityIst.trim()) {
    return { ok: false, error: 'Specify your earliest IST visit slot.' };
  }
  if (!Number.isFinite(input.warrantyDays) || input.warrantyDays < 0) {
    return { ok: false, error: 'Warranty days cannot be negative.' };
  }

  const timestamp = nowIso();
  const newQuote = {
    id: makeId('vquote'),
    requestId: req.id,
    propertyName: req.propertyName,
    requestTitle: req.title,
    amountPaise: Math.round(input.amountPaise),
    scope: input.scope.trim(),
    availabilityIst: input.availabilityIst.trim().includes('IST')
      ? input.availabilityIst.trim()
      : `${input.availabilityIst.trim()} IST`,
    warrantyDays: Math.round(input.warrantyDays),
    submittedAtIso: timestamp,
    status: 'submitted' as const,
  };

  return {
    ok: true,
    state: {
      ...state,
      vendorPreview: {
        ...state.vendorPreview,
        requests: state.vendorPreview.requests.map((r) =>
          r.id === req.id ? { ...r, status: 'quoted' as const } : r,
        ),
        quotes: [newQuote, ...state.vendorPreview.quotes],
      },
      auditEvents: appendAudit(state, {
        atIso: timestamp,
        actorName: state.vendorPreview.profile.businessName,
        actorRole: 'vendor',
        action: 'Vendor preview quote submitted',
        category: 'vendor_preview',
        relatedRecordType: 'VendorPreview',
        relatedRecordId: newQuote.id,
        relatedRecordLabel: `${req.propertyName} — ${req.title}`,
        detail: `Submitted Future Expansion preview quote of ${formatInrFromPaise(newQuote.amountPaise)} (${newQuote.warrantyDays}-day warranty).`,
      }),
    },
    message: `Submitted preview quote (${formatInrFromPaise(newQuote.amountPaise)}) to Quotations ledger.`,
  };
}

export function postVendorWorkOrderUpdate(
  state: DemoState,
  input: {
    workOrderId: string;
    note: string;
    photoUrl?: string;
    photoCaption?: string;
    markCompleted?: boolean;
  },
): ActionResult {
  const wo = state.vendorPreview.workOrders.find((w) => w.id === input.workOrderId);
  if (!wo) return { ok: false, error: 'Work order not found.' };
  if (input.note.trim().length < 4) {
    return { ok: false, error: 'Enter a progress note (at least 4 characters).' };
  }

  const timestamp = nowIso();
  const nextOrders = state.vendorPreview.workOrders.map((item) =>
    item.id === wo.id
      ? {
          ...item,
          status: input.markCompleted ? ('completed' as const) : ('in_progress' as const),
          updates: [
            ...item.updates,
            {
              id: makeId('vwu'),
              atIso: timestamp,
              note: input.note.trim(),
              photoUrl: input.photoUrl,
              photoCaption: input.photoCaption,
            },
          ],
        }
      : item,
  );

  return {
    ok: true,
    state: {
      ...state,
      vendorPreview: {
        ...state.vendorPreview,
        workOrders: nextOrders,
      },
    },
    message: 'Posted work order progress update.',
  };
}

export function submitVendorWorkOrderInvoice(
  state: DemoState,
  input: {
    workOrderId: string;
    amountPaise: number;
    reference?: string;
  },
): ActionResult {
  const wo = state.vendorPreview.workOrders.find((w) => w.id === input.workOrderId);
  if (!wo) return { ok: false, error: 'Work order not found.' };
  if (wo.invoiceId) {
    return { ok: false, error: 'An invoice has already been submitted for this work order.' };
  }
  if (!Number.isFinite(input.amountPaise) || input.amountPaise <= 0) {
    return { ok: false, error: 'Invoice amount must be greater than ₹0.' };
  }

  const timestamp = nowIso();
  const invId = makeId('vinv');
  const reference =
    input.reference?.trim() || `VND-INV-${timestamp.slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 899)}`;

  const newInvoice = {
    id: invId,
    workOrderId: wo.id,
    propertyName: wo.propertyName,
    title: wo.title,
    amountPaise: Math.round(input.amountPaise),
    submittedDate: timestamp.slice(0, 10),
    status: 'under_review' as const,
    reference,
  };

  return {
    ok: true,
    state: {
      ...state,
      vendorPreview: {
        ...state.vendorPreview,
        workOrders: state.vendorPreview.workOrders.map((item) =>
          item.id === wo.id ? { ...item, status: 'completed' as const, invoiceId: invId } : item,
        ),
        invoices: [newInvoice, ...state.vendorPreview.invoices],
      },
    },
    message: `Submitted vendor invoice ${reference} (${formatInrFromPaise(newInvoice.amountPaise)}) for review.`,
  };
}
