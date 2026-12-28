import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { TopbarComponent } from '../../shared/components/topbar/topbar.component';
import { AdmissionService } from '../../core/services/admission.service';
import { AdmissionItem, StudentSourceHistoryItem } from '../../core/models/admission.model';
import { FeePaymentModalComponent } from '../admission-management/components/fee-payment-modal/fee-payment-modal.component';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationService } from '../../core/services/notification.service';
import { AdmissionFormModalComponent } from '../admission-management/components/admission-form-modal/admission-form-modal.component';
import { CancellationModalComponent } from '../admission-management/components/cancellation-modal/cancellation-modal.component';
import { RefundModalComponent } from './components/refund-modal/refund-modal.component';

// Notification service imported via core services

@Component({
  selector: 'app-admission-detail',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule, 
    SidebarComponent, 
    TopbarComponent, 
    FeePaymentModalComponent, 
    AdmissionFormModalComponent,
    CancellationModalComponent,
    RefundModalComponent
  ],
  templateUrl: './admission-detail.component.html',
  styleUrls: ['./admission-detail.component.scss']
})
export class AdmissionDetailComponent implements OnInit, OnDestroy {
  admissionId!: number;
  loading = true;
  detail: AdmissionItem | null = null;
  private destroy$ = new Subject<void>();
  showFeeModal = false;
  isSyncMode = false;
  showAdmissionModal = false;
  selectedStudentId: number | null = null;

  // Cancellation State
  showCancellationModal = false;
  isRevokingCancellation = false;

  // Refund State
  showRefundModal = false;
  refundHistory: any[] = [];
  sourceHistory: StudentSourceHistoryItem[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private admissionService: AdmissionService,
    private notificationService: NotificationService
  ) { }

