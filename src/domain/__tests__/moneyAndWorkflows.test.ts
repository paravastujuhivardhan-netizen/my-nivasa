import { describe, expect, it } from 'vitest';
import {
  approveRepairQuote,
  assignManagerToProperty,
  getManagerEarningsSummary,
  getRentPeriodSummary,
  publishRepairCompletion,
  recordRentCollection,
  requestRepairRevision,
  shareRepairQuotesWithOwner,
  startApprovedRepair,
  submitVendorPreviewQuote,
} from '../actions';
import { formatInrFromPaise } from '../format';
import { calculateIncrementalFeeSplit, calculateRentFeeSplit } from '../money';
import { buildSampleDocumentPdfBlob } from '../pdf';
import { createInitialDemoState, DEMO_STORAGE_KEY } from '../seed';
import { loadDemoStateFromStorage } from '../storage';

describe('My Nivasa money rules & rounding', () => {
  it('computes the standard ₹25,000 example accurately in integer paise', () => {
    const split = calculateRentFeeSplit(2500000);
    expect(split).toEqual({
      collectedPaise: 2500000,
      feePaise: 200000, // ₹2,000
      managerSharePaise: 120000, // ₹1,200
      platformSharePaise: 80000, // ₹800
      ownerNetPaise: 2300000, // ₹23,000
    });
  });

  it('produces identical cumulative rounded totals across partial installments', () => {
    const oddTotal = 1234567; // ₹12,345.67
    const single = calculateRentFeeSplit(oddTotal);

    const p1 = calculateIncrementalFeeSplit(0, 411111);
    const p2 = calculateIncrementalFeeSplit(411111, 522222);
    const p3 = calculateIncrementalFeeSplit(411111 + 522222, oddTotal - 411111 - 522222);

    expect(p1.feePaise + p2.feePaise + p3.feePaise).toBe(single.feePaise);
    expect(p1.managerSharePaise + p2.managerSharePaise + p3.managerSharePaise).toBe(
      single.managerSharePaise,
    );
    expect(p1.platformSharePaise + p2.platformSharePaise + p3.platformSharePaise).toBe(
      single.platformSharePaise,
    );
    expect(p1.ownerNetPaise + p2.ownerNetPaise + p3.ownerNetPaise).toBe(single.ownerNetPaise);
  });

  it('formats currency with Indian digit grouping', () => {
    expect(formatInrFromPaise(12000000)).toBe('₹1,20,000');
    expect(formatInrFromPaise(134400)).toBe('₹1,344');
    expect(formatInrFromPaise(0)).toBe('₹0');
  });
});

describe('December portfolio checkpoints & duplicate/overpayment safeguards', () => {
  it('matches both December checkpoints and pending ₹1,344 manager earnings', () => {
    const initial = createInitialDemoState();
    const decBefore = getRentPeriodSummary(initial, '2026-12');

    expect(decBefore.rentDuePaise).toBe(8500000); // ₹85,000
    expect(decBefore.collectedPaise).toBe(5700000); // ₹57,000
    expect(decBefore.feePaise).toBe(456000); // ₹4,560
    expect(decBefore.managerSharePaise).toBe(273600); // ₹2,736
    expect(decBefore.platformSharePaise).toBe(182400); // ₹1,824
    expect(decBefore.ownerNetPaise).toBe(5244000); // ₹52,440

    const colResult = recordRentCollection(initial, {
      propertyId: 'prop-indira',
      periodId: '2026-12',
      amountPaise: 2800000, // ₹28,000
      collectionDate: '2026-12-12',
      reference: 'UPI-DEC-INDIRA',
      actorId: 'user-mgr-anika',
      submissionToken: 'tok-indira-1',
    });

    expect(colResult.ok).toBe(true);
    if (!colResult.ok) return;

    const decAfter = getRentPeriodSummary(colResult.state, '2026-12');
    expect(decAfter.rentDuePaise).toBe(8500000);
    expect(decAfter.collectedPaise).toBe(8500000); // ₹85,000
    expect(decAfter.feePaise).toBe(680000); // ₹6,800
    expect(decAfter.managerSharePaise).toBe(408000); // ₹4,080
    expect(decAfter.platformSharePaise).toBe(272000); // ₹2,720
    expect(decAfter.ownerNetPaise).toBe(7820000); // ₹78,200

    const mgrEarnings = getManagerEarningsSummary(colResult.state, 'user-mgr-anika', '2026-12');
    expect(mgrEarnings.pendingPaise).toBe(134400); // ₹1,344 pending
  });

  it('supports partial collection, rejects overpayment, and blocks duplicate submissions', () => {
    const initial = createInitialDemoState();
    const part1 = recordRentCollection(initial, {
      propertyId: 'prop-indira',
      periodId: '2026-12',
      amountPaise: 1400000, // ₹14,000
      collectionDate: '2026-12-12',
      reference: 'PART-1',
      actorId: 'user-mgr-anika',
      submissionToken: 'tok-part-1',
    });
    expect(part1.ok).toBe(true);
    if (!part1.ok) return;

    // Duplicate token rejected
    const dup = recordRentCollection(part1.state, {
      propertyId: 'prop-indira',
      periodId: '2026-12',
      amountPaise: 1400000,
      collectionDate: '2026-12-12',
      reference: 'PART-1-DUP',
      actorId: 'user-mgr-anika',
      submissionToken: 'tok-part-1',
    });
    expect(dup.ok).toBe(false);

    // Overpayment rejected (> remaining ₹14,000)
    const overpay = recordRentCollection(part1.state, {
      propertyId: 'prop-indira',
      periodId: '2026-12',
      amountPaise: 1500000,
      collectionDate: '2026-12-12',
      reference: 'OVERPAY',
      actorId: 'user-mgr-anika',
      submissionToken: 'tok-over',
    });
    expect(overpay.ok).toBe(false);

    // Remaining exact ₹14,000 succeeds
    const part2 = recordRentCollection(part1.state, {
      propertyId: 'prop-indira',
      periodId: '2026-12',
      amountPaise: 1400000,
      collectionDate: '2026-12-12',
      reference: 'PART-2',
      actorId: 'user-mgr-anika',
      submissionToken: 'tok-part-2',
    });
    expect(part2.ok).toBe(true);
    if (!part2.ok) return;

    const decAfter = getRentPeriodSummary(part2.state, '2026-12');
    expect(decAfter.collectedPaise).toBe(8500000);
    expect(decAfter.managerSharePaise).toBe(408000);
  });
});

