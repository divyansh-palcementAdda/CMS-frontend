import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { TopbarComponent } from '../../shared/components/topbar/topbar.component';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';
import { AddConsultancyModalComponent } from '../consultancy-management/components/add-consultancy-modal/add-consultancy-modal.component';
import { AddUserModalComponent } from '../user-management/components/add-user-modal/add-user-modal.component';
import { AdmissionFormModalComponent } from '../admission-management/components/admission-form-modal/admission-form-modal.component';
import { CommissionPayModalComponent } from './components/commission-pay-modal/commission-pay-modal.component';

import { CommissionService } from '../../core/services/commission.service';
import { ConsultancyService } from '../../core/services/consultancy.service';
import { UserService } from '../../core/services/user.service';
import { AdmissionService } from '../../core/services/admission.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  CommissionFilterOptions,
  CommissionFilterRequest,
  CommissionPageSummary,
  CommissionStatusFilterTab,
  CommissionViewTab,
  ConsultancyCommissionRow,
  StudentCommissionRow,
  UserCommissionRow
} from '../../core/models/commission.model';

@Component({
  selector: 'app-commission-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    SidebarComponent,
    TopbarComponent,
    ConfirmationModalComponent,
    AddConsultancyModalComponent,
    AddUserModalComponent,
    AdmissionFormModalComponent,
    CommissionPayModalComponent
  ],
  templateUrl: './commission-management.component.html',
  styleUrl: './commission-management.component.scss'
})
export class CommissionManagementComponent implements OnInit, OnDestroy {
  activeView: CommissionViewTab = 'consultancy';
  statusTab: CommissionStatusFilterTab = 'UNPAID';

  loading = true;
  error: string | null = null;

  // Pagination & Sorting
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;
  sortBy = 'commissionAmount';
  sortDirection: 'asc' | 'desc' = 'desc';

  // Search & Dynamic Filters
  search = '';
  sessionFilter = '';
  consultancyFilterId: number | null = null;
  userFilterId: number | null = null;
  courseFilterId: number | null = null;
  commissionPercentageFilter: number | null = null;
  feeStatusFilter = 'ALL';
  commissionStatusFilter = '';

  filterOptions: CommissionFilterOptions = {
    sessions: [],
    consultancies: [],
    users: [],
    courses: [],
    commissionPercentages: []
  };

  summary: CommissionPageSummary = {
    filteredCommissionAmount: 0,
    filteredPaidAmount: 0,
    filteredUnpaidAmount: 0,
    filteredRecordCount: 0,
    totalProjectedAmount: 0,
    totalPayableAmount: 0,
    totalPaidAmount: 0,
    totalUnpaidAmount: 0
  };

  consultancyRows: ConsultancyCommissionRow[] = [];
  userRows: UserCommissionRow[] = [];
  studentRows: StudentCommissionRow[] = [];

  // Pay Modal State
  showPayModal = false;
  payScope: 'CONSULTANCY' | 'USER' | 'STUDENT' = 'CONSULTANCY';
  payTargetId: number | null = null;

  // Inline Edit Modals
  showEditConsultancyModal = false;
  editingConsultancyId: number | null = null;

  showEditUserModal = false;
  editingUser: any = null;

  showEditStudentModal = false;
  editingStudentId: number | null = null;

