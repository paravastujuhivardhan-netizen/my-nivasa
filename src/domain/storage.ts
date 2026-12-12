import { createInitialDemoState, DEMO_STATE_VERSION, DEMO_STORAGE_KEY } from './seed';
import type { DemoState } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates and loads persisted demo state, falling back cleanly to a fresh seed
 * whenever stored data is missing, corrupt, from an older schema, or missing required collections.
 */
export function loadDemoStateFromStorage(storage: Storage | undefined = getSafeStorage()): {
  state: DemoState;
  recoveredFromInvalid: boolean;
} {
  if (!storage) {
    return { state: createInitialDemoState(), recoveredFromInvalid: false };
  }

  try {
    const raw = storage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return { state: createInitialDemoState(), recoveredFromInvalid: false };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDemoState(parsed)) {
      storage.removeItem(DEMO_STORAGE_KEY);
      return { state: createInitialDemoState(), recoveredFromInvalid: true };
    }
    return { state: parsed, recoveredFromInvalid: false };
  } catch {
    try {
      storage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup error
    }
    return { state: createInitialDemoState(), recoveredFromInvalid: true };
  }
}

export function saveDemoStateToStorage(
  state: DemoState,
  storage: Storage | undefined = getSafeStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearDemoStateStorage(storage: Storage | undefined = getSafeStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function isValidDemoState(candidate: unknown): candidate is DemoState {
  if (!isRecord(candidate)) return false;
  if (candidate.schemaVersion !== DEMO_STATE_VERSION) return false;
  if (typeof candidate.activePeriodId !== 'string') return false;
  if (!Array.isArray(candidate.properties) || candidate.properties.length === 0) return false;
  if (!Array.isArray(candidate.users) || candidate.users.length === 0) return false;
  if (!Array.isArray(candidate.rentPeriods) || candidate.rentPeriods.length === 0) return false;
  if (!Array.isArray(candidate.rentExpectations)) return false;
  if (!Array.isArray(candidate.collections)) return false;
  if (!Array.isArray(candidate.repairs)) return false;
  if (!Array.isArray(candidate.inspections)) return false;
  if (!Array.isArray(candidate.documents)) return false;
  if (!Array.isArray(candidate.verificationApplications)) return false;
  if (!Array.isArray(candidate.auditEvents)) return false;
  if (!isRecord(candidate.vendorPreview)) return false;
  if (!Array.isArray(candidate.vendorPreview.requests)) return false;
  if (!Array.isArray(candidate.vendorPreview.quotes)) return false;
  if (!Array.isArray(candidate.vendorPreview.workOrders)) return false;
  if (!Array.isArray(candidate.vendorPreview.invoices)) return false;
  return true;
}

function getSafeStorage(): Storage | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
