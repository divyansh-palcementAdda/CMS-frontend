export interface AdmissionStats {
  directAdmission: number;
  indirectAdmission: number;
  scholarAdmission: number;
  todayApplications: number;
  todayConfirmedAdmissions: number;
  totalApplication: number;
  partialFeesPaid: number;
  tokenAmountPaid: number;
  partialfessUnpaid: number;
  tokenAmountUnpaid: number;

  // Financial Status
  totalAmountCollected: number;
  totalAmountPending: number;
  totalAmountDiscounted: number;
  totalRevenueExpected: number;

  // Application Management Stats
  appDirect: number;
  appConsultancy: number;
  appScholar: number;
  appUnmapped: number;
  
  appConfirmed: number;
  appCancelled: number;
  appCancelledAdmissions: number;
  appRemaining: number;
  
  // Admission Management Stats
  admTotal: number;
  admDirect: number;
  admConsultancy: number;
  admScholar: number;
  admUnmapped: number;
  
  admConfirmed: number;
  admConfirmedExcludingSbsFoc?: number;
  confirmedAdmissionsExcludingSbsFoc?: number;
  admCancelled: number;
  admRemainingActive: number;

  // FOC & SBS counters
  appFoc: number;
  appSbs: number;
  admFoc: number;
  admSbs: number;
  duplicateForms: number;
  lateralEntry?: number;
  upcomingSession?: string;
  upcomingSessionApplications?: number;
  upcomingSessionAdmissions?: number;
}

export interface AdmissionItem {
  id?: number;
  sNo?: number;

  fullName: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  email?: string;
  phoneNumber?: string;
  alternatePhone?: string;
  whatsappPhoneNo?: string;
  gender?: string;

  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;

  enrollmentId?: string;
  admissionDate?: string;
  admissionSource?: string;

  consultancyId?: number;
  consultancyName?: string;
  consultancyContactNumber?: string;

  admittedByUserId?: number;
  admittedByUserName?: string;

  counselorName?: string;

  courseId?: number;
  courseName: string;

  institutionId?: number;
  institutionName?: string;
  session?: string;

  discountType?: string;
  discountValue?: number;
  discountedAmount?: string;
  isScholar?: boolean;
  scholarshipDetails?: string;
  reportStatus?: string;

  commissionStatus?: string;
  commissionAmount?: number;
  commissionPercentage?: number;
  commissionPaidDate?: string;
  commissionPaymentReference?: string;

  fiftyPercentFeesPaid?: boolean;
  tokenAmountPaid?: boolean;

  totalCourseFees?: number;
  finalFeesAfterDiscount?: number;
  totalFeesPaid?: number;
  remainingFees?: number;
  courseDurationInMonths?: number;

  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  age?: number;
  
  // Cancellation fields
  isCancelled?: boolean;
  cancelledAt?: string;
  cancelledBy?: string;
  cancellationReason?: string;

  // Refund fields
  isRefunded?: boolean;
  totalRefundedAmount?: number;

  // UI Calculated Fields
  feeStatus?: string; // 'Paid' | 'Unpaid'
  status?: string; // 'Active' | 'Inactive'
  duration?: string;
  discountPercentageDisplay?: string;

  // Financial details used in templates
  percentagePaid?: number;
  tokenAmount?: number;
  discountPercentage?: number;

  leadSource?: {
    id: number;
    name: string;
  };

  feeHistory?: StudentFee[];

  // FOC / SBS fields
  focType?: string; // 'FOC' | 'SBS' | 'NONE'
  focRemarks?: string;

  recentEducation?: string;
  eduStatus?: string;
  board?: string;
  passingYear?: string;
  schoolOrCollegeName?: string;
  casteCategory?: string;

  isDuplicateForm?: boolean;
  duplicateRemarks?: string;

  isLateralEntry?: boolean;
  lateralEntryRemark?: string;

  sourceNarration?: string;
  sourceHistory?: StudentSourceHistoryItem[];

