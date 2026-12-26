export interface ConsultancyDTO {
  id?: number;
  name?: string;
  email?: string;
  pan?: string;
  mobile?: string;
  alternateNo?: string;
  whatsappNo?: string;
  city?: string;
  state?: string;
  permanentAddress?: string;
  currentAddress?: string;
  institutionOrFirmName?: string;
  commissionPercentage?: number;
  status?: string;
  deleted?: boolean;
  gstin?: string;
  website?: string;
  courseCount?: number;
  representativeCount?: number;
  representativeNames?: string[];
  studentCount?: number;
  institutionCount?: number;
  totalAdmissions?: number;
  totalApplications?: number;
  totalCancelledAdmissions?: number;
  totalCancelledApplications?: number;
  remainingApplications?: number;
}

export interface ConsultancyItem {
  id: number;
  sNo: number;
  name: string;
  email: string;
  mobile: string;
  city: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DORMANT';
  commission: string;
  totalAdmissions: number;
  totalApplications: number;
  remainingApplications?: number;
  totalCancelledAdmissions: number;
  totalCancelledApplications: number;
  firmName: string;
}

export interface ConsultancyStats {
  totalConsultancy: number;
  activeConsultancy: number;
  inactiveConsultancy: number;
  dormantConsultancy: number;
  totalAdmissions: number;
  totalApplications: number;
  totalCancelledAdmissions: number;
  totalCancelledApplications: number;
  totalProjected: string;
  totalCourses: number;
}

export interface ConsultancyPageData {
  stats: ConsultancyStats;
  consultancies: ConsultancyItem[];
  totalCount: number;
}

export interface ConsultancyPageRequest {
  search?: string;
  status?: string;
  years?: number[];
  page: number;
  size: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  state?: string;
  city?: string;
  leadSourceId?: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  globalStats: ConsultancyStats;
}

export interface ConsultancyFinancials {
  totalProjected: number;
  payableAmount: number;
  paidAmount: number;
  unpaidAmount: number;
}

export interface ConsultancyCourse {
  id: number;
  sNo: number;
  name: string;
  type: string;
  duration: string;
  students: number;
  status: 'Active' | 'Inactive';
  institution: string;
}

export interface ConsultancyChartData {
  label: string;
  value: number;
}

export interface ConsultancyRepresentative {
  id: number;
  sNo: number;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Inactive';
}

export interface ConsultancyInstitutionOverview {
  id: number;
  sNo: number;
  institutionName: string;
  courseName: string;
  courseType: string;
  admissionCount: number;
}

export interface ConsultancyAdmission {
  id: number;
  sNo: number;
  studentName: string;
  courseName: string;
  duration: string;
  discount: string;
  feeStatus: 'Paid' | 'Unpaid' | 'Partial';
  status: 'Active' | 'Inactive';
  session: string;
  admissionDate: string;
  commissionAmount?: number;
  commissionPercentage?: number;
  commissionStatus?: string;
}

export interface YearlyAdmission {
  year: number;
  totalApplications: number;
  cancelledApplications: number;
  confirmedAdmissions: number;
  cancelledAdmissions: number;
  courseCount: number;
}

export interface ConsultancyCommissionDeal {
  id?: number;
  consultancyId?: number;
  consultancyName?: string;
  session: string;
  commissionPercentage: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  recalculatedStudentsCount?: number;
}

export interface ConsultancyCommissionDealRequest {
  session: string;
  commissionPercentage?: number;
  continueFromPreviousDeal?: boolean;
  sourceSession?: string;
}

export interface ConsultancyDetail extends ConsultancyDTO {
  financials: ConsultancyFinancials;
  quickStats: {
    totalCourses: number;
    projectedAmount: number;
    status: 'Active' | 'Inactive' | 'Dormant';
  };
  topCourses: ConsultancyChartData[];
  courses: ConsultancyCourse[];
  representatives: ConsultancyRepresentative[];
  institutions: any[];
  institutionsOverview: ConsultancyInstitutionOverview[];
  allAdmissions: ConsultancyAdmission[];
  yearlyAdmissions?: YearlyAdmission[];
  totalApplicationsList?: ConsultancyAdmission[];

  cancelledApplicationsList?: ConsultancyAdmission[];
  totalAdmissionsList?: ConsultancyAdmission[];
  cancelledAdmissionsList?: ConsultancyAdmission[];
  commissionDeals?: ConsultancyCommissionDeal[];
  effectiveCurrentCommissionPercentage?: number;
  currentDealSession?: string | null;
}
