import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../../App';
import { DEMO_STORAGE_KEY } from '../seed';
import { DemoStoreProvider } from '../../state/DemoStoreContext';

function renderAt(initialRoute: string) {
  return render(
    <DemoStoreProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </DemoStoreProvider>,
  );
}

describe('My Nivasa connected UI workflows', () => {
  beforeAll(async () => {
    // Pre-warm lazy route chunks in Vitest so Suspense resolves immediately
    await Promise.all([
      import('../../pages/owner/OwnerOverviewPage'),
      import('../../pages/owner/OwnerPropertiesPage'),
      import('../../pages/owner/OwnerRentPage'),
      import('../../pages/owner/OwnerRepairsPage'),
      import('../../pages/owner/OwnerInspectionsPage'),
      import('../../pages/owner/OwnerDocumentsPage'),
      import('../../pages/manager/ManagerOverviewPage'),
      import('../../pages/manager/ManagerRentPage'),
      import('../../pages/manager/ManagerRepairsPage'),
      import('../../pages/manager/ManagerInspectionsPage'),
      import('../../pages/manager/ManagerEarningsPage'),
      import('../../pages/manager/ManagerDocumentsPage'),
      import('../../pages/admin/AdminOverviewPage'),
      import('../../pages/admin/AdminVerificationPage'),
      import('../../pages/admin/AdminAssignmentsPage'),
      import('../../pages/admin/AdminTransactionsPage'),
      import('../../pages/admin/AdminAuditPage'),
      import('../../pages/vendor/VendorOverviewPage'),
      import('../../pages/vendor/VendorRequestsPage'),
      import('../../pages/vendor/VendorQuotationsPage'),
      import('../../pages/vendor/VendorWorkOrdersPage'),
      import('../../pages/vendor/VendorInvoicesPage'),
      import('../../pages/vendor/VendorProfilePage'),
    ]);
  }, 30000);

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('1. Public Home renders live preview and links cleanly to all portals and sample repair', async () => {
    renderAt('/');

    expect(
      screen.getByRole('heading', { name: /Manage your property from anywhere\./i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('My Nivasa').length).toBeGreaterThan(0);
    expect(screen.getByText(/3 occupied • 1 vacant/i)).toBeInTheDocument();
    expect(screen.getByText('₹57,000')).toBeInTheDocument();
    expect(screen.getByText(/1 approval needed/i)).toBeInTheDocument();

    const workspaceSection = screen
      .getByRole('heading', { name: /Choose your workspace/i })
      .closest('section')!;
    const ws = within(workspaceSection);
    expect(ws.getByRole('link', { name: 'Owner Dashboard' })).toHaveAttribute('href', '/owner');
    expect(ws.getByRole('link', { name: 'Manager Dashboard' })).toHaveAttribute('href', '/manager');
    expect(ws.getByRole('link', { name: 'Admin Dashboard' })).toHaveAttribute('href', '/admin');
    expect(
      ws.getByRole('link', { name: 'Maintenance Vendor Portal (Future Expansion)' }),
    ).toHaveAttribute('href', '/vendor');
    expect(ws.getByText(/Future Expansion/i)).toBeInTheDocument();
    // Simplified portal cards omit long description paragraphs
    expect(ws.queryByText(/Track Lucknow homes from Toronto/i)).not.toBeInTheDocument();
    // All six verbatim service descriptions remain intact
    expect(
      screen.getByText(
        'Verified tenant KYC, lease expiry alerts, security deposits, and clear occupied or vacant status for every property.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Leases, inspection reports, payout statements, and sample repair invoices organized by property and ready to download.',
      ),
    ).toBeInTheDocument();

    const followBtn = screen.getByRole('link', { name: /Follow a sample repair/i });
    expect(followBtn).toHaveAttribute('href', '/owner/repairs?repair=rep-gomti-basin#quotes');
    fireEvent.click(followBtn);

    expect(
      await screen.findByRole('heading', { name: /Leak beneath the bathroom basin/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('₹29,500')).toBeInTheDocument();
    expect(screen.getByText('₹34,500')).toBeInTheDocument();
    expect(screen.getByText('₹42,000')).toBeInTheDocument();
  });

  it('2. Signature repair: Owner approves Gomti Home Care ₹34,500 -> Manager starts & publishes -> persists across reload', async () => {
    const view1 = renderAt('/owner/repairs?repair=rep-gomti-basin#quotes');

    const selectApproveBtn = await screen.findByRole('button', {
      name: /Select & Approve ₹34,500/i,
    });
    fireEvent.click(selectApproveBtn);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Gomti Home Care')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /^Approve ₹34,500$/i }));

    expect(await screen.findByText(/Approved Terms Locked/i)).toBeInTheDocument();
    view1.unmount();

    const view2 = renderAt('/manager/repairs?repair=rep-gomti-basin');
    const startBtn = await screen.findByRole('button', { name: /Start approved work/i });
    fireEvent.click(startBtn);

    const publishOpenBtn = await screen.findByRole('button', {
      name: /Publish completion & invoice/i,
    });
    fireEvent.click(publishOpenBtn);

    const compDialog = await screen.findByRole('dialog');
    expect(within(compDialog).getAllByText(/Gomti Home Care/i).length).toBeGreaterThan(0);
    fireEvent.click(within(compDialog).getByRole('button', { name: /Publish proof & invoice/i }));

    expect(await screen.findByText(/Proof and sample invoice are published/i)).toBeInTheDocument();
    view2.unmount();

    expect(window.localStorage.getItem(DEMO_STORAGE_KEY)).toBeTruthy();
    renderAt('/owner/repairs?repair=rep-gomti-basin');

    expect(await screen.findByText(/Photo Evidence \(Before & After\)/i)).toBeInTheDocument();
    expect(screen.getByText(/After Repair/i)).toBeInTheDocument();
    expect(screen.getByText(/Gomti Home Care • ₹34,500/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Preview Invoice/i })).toBeInTheDocument();
  });

  it('3 & 4. Rent collection partial/overpayment/Indira Heights + Manager Earnings Ledger filters & empty state', async () => {
    const view1 = renderAt('/manager/rent');
    const recordBtn = await screen.findByRole('button', { name: /Record rent/i });
    fireEvent.click(recordBtn);

    const dialog = await screen.findByRole('dialog');
    const amtInput = within(dialog).getByLabelText(/Amount Received/i);
    fireEvent.change(amtInput, { target: { value: '30000' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Confirm & record rent/i }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/Overpayment rejected/i);

    fireEvent.change(amtInput, { target: { value: '28000' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Confirm & record rent/i }));

    expect(await screen.findByText(/Recorded ₹28,000 for Indira Heights/i)).toBeInTheDocument();
    view1.unmount();

    const view2 = renderAt('/manager/earnings');
    expect(await screen.findByText('₹4,080')).toBeInTheDocument();
    expect(screen.getAllByText('₹1,344').length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText(/Property/i), { target: { value: 'prop-hazratganj' } });
    fireEvent.change(screen.getByLabelText(/Payout Status/i), { target: { value: 'pending' } });
    expect(await screen.findByText(/No matching commission entries/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect(screen.getAllByText('Gomti Residence').length).toBeGreaterThan(0);
    view2.unmount();

    renderAt('/admin');
    expect(await screen.findByText('₹6,800')).toBeInTheDocument();
    expect(screen.getByText('₹4,080')).toBeInTheDocument();
    expect(screen.getByText('₹2,720')).toBeInTheDocument();
    expect(screen.getByText('₹78,200')).toBeInTheDocument();
  });

  it('5, 6 & 7. Admin assignment, Vendor preview isolation, Verification, and Reset sample data', async () => {
    const view1 = renderAt('/admin/assignments');
    expect(await screen.findByText('Sushant Courtyard')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm assignment/i }));
    expect(await screen.findByText(/Assigned Sushant Courtyard to Anika Mehta/i)).toBeInTheDocument();
    view1.unmount();

    const view2 = renderAt('/owner/properties');
    expect(await screen.findByText('Sushant Courtyard')).toBeInTheDocument();
    expect(screen.queryByText(/Assignment pending/i)).not.toBeInTheDocument();
    view2.unmount();

    const viewVerif = renderAt('/admin/verification');
    const verifyBtns = await screen.findAllByRole('button', { name: /Verify & activate/i });
    fireEvent.click(verifyBtns[0]!);
    expect(await screen.findByText(/verified and added to the active directory/i)).toBeInTheDocument();
    viewVerif.unmount();

    const view3 = renderAt('/vendor/requests');
    const draftBtn = await screen.findByRole('button', { name: /Draft & submit quote/i });
    fireEvent.click(draftBtn);
    const vModal = await screen.findByRole('dialog');
    fireEvent.click(within(vModal).getByRole('button', { name: /Review quote/i }));
    fireEvent.click(within(vModal).getByRole('button', { name: /Submit quote/i }));
    expect(await screen.findByText(/Submitted preview quote/i)).toBeInTheDocument();
    view3.unmount();

    const view4 = renderAt('/owner/repairs?repair=rep-gomti-basin#quotes');
    expect(await screen.findByText(/Comparable Vendor Quotes \(3\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Reset sample data$/i }));
    const resetDialog = await screen.findByRole('dialog');
    fireEvent.click(within(resetDialog).getByRole('button', { name: /Confirm reset/i }));
    view4.unmount();

    renderAt('/owner/properties');
    expect(await screen.findByText(/Assignment pending/i)).toBeInTheDocument();
  });

  it('renders Pricing calculator and all remaining public and portal routes cleanly', async () => {
    const routes: Array<[string, RegExp]> = [
      ['/how-it-works', /Every rupee and every repair follows one transparent chain/i],
      ['/services', /Full-cycle residential oversight built around proof/i],
      ['/pricing', /8% of rent actually collected/i],
      ['/portals', /Switch roles anytime across the Lucknow workspace/i],
      ['/owner', /Owner Overview/i],
      ['/owner/rent', /Rent & Payouts/i],
      ['/owner/inspections', /Q4 Quarterly Property Walkthrough/i],
      ['/owner/documents', /Documents Vault/i],
      ['/manager', /Manager Overview/i],
      ['/manager/inspections', /Inspections & Reports/i],
      ['/manager/documents', /Documents & Updates/i],
      ['/admin/transactions', /Transactions & Fee Splits/i],
      ['/admin/audit', /Audit Trail/i],
      ['/vendor', /Vendor Portal Overview/i],
      ['/vendor/quotations', /Quotations \(Future Expansion\)/i],
      ['/vendor/work-orders', /Work Orders \(Future Expansion\)/i],
      ['/vendor/invoices', /Vendor Invoices \(Future Expansion\)/i],
      ['/vendor/profile', /Business Profile \(Future Expansion\)/i],
    ];

    for (const [route, headingMatch] of routes) {
      const v = renderAt(route);
      expect(await screen.findByRole('heading', { name: headingMatch })).toBeInTheDocument();
      v.unmount();
      cleanup();
    }

    renderAt('/pricing');
    const calcInput = await screen.findByLabelText(/Monthly Rent Collected \(INR\)/i);
    fireEvent.change(calcInput, { target: { value: '50000' } });
    expect(await screen.findByText('₹4,000')).toBeInTheDocument();
    expect(screen.getByText('₹46,000')).toBeInTheDocument();
  }, 20000);
});
