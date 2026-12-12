export type UserRole = 'owner' | 'manager' | 'admin' | 'vendor';

export type VerificationStatus = 'verified' | 'pending' | 'needs_review';

export type PayoutStatus = 'none' | 'pending' | 'scheduled' | 'transferred';

export type CollectionStatus = 'not_applicable' | 'unpaid' | 'partial' | 'collected';

export type RepairStatus =
  | 'reported'
  | 'quotes_pending'
  | 'awaiting_approval'
  | 'revision_requested'
  | 'approved'
  | 'in_progress'
  | 'completed';

export type DocumentType =
  | 'lease'
  | 'inspection_report'
  | 'payout_statement'
  | 'repair_invoice';

export interface UserRecord {
  id: string;
  name: string;
  role: UserRole;
  location: string;
  email: string;
  phone: string;
  verificationStatus: VerificationStatus;
  specialty?: string;
  bio?: string;
}

export interface PropertyRecord {
  id: string;
  name: string;
  area: string;
  city: string;
  address: string;
  propertyType: string;
  ownerId: string;
  occupancy: 'occupied' | 'vacant';
  monthlyRentPaise: number;
  targetRentPaise: number;
  managerId: string | null;
}

export interface AssignmentRecord {
  id: string;
  propertyId: string;
  managerId: string;
  assignedAtIso: string;
  assignedBy: string;
  status: 'active' | 'reassigned';
}

export interface TenancyRecord {
  id: string;
  propertyId: string;
  tenantName: string;
  tenantPhone: string;
  tenantEmail: string;
  leaseStart: string;
  leaseEnd: string;
  monthlyRentPaise: number;
  depositPaise: number;
  status: 'active' | 'ended';
}

export interface RentPeriodRecord {
  id: string; // e.g. '2026-12'
  label: string; // 'Dec 2026'
  fullLabel: string; // 'December 2026'
  sortOrder: number;
}

export interface RentExpectationRecord {
  id: string;
  propertyId: string;
  periodId: string;
  rentDuePaise: number;
}

export interface CollectionRecord {
  id: string;
  propertyId: string;
  periodId: string;
  tenancyId: string | null;
  amountPaise: number;
  feePaise: number;
  managerSharePaise: number;
  platformSharePaise: number;
  ownerNetPaise: number;
  collectionDate: string; // YYYY-MM-DD
  reference: string;
  recordedBy: string;
  payoutStatus: 'pending' | 'scheduled' | 'transferred';
  createdAtIso: string;
  submissionToken?: string;
}

export interface PayoutRecord {
  id: string;
  propertyId: string;
  periodId: string;
  collectionIds: string[];
  ownerNetPaise: number;
  managerSharePaise: number;
  status: 'pending' | 'scheduled' | 'transferred';
  scheduledDate?: string;
  transferredDate?: string;
  utrReference?: string;
}

export interface MediaAttachment {
  id: string;
  label: string;
  url: string;
  caption: string;
  isGeneratedSample: boolean;
  storageKind: 'bundled' | 'persisted_data_url' | 'temporary_object_url';
  uploadedAtIso: string;
}

export interface RepairQuoteRecord {
  id: string;
  repairId: string;
  vendorId: string;
  vendorName: string;
  amountPaise: number;
  scope: string;
  earliestVisitLabel: string;
  earliestVisitIst: string;
  warrantyDays: number;
  recommended?: boolean;
  notes?: string;
}

export interface RepairTimelineEntry {
  id: string;
  atIso: string;
  actorName: string;
  actorRole: UserRole | 'system';
  title: string;
  detail: string;
}

export interface RepairRecord {
  id: string;
  propertyId: string;
  title: string;
  description: string;
  category: string;
  reportedDate: string;
  reportedBy: string;
  initialEstimatePaise: number;
  managerNotes: string;
  status: RepairStatus;
  quotes: RepairQuoteRecord[];
  approvedQuoteId: string | null;
  approvedAtIso: string | null;
  revisionReason: string | null;
  startedAtIso: string | null;
  completedAtIso: string | null;
  completionNote: string | null;
  beforePhotos: MediaAttachment[];
  afterPhotos: MediaAttachment[];
  invoiceId: string | null;
  timeline: RepairTimelineEntry[];
}