  fmsSyncStatus?: 'PENDING' | 'IN_PROGRESS' | 'SUCCESS' | 'FAILED' | string;
  fmsLastSyncedAt?: string;
  fmsLastErrorMessage?: string;
  fmsAttemptCount?: number;
  fmsLastTriggerType?: string;
  fmsInitial2027Migrated?: boolean;
}

export interface FmsIntegrationStatusSummary {
  enabled: boolean;
  targetUrl: string;
  openSessions: string[];
  initialSession: string;
  totalEligibleCount: number;
  syncedCount: number;
  failedCount: number;
  inProgressCount: number;
  pendingCount: number;
  initialMigrationRunning: boolean;
}

export interface FmsInitialSyncPreviewItem {
  studentId: number;
  registrationNumber: string;
  fullName: string;
  admissionSource: string;
  sourceLabel: string;
  programName?: string;
  courseName?: string;
  session: string;
  syncStatus: string;
  lastSyncedAt?: string;
  lastErrorMessage?: string;
  readyToPush: boolean;
  validationIssues: string[];
}

export interface FmsInitialSyncPreviewResponse {
  enabled: boolean;
  session: string;
  openSessions: string[];
  totalEligible: number;
  pendingOrRetryable: number;
  alreadySynced: number;
  failedCount: number;
  validationIssueCount: number;
  initialMigrationCompletedOnce: boolean;
  records: FmsInitialSyncPreviewItem[];
}

export interface FmsStudentPushResult {
  studentId: number;
  registrationNumber: string;
  fullName: string;
  session: string;
  syncStatus: string;
  triggerType?: string;
  httpStatus?: number;
  message: string;
  errorMessage?: string;
  attemptCount?: number;
  lastSyncedAt?: string;
  lastAttemptAt?: string;
  skipped: boolean;
  eligible: boolean;
  validationErrors?: string[];
}

export interface FmsBatchSyncResponse {
  session: string;
  triggerType: string;
  totalCandidates: number;
  attemptedCount: number;
  successCount: number;
  failedCount: number;
  skippedCount: number;
  executionTimeMs: number;
  message: string;
  results: FmsStudentPushResult[];
}

export interface FmsSyncLogItem {
  id: number;
  studentId: number;
  registrationNumber: string;
  academicSession?: string;
  triggerType: string;
  syncStatus: string;
  httpStatus?: number;
  errorMessage?: string;
  initiatedBy?: string;
  durationMs?: number;
  attemptedAt: string;
}

export interface FmsStudentSyncDetail {
  studentId: number;
  registrationNumber: string;
  session?: string;
  eligible: boolean;
  eligibilityReason: string;
  syncStatus: string;
  triggerType?: string;
  attemptCount: number;
  lastHttpStatus?: number;
  lastErrorMessage?: string;
  lastSyncedAt?: string;
  lastAttemptAt?: string;
  initial2027Migrated: boolean;
  validationIssues: string[];
  recentLogs: FmsSyncLogItem[];
}

export interface StudentSourceHistoryItem {
  id: number;
  studentId: number;
  previousSource?: string | null;
  previousUserId?: number | null;
  previousUserName?: string | null;
  previousConsultancyId?: number | null;
  previousConsultancyName?: string | null;
  newSource: string;
  newUserId?: number | null;
  newUserName?: string | null;
  newConsultancyId?: number | null;
  newConsultancyName?: string | null;
  sourceNarration: string;
  mappingType: string;
  changedByUserId?: number | null;
  changedByUsername?: string | null;
  changedByName?: string | null;
  changedAt: string;
}

export interface StudentFee {
  id?: number;
  amountPaid: number;
  paymentDate: string;
  paymentMode: string;
  referenceNo?: string;
  remarks?: string;
}

export interface LeadSourceStat {
  id: string | null;
  name: string;
  count: number;
  color?: string;
}

export interface AdmissionPageData {
  stats: AdmissionStats;
  admissions: AdmissionItem[];
  leadSourceStats?: LeadSourceStat[];
  totalCount: number;
}

export interface BulkUploadResponse {
  totalProcessed: number;
  successCount: number;
  failureCount: number;
  failures: Array<{
    rowNumber: number;
    errorMessage: string;
  }>;
}