  ngOnInit() {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.admissionId = +idParam;
        this.loadData();
      }
    });
  }

  loadData() {
    this.loading = true;
    this.admissionService.getAdmissionById(this.admissionId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log(data);
          this.detail = data;
          this.sourceHistory = data?.sourceHistory || [];
          this.loading = false;
          if (!this.detail?.sourceHistory && this.detail?.id) {
            this.loadSourceHistory();
          }
          if (this.detail?.isCancelled) {
            this.loadRefundHistory();
          }
        },
        error: (err: any) => {
          console.error('Error loading admission details', err);
          this.loading = false;
        }
      });
  }

  onEdit(id: number) {
    this.selectedStudentId = id;
    this.showAdmissionModal = true;
  }

  closeAdmissionModal() {
    this.showAdmissionModal = false;
    this.selectedStudentId = null;
  }

  onAdmissionSaved() {
    this.closeAdmissionModal();
    this.loadData();
  }

  async onDelete() {
    if (!this.detail) return;

    const confirmed = await this.notificationService.confirm(
      'Confirm Deletion',
      'Are you sure you want to delete this admission? This action cannot be undone.',
      'Delete',
      'Cancel'
    );

    if (confirmed) {
      this.loading = true;
      this.admissionService.deleteAdmission(this.admissionId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success('Deleted', 'Admission has been deleted successfully.');
            this.router.navigate(['/admission-management']);
          },
          error: (err: any) => {
            console.error('Error deleting admission', err);
            this.notificationService.error('Delete Failed', 'An error occurred while deleting the admission.');
            this.loading = false;
          }
        });
    }
  }

  goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      this.router.navigate(['/admission-management']);
    }
  }

  viewDetails(type: 'course' | 'institution' | 'user' | 'consultancy', id?: number) {
    if (!id) return;
    switch (type) {
      case 'course':
        this.router.navigate(['/courses', id]);
        break;
      case 'institution':
        this.router.navigate(['/institutions', id]);
        break;
      case 'user':
        this.router.navigate(['/users', id]);
        break;
      case 'consultancy':
        this.router.navigate(['/consultancy', id]);
        break;
    }
  }

  async toggleFeeStatus(event: Event) {
    if (!this.detail) return;

    // Safety cast for the input element
    const target = event.target as HTMLInputElement;

    // Prevent the checkbox from toggling visually until we confirm the action
    event.preventDefault();

    // Use the actual model state to decide next action
    // !! ensures we handle null/undefined as false
    const isCurrentlyPaid = !!this.detail.fiftyPercentFeesPaid;

    // If marking as UNPAID (currently is Paid)
    if (isCurrentlyPaid) {
      // Validation: Check if the user has already paid the 50% threshold
      // If so, we restrict marking as Unpaid manually to prevent data inconsistency
      const netFees = (this.detail.totalCourseFees || 0) - this.calculatedDiscountAmount;
      const threshold = netFees * 0.5;
      const totalPaid = this.detail.totalFeesPaid || 0;

      if (totalPaid >= threshold) {
        this.notificationService.warning(
          'Action Restricted',
          `This student cannot be marked as Unpaid manually because they have already submitted ₹${totalPaid}, which meets the 50% threshold (₹${threshold}).`
        );
        return;
      }

      // User requested: No modal when toggling to unpaid
      this.updateFeeStatusServiceCall(false);
      return;
    }

    // If marking as PAID (currently is Unpaid)
    // 1. Manually ensure the checkbox stays OFF visually for now
    if (target) {
      target.checked = false;
    }

    // 2. We open the modal first to record payment and check threshold
    this.isSyncMode = true;
    this.showFeeModal = true;
  }

  openAddFees() {
    this.isSyncMode = false;
    this.showFeeModal = true;
  }

  onFeeSaved(isThresholdMet: boolean) {
    this.showFeeModal = false;

    // Auto-update status ONLY if triggered by the toggle sync AND threshold met
    if (this.isSyncMode && isThresholdMet) {
      this.updateFeeStatusServiceCall(true);
    } else {
      // Just reload data to show the new fee history entry (or if they saved anyway)
      this.loadData();
    }
  }

  private updateFeeStatusServiceCall(newStatus: boolean) {
    if (!this.detail) return;
    this.loading = true;
    this.admissionService.updateFeeStatus(this.detail.id!, newStatus)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadData();
          this.notificationService.success('Status Updated', `Student marked as ${newStatus ? 'Paid' : 'Unpaid'} successfully.`);
        },
        error: (err: any) => {
          console.error('Error updating fee status', err);
          this.notificationService.error('Update Failed', err.error?.message || 'Could not update fee status');
          this.loadData(); // Force re-sync with server state
        }
      });
  }

  updateCommissionStatus(newStatus: string) {
    if (!this.detail) return;

    const currentStatus = this.detail.commissionStatus;

    // Redundant update check
    if (currentStatus === newStatus) return;

    // Rule 1: Cannot mark PENDING manually from any state
    if (newStatus === 'PENDING') {
      this.notificationService.warning('Manual Action Restricted', 'Commission status can only be reset to "Pending" automatically by the system (e.g., when fees are unpaid).');
      this.loadData();
      return;
    }

    // Rule 2: Cannot transition FROM Pending manually
    if (currentStatus === 'PENDING') {
      this.notificationService.warning('Manual Action Restricted', 'Status can only move from "Pending" to "Calculated" automatically once 50% fees are paid.');
      this.loadData();
      return;
    }

    // Rule 3: Valid manual transitions (CALCULATED <-> PAID)
    if (currentStatus === 'CALCULATED' && newStatus !== 'PAID') {
      this.notificationService.warning('Invalid Action', 'From "Calculated" status, you can only mark the commission as "Paid".');
      this.loadData();
      return;
    }

    if (currentStatus === 'PAID' && newStatus !== 'CALCULATED') {
      this.notificationService.warning('Invalid Action', 'From "Paid" status, you can only move back to "Calculated".');
      this.loadData();
      return;
    }

    this.loading = true;
    this.admissionService.updateCommissionStatus(this.detail.id, newStatus)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificationService.success('Success', 'Commission status updated successfully.');
          this.loadData();
        },
        error: (err: any) => {
          const errorMsg = err?.error?.message || 'Error updating commission status';
          this.notificationService.error('Update Failed', errorMsg);
          this.loadData(); // Reset to server state
        }
      });
  }

  get calculatedDiscountAmount(): number {
    if (!this.detail) return 0;
    if (this.detail.discountType === 'PERCENTAGE') {
      return ((this.detail.totalCourseFees || 0) * (this.detail.discountValue || 0)) / 100;
    }
    return this.detail.discountValue || 0;
  }

  scrollToHistory() {
    const element = document.getElementById('feeHistorySection');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // ── Cancellation ──────────────────────────────────────────────────────
  handleCancellationClick() {
    this.isRevokingCancellation = false;
    this.showCancellationModal = true;
  }

  handleRevokeClick() {
    this.isRevokingCancellation = true;
    this.showCancellationModal = true;
  }

  confirmCancellationAction(reason: string) {
    this.loading = true;
    const obs = this.isRevokingCancellation
      ? this.admissionService.revokeCancellation(this.admissionId)
      : this.admissionService.cancelAdmission(this.admissionId, reason);

    obs.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.showCancellationModal = false;
        this.notificationService.success(
          this.isRevokingCancellation ? 'Admission Restored' : 'Admission Cancelled',
          this.isRevokingCancellation ? 'The cancellation has been revoked.' : 'The admission has been successfully cancelled.'
        );
        this.loadData();
      },
      error: (err: any) => {
        this.notificationService.error('Action Failed', err.error?.message || 'An error occurred.');
        this.loading = false;
      }
    });
  }

  // ── Refund ────────────────────────────────────────────────────────────
  openRefundModal() {
    this.showRefundModal = true;
  }

  onRefundConfirmed(event: any) {
    if (!this.detail) return;
    this.loading = true;
    this.admissionService.refundAdmission(this.detail.id!, event)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showRefundModal = false;
          this.notificationService.success('Refund Processed', 'The refund has been issued successfully.');
          this.loadData();
        },
        error: (err: any) => {
          this.notificationService.error('Refund Failed', err.error?.message || 'Could not process refund');
          this.loading = false;
        }
      });
  }

  loadRefundHistory() {
    if (!this.detail) return;
    this.admissionService.getRefundHistory(this.detail.id!)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.refundHistory = response.data || [];
        },
        error: (err) => console.error('Error loading refund history', err)
      });
  }

  loadSourceHistory() {
    if (!this.detail?.id) return;
    this.admissionService.getSourceHistory(this.detail.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (history) => {
          this.sourceHistory = history || [];
        },
        error: (err) => console.error('Error loading source history', err)
      });
  }

  formatSourceAssignment(source?: string | null, consultancyName?: string | null, userName?: string | null): string {
    if (!source || source === 'UNMAPPED') return 'Unmapped';
    if (source === 'CONSULTANCY') {
      if (consultancyName && userName) return `${consultancyName} (${userName})`;
      return consultancyName || userName || 'Consultancy';
    }
    if (source === 'USER') {
      return userName || 'Direct / User';
    }
    return source;
  }

  formatMappingTypeLabel(mappingType?: string): string {
    switch (mappingType) {
      case 'INITIAL_MAPPING': return 'Initial Mapping';
      case 'INITIAL_ADMISSION': return 'Initial Admission';
      case 'SOURCE_CHANGED': return 'Source Changed';
      case 'USER_REASSIGNED': return 'User Reassigned';
      case 'CONSULTANCY_REASSIGNED': return 'Consultancy Changed';
      case 'BULK_REMAPPED': return 'Bulk Remapped';
      default: return mappingType || 'Updated';
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