  // Delete Confirmation Modal
  showDeleteModal = false;
  deleteType: 'Consultancy' | 'User' | 'Student' = 'Consultancy';
  deleteTargetId: number | null = null;
  deleteTargetName = '';

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  private commissionService = inject(CommissionService);
  private consultancyService = inject(ConsultancyService);
  private userService = inject(UserService);
  private admissionService = inject(AdmissionService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.search = val;
      this.page = 0;
      this.loadData();
    });

    this.loadFilterOptions();

    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const viewParam = (params['view'] || '').toLowerCase();
      if (viewParam === 'consultancy' || viewParam === 'user' || viewParam === 'student') {
        this.activeView = viewParam;
      }

      const statusParam = (params['status'] || '').toUpperCase();
      if (statusParam === 'PAID' || statusParam === 'UNPAID' || statusParam === 'ALL') {
        this.statusTab = statusParam;
      }

      this.page = 0;
      this.loadData();
    });
  }

  loadFilterOptions(): void {
    this.commissionService.getFilterOptions().pipe(takeUntil(this.destroy$)).subscribe({
      next: opts => {
        this.filterOptions = opts;
      },
      error: err => console.error('Failed to load commission filter options', err)
    });
  }

  switchView(view: CommissionViewTab): void {
    if (this.activeView === view) return;
    this.activeView = view;
    this.page = 0;
    this.sortBy = 'commissionAmount';
    this.sortDirection = 'desc';
    if (view !== 'student') {
      this.commissionStatusFilter = '';
    }
    this.syncQueryParams();
  }

  switchStatusTab(status: CommissionStatusFilterTab): void {
    if (this.statusTab === status) return;
    this.statusTab = status;
    this.page = 0;
    if (status !== 'ALL' && this.commissionStatusFilter) {
      this.commissionStatusFilter = '';
    }
    this.syncQueryParams();
  }

  private syncQueryParams(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { view: this.activeView, status: this.statusTab },
      queryParamsHandling: 'merge'
    });
  }

  onSearchInput(val: string): void {
    this.searchSubject.next(val);
  }

  onFilterChange(): void {
    this.page = 0;
    this.loadData();
  }

  clearFilters(): void {
    this.search = '';
    this.sessionFilter = '';
    this.consultancyFilterId = null;
    this.userFilterId = null;
    this.courseFilterId = null;
    this.commissionPercentageFilter = null;
    this.feeStatusFilter = 'ALL';
    this.commissionStatusFilter = '';
    this.page = 0;
    this.loadData();
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.search ||
      this.sessionFilter ||
      this.consultancyFilterId ||
      this.userFilterId ||
      this.courseFilterId ||
      this.commissionPercentageFilter != null ||
      (this.feeStatusFilter && this.feeStatusFilter !== 'ALL') ||
      this.commissionStatusFilter
    );
  }

  toggleSort(column: string): void {
    if (this.sortBy === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortDirection = column.toLowerCase().includes('name') ? 'asc' : 'desc';
    }
    this.page = 0;
    this.loadData();
  }

  sortIcon(column: string): string {
    if (this.sortBy !== column) return '↕';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  onPageSizeChange(): void {
    this.size = Number(this.size);
    this.page = 0;
    this.loadData();
  }

  goToPage(targetPageOneBased: number): void {
    if (targetPageOneBased < 1 || targetPageOneBased > this.totalPages) return;
    this.page = targetPageOneBased - 1;
    this.loadData();
  }

  get currentPageOneBased(): number {
    return this.page + 1;
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const total = this.totalPages;
    if (total <= 1) return pages;
    const start = Math.max(1, this.currentPageOneBased - 2);
    const end = Math.min(total, start + 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  loadData(): void {
    this.loading = true;
    this.error = null;

    const req: CommissionFilterRequest = {
      page: this.page,
      size: Number(this.size),
      search: this.search?.trim() || undefined,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection,
      statusTab: this.statusTab,
      commissionStatus: this.commissionStatusFilter || undefined,
      session: this.sessionFilter || undefined,
      consultancyId: this.consultancyFilterId || undefined,
      userId: this.userFilterId || undefined,
      courseId: this.courseFilterId || undefined,
      commissionPercentage: this.commissionPercentageFilter ?? undefined,
      feeStatus: this.feeStatusFilter !== 'ALL' ? this.feeStatusFilter : undefined
    };

    if (this.activeView === 'consultancy') {
      this.commissionService.getConsultancyCommissions(req).pipe(takeUntil(this.destroy$)).subscribe({
        next: res => {
          this.consultancyRows = res.content || [];
          this.applyPageMeta(res);
          this.loading = false;
        },
        error: err => {
          this.error = err?.error?.message || 'Failed to load consultancy commission data.';
          this.loading = false;
        }
      });
    } else if (this.activeView === 'user') {
      this.commissionService.getUserCommissions(req).pipe(takeUntil(this.destroy$)).subscribe({
        next: res => {
          this.userRows = res.content || [];
          this.applyPageMeta(res);
          this.loading = false;
        },
        error: err => {
          this.error = err?.error?.message || 'Failed to load user commission data.';
          this.loading = false;
        }
      });
    } else {
      this.commissionService.getStudentCommissions(req).pipe(takeUntil(this.destroy$)).subscribe({
        next: res => {
          this.studentRows = res.content || [];
          this.applyPageMeta(res);
          this.loading = false;
        },
        error: err => {
          this.error = err?.error?.message || 'Failed to load student commission data.';
          this.loading = false;
        }
      });
    }
  }

  private applyPageMeta(res: any): void {
    this.totalElements = res.totalElements ?? 0;
    this.totalPages = res.totalPages ?? 0;
    if (res.stats) {
      this.summary = res.stats;
    }
  }

  // Formatting Helpers
  formatRepSummary(names: string[] | undefined): { primary: string; extra: number; fullList: string } {
    if (!names || names.length === 0) {
      return { primary: 'Unassigned', extra: 0, fullList: 'No representatives assigned' };
    }
    return {
      primary: names[0],
      extra: Math.max(0, names.length - 1),
      fullList: names.join(', ')
    };
  }

  fmt(n?: number | null): string {
    return (n ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  // Actions: View
  onViewConsultancy(id: number): void {
    this.router.navigate(['/consultancy', id]);
  }

  onViewUser(id: number): void {
    this.router.navigate(['/users', id]);
  }

  onViewStudent(id: number): void {
    this.router.navigate(['/admissions', id]);
  }

  // Actions: Edit
  onEditConsultancy(id: number): void {
    this.editingConsultancyId = id;
    this.showEditConsultancyModal = true;
  }

  onEditUser(id: number): void {
    this.userService.getUserById(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: user => {
        this.editingUser = user;
        this.showEditUserModal = true;
      },
      error: () => this.notificationService.error('Error', 'Unable to load user details for editing.')
    });
  }

  onEditStudent(id: number): void {
    this.editingStudentId = id;
    this.showEditStudentModal = true;
  }

  onInlineEditSaved(): void {
    this.showEditConsultancyModal = false;
    this.editingConsultancyId = null;
    this.showEditUserModal = false;
    this.editingUser = null;
    this.showEditStudentModal = false;
    this.editingStudentId = null;
    this.loadFilterOptions();
    this.loadData();
  }

  // Actions: Delete
  onDeleteConsultancy(row: ConsultancyCommissionRow): void {
    this.deleteType = 'Consultancy';
    this.deleteTargetId = row.consultancyId;
    this.deleteTargetName = row.consultancyName;
    this.showDeleteModal = true;
  }

  onDeleteUser(row: UserCommissionRow): void {
    this.deleteType = 'User';
    this.deleteTargetId = row.userId;
    this.deleteTargetName = row.fullName;
    this.showDeleteModal = true;
  }

  onDeleteStudent(row: StudentCommissionRow): void {
    this.deleteType = 'Student';
    this.deleteTargetId = row.studentId;
    this.deleteTargetName = row.studentName;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.deleteTargetId = null;
  }

  confirmDelete(): void {
    if (!this.deleteTargetId) return;
    const id = this.deleteTargetId;
    this.showDeleteModal = false;
    this.loading = true;

    let obs$;
    if (this.deleteType === 'Consultancy') {
      obs$ = this.consultancyService.deleteConsultancy(id);
    } else if (this.deleteType === 'User') {
      obs$ = this.userService.deleteUser(id);
    } else {
      obs$ = this.admissionService.deleteAdmission(id);
    }

    obs$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notificationService.success('Deleted', `${this.deleteType} deleted successfully.`);
        this.deleteTargetId = null;
        this.loadData();
      },
      error: (err: any) => {
        this.loading = false;
        this.notificationService.error('Delete Failed', err?.error?.message || `Failed to delete ${this.deleteType.toLowerCase()}.`);
      }
    });
  }

  // Actions: Pay Amount
  openPayConsultancy(row: ConsultancyCommissionRow): void {
    if ((row.unpaidAmount ?? 0) <= 0) return;
    this.payScope = 'CONSULTANCY';
    this.payTargetId = row.consultancyId;
    this.showPayModal = true;
  }

  openPayUser(row: UserCommissionRow): void {
    if ((row.unpaidAmount ?? 0) <= 0) return;
    this.payScope = 'USER';
    this.payTargetId = row.userId;
    this.showPayModal = true;
  }

  openPayStudent(row: StudentCommissionRow): void {
    if ((row.unpaidCommissionAmount ?? 0) <= 0) return;
    this.payScope = 'STUDENT';
    this.payTargetId = row.studentId;
    this.showPayModal = true;
  }

  closePayModal(): void {
    this.showPayModal = false;
    this.payTargetId = null;
  }

  onPaymentCompleted(): void {
    this.showPayModal = false;
    this.payTargetId = null;
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
