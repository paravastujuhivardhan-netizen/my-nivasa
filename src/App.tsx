import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DemoStoreProvider } from './state/DemoStoreContext';
import { HomePage } from './pages/public/HomePage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { PricingPage } from './pages/public/PricingPage';
import { PortalsPage } from './pages/public/PortalsPage';

const OwnerOverviewPage = lazy(() =>
  import('./pages/owner/OwnerOverviewPage').then((m) => ({ default: m.OwnerOverviewPage })),
);
const OwnerPropertiesPage = lazy(() =>
  import('./pages/owner/OwnerPropertiesPage').then((m) => ({ default: m.OwnerPropertiesPage })),
);
const OwnerRentPage = lazy(() =>
  import('./pages/owner/OwnerRentPage').then((m) => ({ default: m.OwnerRentPage })),
);
const OwnerRepairsPage = lazy(() =>
  import('./pages/owner/OwnerRepairsPage').then((m) => ({ default: m.OwnerRepairsPage })),
);
const OwnerInspectionsPage = lazy(() =>
  import('./pages/owner/OwnerInspectionsPage').then((m) => ({ default: m.OwnerInspectionsPage })),
);
const OwnerDocumentsPage = lazy(() =>
  import('./pages/owner/OwnerDocumentsPage').then((m) => ({ default: m.OwnerDocumentsPage })),
);

const ManagerOverviewPage = lazy(() =>
  import('./pages/manager/ManagerOverviewPage').then((m) => ({ default: m.ManagerOverviewPage })),
);
const ManagerRentPage = lazy(() =>
  import('./pages/manager/ManagerRentPage').then((m) => ({ default: m.ManagerRentPage })),
);
const ManagerRepairsPage = lazy(() =>
  import('./pages/manager/ManagerRepairsPage').then((m) => ({ default: m.ManagerRepairsPage })),
);
const ManagerInspectionsPage = lazy(() =>
  import('./pages/manager/ManagerInspectionsPage').then((m) => ({
    default: m.ManagerInspectionsPage,
  })),
);
const ManagerEarningsPage = lazy(() =>
  import('./pages/manager/ManagerEarningsPage').then((m) => ({ default: m.ManagerEarningsPage })),
);
const ManagerDocumentsPage = lazy(() =>
  import('./pages/manager/ManagerDocumentsPage').then((m) => ({ default: m.ManagerDocumentsPage })),
);

const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })),
);
const AdminVerificationPage = lazy(() =>
  import('./pages/admin/AdminVerificationPage').then((m) => ({
    default: m.AdminVerificationPage,
  })),
);
const AdminAssignmentsPage = lazy(() =>
  import('./pages/admin/AdminAssignmentsPage').then((m) => ({ default: m.AdminAssignmentsPage })),
);
const AdminTransactionsPage = lazy(() =>
  import('./pages/admin/AdminTransactionsPage').then((m) => ({
    default: m.AdminTransactionsPage,
  })),
);
const AdminAuditPage = lazy(() =>
  import('./pages/admin/AdminAuditPage').then((m) => ({ default: m.AdminAuditPage })),
);

const VendorOverviewPage = lazy(() =>
  import('./pages/vendor/VendorOverviewPage').then((m) => ({ default: m.VendorOverviewPage })),
);
const VendorRequestsPage = lazy(() =>
  import('./pages/vendor/VendorRequestsPage').then((m) => ({ default: m.VendorRequestsPage })),
);
const VendorQuotationsPage = lazy(() =>
  import('./pages/vendor/VendorQuotationsPage').then((m) => ({ default: m.VendorQuotationsPage })),
);
const VendorWorkOrdersPage = lazy(() =>
  import('./pages/vendor/VendorWorkOrdersPage').then((m) => ({ default: m.VendorWorkOrdersPage })),
);
const VendorInvoicesPage = lazy(() =>
  import('./pages/vendor/VendorInvoicesPage').then((m) => ({ default: m.VendorInvoicesPage })),
);
const VendorProfilePage = lazy(() =>
  import('./pages/vendor/VendorProfilePage').then((m) => ({ default: m.VendorProfilePage })),
);

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] text-[#10263B] text-sm font-medium">
      Loading My Nivasa workspace…
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        {/* Public Website */}
        <Route path="/" element={<HomePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/portals" element={<PortalsPage />} />

        {/* Owner Portal */}
        <Route path="/owner" element={<OwnerOverviewPage />} />
        <Route path="/owner/properties" element={<OwnerPropertiesPage />} />
        <Route path="/owner/rent" element={<OwnerRentPage />} />
        <Route path="/owner/repairs" element={<OwnerRepairsPage />} />
        <Route path="/owner/inspections" element={<OwnerInspectionsPage />} />
        <Route path="/owner/documents" element={<OwnerDocumentsPage />} />

        {/* Manager Portal */}
        <Route path="/manager" element={<ManagerOverviewPage />} />
        <Route path="/manager/rent" element={<ManagerRentPage />} />
        <Route path="/manager/repairs" element={<ManagerRepairsPage />} />
        <Route path="/manager/inspections" element={<ManagerInspectionsPage />} />
        <Route path="/manager/earnings" element={<ManagerEarningsPage />} />
        <Route path="/manager/documents" element={<ManagerDocumentsPage />} />

        {/* Admin Portal */}
        <Route path="/admin" element={<AdminOverviewPage />} />
        <Route path="/admin/verification" element={<AdminVerificationPage />} />
        <Route path="/admin/assignments" element={<AdminAssignmentsPage />} />
        <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
        <Route path="/admin/audit" element={<AdminAuditPage />} />

        {/* Maintenance Vendor Portal (Future Expansion) */}
        <Route path="/vendor" element={<VendorOverviewPage />} />
        <Route path="/vendor/requests" element={<VendorRequestsPage />} />
        <Route path="/vendor/quotations" element={<VendorQuotationsPage />} />
        <Route path="/vendor/work-orders" element={<VendorWorkOrdersPage />} />
        <Route path="/vendor/invoices" element={<VendorInvoicesPage />} />
        <Route path="/vendor/profile" element={<VendorProfilePage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <DemoStoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </DemoStoreProvider>
  );
}