describe('Repair workflow transitions & alternate vendor verification', () => {
  it('blocks starting unapproved repair, blocks double approval, and reflects chosen vendor in invoice', () => {
    const initial = createInitialDemoState();

    // Cannot start before approval
    const prematureStart = startApprovedRepair(initial, {
      repairId: 'rep-gomti-basin',
      actorId: 'user-mgr-anika',
    });
    expect(prematureStart.ok).toBe(false);

    // Choose alternate vendor Awaadh Repairs (₹29,500)
    const approved = approveRepairQuote(initial, {
      repairId: 'rep-gomti-basin',
      quoteId: 'quote-awaadh',
      actorId: 'user-owner-rohan',
    });
    expect(approved.ok).toBe(true);
    if (!approved.ok) return;

    // Duplicate approval rejected
    const secondApprove = approveRepairQuote(approved.state, {
      repairId: 'rep-gomti-basin',
      quoteId: 'quote-gomti',
      actorId: 'user-owner-rohan',
    });
    expect(secondApprove.ok).toBe(false);

    const started = startApprovedRepair(approved.state, {
      repairId: 'rep-gomti-basin',
      actorId: 'user-mgr-anika',
    });
    expect(started.ok).toBe(true);
    if (!started.ok) return;

    const completed = publishRepairCompletion(started.state, {
      repairId: 'rep-gomti-basin',
      completionNote: 'Replaced sink trap and pressure tested cleanly.',
      afterPhoto: {
        id: 'after-1',
        label: 'Generated sample photo — After repair',
        url: '/assets/basin-after.jpg',
        caption: 'Dry trap',
        isGeneratedSample: true,
        storageKind: 'bundled',
        uploadedAtIso: '2026-12-12T08:00:00.000Z',
      },
      actorId: 'user-mgr-anika',
    });
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;

    const repair = completed.state.repairs.find((r) => r.id === 'rep-gomti-basin')!;
    const invoice = completed.state.documents.find((d) => d.id === repair.invoiceId)!;
    expect(invoice.vendorName).toBe('Awaadh Repairs');
    expect(invoice.amountPaise).toBe(2950000);
  });

  it('tracks revision requests and manager resubmission', () => {
    const initial = createInitialDemoState();
    const rev = requestRepairRevision(initial, {
      repairId: 'rep-gomti-basin',
      reason: 'Confirm braided pipe included.',
      actorId: 'user-owner-rohan',
    });
    expect(rev.ok).toBe(true);
    if (!rev.ok) return;
    expect(rev.state.repairs.find((r) => r.id === 'rep-gomti-basin')?.revisionReason).toBe(
      'Confirm braided pipe included.',
    );

    const reshared = shareRepairQuotesWithOwner(rev.state, {
      repairId: 'rep-gomti-basin',
      actorId: 'user-mgr-anika',
    });
    expect(reshared.ok).toBe(true);
    if (!reshared.ok) return;
    expect(reshared.state.repairs.find((r) => r.id === 'rep-gomti-basin')?.status).toBe(
      'awaiting_approval',
    );
  });
});

describe('Admin assignments, Vendor preview isolation, storage recovery, and PDF export', () => {
  it('assigns Sushant Courtyard to Anika Mehta and writes audit event', () => {
    const initial = createInitialDemoState();
    const res = assignManagerToProperty(initial, {
      propertyId: 'prop-sushant',
      managerId: 'user-mgr-anika',
      actorId: 'user-admin-meera',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.state.properties.find((p) => p.id === 'prop-sushant')?.managerId).toBe(
      'user-mgr-anika',
    );
    expect(res.state.auditEvents[0]?.category).toBe('assignment');
  });

  it('submits Vendor preview quote without modifying Gomti Residence 3 quotes', () => {
    const initial = createInitialDemoState();
    const res = submitVendorPreviewQuote(initial, {
      requestId: 'vreq-mahanagar-switch',
      amountPaise: 590000,
      scope: 'Inspect MCB panel and fit 32A isolator.',
      availabilityIst: '14 Dec 2026, 11:30 AM IST',
      warrantyDays: 90,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.state.vendorPreview.quotes.length).toBe(initial.vendorPreview.quotes.length + 1);
    expect(res.state.repairs.find((r) => r.id === 'rep-gomti-basin')?.quotes.length).toBe(3);
  });

  it('recovers gracefully from invalid or outdated localStorage snapshots', () => {
    window.localStorage.setItem(DEMO_STORAGE_KEY, '{"schemaVersion": 999}');
    const loaded = loadDemoStateFromStorage(window.localStorage);
    expect(loaded.recoveredFromInvalid).toBe(true);
    expect(loaded.state.properties.length).toBe(4);
  });

  it('builds a valid PDF blob for sample documents', async () => {
    const initial = createInitialDemoState();
    const doc = initial.documents[0]!;
    const blob = buildSampleDocumentPdfBlob(doc, 'Gomti Residence');
    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(300);
  });
});
