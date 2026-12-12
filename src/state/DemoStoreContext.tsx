import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  addOrUpdateInspectionFinding,
  addOwnerProperty,
  addRepairProgressUpdate,
  addRepairQuote,
  advanceCollectionPayoutStatus,
  approveRepairQuote,
  assignManagerToProperty,
  createRepairRequest,
  postVendorWorkOrderUpdate,
  publishInspectionReport,
  publishRepairCompletion,
  recordRentCollection,
  requestRepairRevision,
  scheduleInspection,
  shareRepairQuotesWithOwner,
  startApprovedRepair,
  submitVendorPreviewQuote,
  submitVendorWorkOrderInvoice,
  updatePropertyTenancy,
  updateVerificationApplication,
  type ActionResult,
} from '../domain/actions';
import { createInitialDemoState } from '../domain/seed';
import {
  clearDemoStateStorage,
  loadDemoStateFromStorage,
  saveDemoStateToStorage,
} from '../domain/storage';
import type { DemoState } from '../domain/types';

interface FeedbackBanner {
  type: 'success' | 'error' | 'info';
  text: string;
}

interface DemoStoreContextValue {
  state: DemoState;
  feedback: FeedbackBanner | null;
  clearFeedback: () => void;
  setFeedback: (banner: FeedbackBanner | null) => void;
  resetDemoData: () => void;
  dispatchAction: (fn: (prev: DemoState) => ActionResult) => ActionResult;
  actions: {
    recordRentCollection: (input: Parameters<typeof recordRentCollection>[1]) => ActionResult;
    approveRepairQuote: (input: Parameters<typeof approveRepairQuote>[1]) => ActionResult;
    requestRepairRevision: (input: Parameters<typeof requestRepairRevision>[1]) => ActionResult;
    createRepairRequest: (input: Parameters<typeof createRepairRequest>[1]) => ActionResult;
    addRepairQuote: (input: Parameters<typeof addRepairQuote>[1]) => ActionResult;
    shareRepairQuotesWithOwner: (
      input: Parameters<typeof shareRepairQuotesWithOwner>[1],
    ) => ActionResult;
    startApprovedRepair: (input: Parameters<typeof startApprovedRepair>[1]) => ActionResult;
    addRepairProgressUpdate: (input: Parameters<typeof addRepairProgressUpdate>[1]) => ActionResult;
    publishRepairCompletion: (input: Parameters<typeof publishRepairCompletion>[1]) => ActionResult;
    addOwnerProperty: (input: Parameters<typeof addOwnerProperty>[1]) => ActionResult;
    updatePropertyTenancy: (input: Parameters<typeof updatePropertyTenancy>[1]) => ActionResult;
    assignManagerToProperty: (input: Parameters<typeof assignManagerToProperty>[1]) => ActionResult;
    updateVerificationApplication: (
      input: Parameters<typeof updateVerificationApplication>[1],
    ) => ActionResult;
    scheduleInspection: (input: Parameters<typeof scheduleInspection>[1]) => ActionResult;
    addOrUpdateInspectionFinding: (
      input: Parameters<typeof addOrUpdateInspectionFinding>[1],
    ) => ActionResult;
    publishInspectionReport: (
      input: Parameters<typeof publishInspectionReport>[1],
    ) => ActionResult;
    advanceCollectionPayoutStatus: (
      input: Parameters<typeof advanceCollectionPayoutStatus>[1],
    ) => ActionResult;
    submitVendorPreviewQuote: (
      input: Parameters<typeof submitVendorPreviewQuote>[1],
    ) => ActionResult;
    postVendorWorkOrderUpdate: (
      input: Parameters<typeof postVendorWorkOrderUpdate>[1],
    ) => ActionResult;
    submitVendorWorkOrderInvoice: (
      input: Parameters<typeof submitVendorWorkOrderInvoice>[1],
    ) => ActionResult;
  };
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [initialBoot] = useState(() => loadDemoStateFromStorage());
  const [state, setState] = useState<DemoState>(initialBoot.state);
  const stateRef = useRef<DemoState>(initialBoot.state);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(() =>
    initialBoot.recoveredFromInvalid
      ? {
          type: 'info',
          text: 'Previous stored session was outdated or invalid and has been restored cleanly to sample data.',
        }
      : null,
  );

