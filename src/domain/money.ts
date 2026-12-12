import type { CollectionRecord } from './types';

export const MANAGEMENT_FEE_RATE_BPS = 800; // 8.00%
export const MANAGER_SHARE_OF_FEE_PERCENT = 60; // 60% of the management fee

export interface FeeSplit {
  collectedPaise: number;
  feePaise: number;
  managerSharePaise: number;
  platformSharePaise: number;
  ownerNetPaise: number;
}

/**
 * Pure integer-paise calculation for the 8% management fee and 60/40 split.
 * - Apply 8% to actual collected paise, rounded to nearest paise.
 * - Round 60% of the fee to calculate manager share.
 * - Platform share is the exact fee remainder so manager + platform === fee.
 * - Owner net after fee is collected - fee.
 */
export function calculateRentFeeSplit(collectedPaise: number): FeeSplit {
  if (!Number.isFinite(collectedPaise) || collectedPaise < 0) {
    throw new Error('Collected amount must be a non-negative finite number of paise.');
  }
  const roundedCollected = Math.round(collectedPaise);
  const feePaise = Math.round((roundedCollected * 8) / 100);
  const managerSharePaise = Math.round((feePaise * MANAGER_SHARE_OF_FEE_PERCENT) / 100);
  const platformSharePaise = feePaise - managerSharePaise;
  const ownerNetPaise = roundedCollected - feePaise;

  return {
    collectedPaise: roundedCollected,
    feePaise,
    managerSharePaise,
    platformSharePaise,
    ownerNetPaise,
  };
}

/**
 * Incremental fee split for partial/installment rent collections on a property + period.
 * Computes the delta between cumulative rounded fees/shares before and after the new payment,
 * guaranteeing that paying in any sequence of installments sums to the exact same total
 * as collecting once.
 */
export function calculateIncrementalFeeSplit(
  previouslyCollectedPaise: number,
  newPaymentPaise: number,
): FeeSplit {
  if (!Number.isFinite(previouslyCollectedPaise) || previouslyCollectedPaise < 0) {
    throw new Error('Previous collected amount must be non-negative.');
  }
  if (!Number.isFinite(newPaymentPaise) || newPaymentPaise <= 0) {
    throw new Error('Payment amount must be greater than zero.');
  }

  const prev = calculateRentFeeSplit(previouslyCollectedPaise);
  const next = calculateRentFeeSplit(previouslyCollectedPaise + Math.round(newPaymentPaise));

  const feePaise = next.feePaise - prev.feePaise;
  const managerSharePaise = next.managerSharePaise - prev.managerSharePaise;
  const platformSharePaise = next.platformSharePaise - prev.platformSharePaise;
  const collectedPaise = next.collectedPaise - prev.collectedPaise;
  const ownerNetPaise = collectedPaise - feePaise;

  return {
    collectedPaise,
    feePaise,
    managerSharePaise,
    platformSharePaise,
    ownerNetPaise,
  };
}

export function sumCollectionFinancials(collections: CollectionRecord[]): FeeSplit {
  return collections.reduce<FeeSplit>(
    (acc, item) => ({
      collectedPaise: acc.collectedPaise + item.amountPaise,
      feePaise: acc.feePaise + item.feePaise,
      managerSharePaise: acc.managerSharePaise + item.managerSharePaise,
      platformSharePaise: acc.platformSharePaise + item.platformSharePaise,
      ownerNetPaise: acc.ownerNetPaise + item.ownerNetPaise,
    }),
    {
      collectedPaise: 0,
      feePaise: 0,
      managerSharePaise: 0,
      platformSharePaise: 0,
      ownerNetPaise: 0,
    },
  );
}