export interface InspectionRoomFinding {
  id: string;
  room: string;
  status: 'good' | 'attention' | 'issue';
  notes: string;
  photoUrl?: string;
  photoCaption?: string;
  isGeneratedSample?: boolean;
}

export interface InspectionRecord {
  id: string;
  propertyId: string;
  title: string;
  scheduledDate: string;
  scheduledTimeIst: string;
  inspectorId: string;
  inspectorName: string;
  status: 'scheduled' | 'draft' | 'published';
  summary: string;
  rooms: InspectionRoomFinding[];
  publishedAtIso: string | null;
  documentId: string | null;
}

export interface DocumentRecord {
  id: string;
  propertyId: string;
  type: DocumentType;
  title: string;
  subtitle: string;
  date: string;
  amountPaise?: number;
  vendorName?: string;
  scopeSummary?: string;
  approvedReference?: string;
  linkedRecordId?: string;
  isSampleDocument: boolean;
  fileName: string;
  lines: string[];
}

export interface VerificationApplication {
  id: string;
  applicantName: string;
  applicantType: 'manager' | 'vendor';
  area: string;
  submittedDate: string;
  status: VerificationStatus;
  reviewNotes: string;
  credentialsSummary: string;
  linkedUserId?: string;
}

export interface AuditEvent {
  id: string;
  atIso: string;
  actorName: string;
  actorRole: UserRole | 'system';
  action: string;
  category:
    | 'rent'
    | 'repair'
    | 'verification'
    | 'assignment'
    | 'inspection'
    | 'property'
    | 'vendor_preview';
  relatedRecordType: string;
  relatedRecordId: string;
  relatedRecordLabel: string;
  detail: string;
}

export interface VendorServiceRequest {
  id: string;
  propertyName: string;
  area: string;
  title: string;
  category: string;
  requestedDate: string;
  preferredVisitIst: string;
  scopeSummary: string;
  budgetHintPaise: number;
  status: 'open' | 'quoted';
}

export interface VendorQuoteSubmission {
  id: string;
  requestId: string;
  propertyName: string;
  requestTitle: string;
  amountPaise: number;
  scope: string;
  availabilityIst: string;
  warrantyDays: number;
  submittedAtIso: string;
  status: 'submitted' | 'under_review' | 'shortlisted';
}

export interface VendorWorkOrder {
  id: string;
  propertyName: string;
  area: string;
  title: string;
  scope: string;
  approvedAmountPaise: number;
  scheduledVisitIst: string;
  status: 'scheduled' | 'in_progress' | 'completed';
  updates: Array<{
    id: string;
    atIso: string;
    note: string;
    photoUrl?: string;
    photoCaption?: string;
  }>;
  invoiceId: string | null;
}

export interface VendorInvoiceRecord {
  id: string;
  workOrderId: string;
  propertyName: string;
  title: string;
  amountPaise: number;
  submittedDate: string;
  status: 'under_review' | 'approved_for_payment' | 'paid';
  reference: string;
}

export interface VendorProfile {
  businessName: string;
  contactName: string;
  city: string;
  serviceCategories: string[];
  coverageAreas: string[];
  verificationStatus: VerificationStatus;
  gstNumber: string;
  responseSla: string;
}

export interface VendorPreviewState {
  profile: VendorProfile;
  requests: VendorServiceRequest[];
  quotes: VendorQuoteSubmission[];
  workOrders: VendorWorkOrder[];
  invoices: VendorInvoiceRecord[];
}

export interface DemoState {
  schemaVersion: number;
  activePeriodId: string;
  currentOwnerId: string;
  currentManagerId: string;
  users: UserRecord[];
  properties: PropertyRecord[];
  assignments: AssignmentRecord[];
  tenancies: TenancyRecord[];
  rentPeriods: RentPeriodRecord[];
  rentExpectations: RentExpectationRecord[];
  collections: CollectionRecord[];
  payouts: PayoutRecord[];
  repairs: RepairRecord[];
  inspections: InspectionRecord[];
  documents: DocumentRecord[];
  verificationApplications: VerificationApplication[];
  auditEvents: AuditEvent[];
  vendorPreview: VendorPreviewState;
}
