export type CommissionViewTab = 'consultancy' | 'user' | 'student';
export type CommissionStatusFilterTab = 'UNPAID' | 'PAID' | 'ALL';

export interface CommissionFilterRequest {
  page: number;
  size: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  statusTab: CommissionStatusFilterTab;
  commissionStatus?: string;
  session?: string;
  consultancyId?: number | null;
  userId?: number | null;
  courseId?: number | null;
  commissionPercentage?: number | null;
  feeStatus?: string;
}

export interface CommissionPageSummary {
  filteredCommissionAmount: number;
  filteredPaidAmount: number;
  filteredUnpaidAmount: number;
  filteredRecordCount: number;
  totalProjectedAmount: number;
  totalPayableAmount: number;
  totalPaidAmount: number;
  totalUnpaidAmount: number;
}

export interface CommissionPageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  stats?: CommissionPageSummary;
}

export interface ConsultancyCommissionRow {
  consultancyId: number;
  consultancyName: string;
  firmName: string;
  representativeNames: string[];
  representativeCount: number;
  commissionAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  sessionCommissionPercentage: number;
  effectiveSession: string;
  hasSessionSpecificDeal: boolean;
  sessionDealsCount: number;
  fiftyPercentPaidStudents: number;
  provisionalFeePaidStudents: number;
  unpaidStudentsCount: number;
  status: string;
}

export interface UserCommissionRow {
  userId: number;
  fullName: string;
  email: string;
  username: string;
  status: string;
  commissionAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  assignedConsultanciesCount: number;
  assignedConsultancyNames: string[];
  fiftyPercentPaidStudents: number;
  provisionalFeePaidStudents: number;
  unpaidStudentsCount: number;
}

export interface StudentCommissionRow {
  studentId: number;
  studentName: string;
  enrollmentId: string;
  courseId?: number;
  courseName?: string;
  consultancyId?: number;
  consultancyName?: string;
  admittedByUserId?: number;
  admittedByName?: string;
  commissionCalculatedBy: string;
  session?: string;
  commissionPercentage?: number | null;
  commissionAmount: number;
  paidCommissionAmount: number;
  unpaidCommissionAmount: number;
  courseFees: number;
  totalFeesPaid: number;
  commissionStatus: string;
  feeStatus: string;
  fiftyPercentFeesPaid: boolean;
  isScholar: boolean;
  focType?: string;
  admissionDate?: string;
  commissionPaidDate?: string;
  commissionPaymentReference?: string;
}

export interface CommissionFilterOptionItem {
  id: number;
  label: string;
  secondaryLabel?: string;
}

export interface CommissionFilterOptions {
  sessions: string[];
  consultancies: CommissionFilterOptionItem[];
  users: CommissionFilterOptionItem[];
  courses: CommissionFilterOptionItem[];
  commissionPercentages: number[];
}

export interface StudentPaymentBreakdownItem {
  studentId: number;
  studentName: string;
  enrollmentId: string;
  courseName: string;
  consultancyName: string;
  admittedByName: string;
  session: string;
  commissionPercentage: number;
  commissionAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  commissionStatus: string;
}

export interface CommissionPaymentRecord {
  paymentId: number;
  paymentScope: 'CONSULTANCY' | 'USER' | 'STUDENT';
  consultancyId?: number;
  consultancyName?: string;
  userId?: number;
  userName?: string;
  studentId?: number;
  studentName?: string;
  session?: string;
  totalAmount: number;
  studentCount: number;
  paymentDate: string;
  paymentMode?: string;
  paymentReference?: string;
  remarks?: string;
  performedBy?: string;
  createdAt: string;
}

export interface CommissionPaymentPreview {
  scope: 'CONSULTANCY' | 'USER' | 'STUDENT';
  consultancyId?: number;
  consultancyName?: string;
  userId?: number;
  userName?: string;
  studentId?: number;
  studentName?: string;
  enrollmentId?: string;
  courseName?: string;
  session?: string;
  commissionPercentage?: number;
  totalCommissionAmount: number;
  alreadyPaidAmount: number;
  outstandingAmount: number;
  eligibleStudentCount: number;
  partialPaymentAllowed: boolean;
  studentBreakdown: StudentPaymentBreakdownItem[];
  recentPayments: CommissionPaymentRecord[];
}

export interface CommissionPayRequest {
  scope: 'CONSULTANCY' | 'USER' | 'STUDENT';
  consultancyId?: number;
  userId?: number;
  studentId?: number;
  session?: string;
  amount?: number;
  paymentDate?: string;
  paymentMode?: string;
  paymentReference?: string;
  remarks?: string;
}