  useEffect(() => {
    stateRef.current = state;
    saveDemoStateToStorage(state);
  }, [state]);

  const clearFeedback = useCallback(() => setFeedback(null), []);

  const dispatchAction = useCallback((fn: (prev: DemoState) => ActionResult): ActionResult => {
    const outcome = fn(stateRef.current);
    if (outcome.ok) {
      stateRef.current = outcome.state;
      saveDemoStateToStorage(outcome.state);
      setState(outcome.state);
      setFeedback({ type: 'success', text: outcome.message });
    } else {
      setFeedback({ type: 'error', text: outcome.error });
    }
    return outcome;
  }, []);

  const resetDemoData = useCallback(() => {
    clearDemoStateStorage();
    const fresh = createInitialDemoState();
    stateRef.current = fresh;
    saveDemoStateToStorage(fresh);
    setState(fresh);
    setFeedback({
      type: 'info',
      text: 'Sample data reset to initial December portfolio, awaiting-approval repair, and vendor preview.',
    });
  }, []);

  const actions: DemoStoreContextValue['actions'] = {
    recordRentCollection: (input) => dispatchAction((prev) => recordRentCollection(prev, input)),
    approveRepairQuote: (input) => dispatchAction((prev) => approveRepairQuote(prev, input)),
    requestRepairRevision: (input) => dispatchAction((prev) => requestRepairRevision(prev, input)),
    createRepairRequest: (input) => dispatchAction((prev) => createRepairRequest(prev, input)),
    addRepairQuote: (input) => dispatchAction((prev) => addRepairQuote(prev, input)),
    shareRepairQuotesWithOwner: (input) =>
      dispatchAction((prev) => shareRepairQuotesWithOwner(prev, input)),
    startApprovedRepair: (input) => dispatchAction((prev) => startApprovedRepair(prev, input)),
    addRepairProgressUpdate: (input) =>
      dispatchAction((prev) => addRepairProgressUpdate(prev, input)),
    publishRepairCompletion: (input) =>
      dispatchAction((prev) => publishRepairCompletion(prev, input)),
    addOwnerProperty: (input) => dispatchAction((prev) => addOwnerProperty(prev, input)),
    updatePropertyTenancy: (input) => dispatchAction((prev) => updatePropertyTenancy(prev, input)),
    assignManagerToProperty: (input) =>
      dispatchAction((prev) => assignManagerToProperty(prev, input)),
    updateVerificationApplication: (input) =>
      dispatchAction((prev) => updateVerificationApplication(prev, input)),
    scheduleInspection: (input) => dispatchAction((prev) => scheduleInspection(prev, input)),
    addOrUpdateInspectionFinding: (input) =>
      dispatchAction((prev) => addOrUpdateInspectionFinding(prev, input)),
    publishInspectionReport: (input) =>
      dispatchAction((prev) => publishInspectionReport(prev, input)),
    advanceCollectionPayoutStatus: (input) =>
      dispatchAction((prev) => advanceCollectionPayoutStatus(prev, input)),
    submitVendorPreviewQuote: (input) =>
      dispatchAction((prev) => submitVendorPreviewQuote(prev, input)),
    postVendorWorkOrderUpdate: (input) =>
      dispatchAction((prev) => postVendorWorkOrderUpdate(prev, input)),
    submitVendorWorkOrderInvoice: (input) =>
      dispatchAction((prev) => submitVendorWorkOrderInvoice(prev, input)),
  };

  return (
    <DemoStoreContext.Provider
      value={{
        state,
        feedback,
        clearFeedback,
        setFeedback,
        resetDemoData,
        dispatchAction,
        actions,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error('useDemoStore must be used inside DemoStoreProvider');
  }
  return ctx;
}
