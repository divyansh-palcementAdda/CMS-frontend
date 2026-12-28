import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommissionService } from '../../../../core/services/commission.service';
import { NotificationService } from '../../../../core/services/notification.service';
import {
  CommissionPayRequest,
  CommissionPaymentPreview,
  CommissionPaymentRecord
} from '../../../../core/models/commission.model';

@Component({
  selector: 'app-commission-pay-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commission-pay-modal.component.html',
  styleUrl: './commission-pay-modal.component.scss'
})
export class CommissionPayModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() scope: 'CONSULTANCY' | 'USER' | 'STUDENT' = 'CONSULTANCY';
  @Input() targetId: number | null = null;
  @Input() sessionFilter = '';
  @Input() consultancyFilterId: number | null = null;
  @Input() courseFilterId: number | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() paid = new EventEmitter<CommissionPaymentRecord>();

  loadingPreview = false;
  submitting = false;
  errorMsg: string | null = null;
  preview: CommissionPaymentPreview | null = null;

  amountToPay: number | null = null;
  paymentDate: string = new Date().toISOString().slice(0, 10);
  paymentMode = 'BANK_TRANSFER';
  paymentReference = '';
  remarks = '';

  private commissionService = inject(CommissionService);
  private notificationService = inject(NotificationService);

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isOpen && this.targetId && (changes['isOpen'] || changes['targetId'] || changes['scope'])) {
      this.loadPreview();
    }
  }

  loadPreview(): void {
    if (!this.targetId) return;
    this.loadingPreview = true;
    this.errorMsg = null;
    this.preview = null;

    let obs$;
    if (this.scope === 'CONSULTANCY') {
      obs$ = this.commissionService.getConsultancyPaymentPreview(this.targetId, this.sessionFilter || undefined, this.courseFilterId);
    } else if (this.scope === 'USER') {
      obs$ = this.commissionService.getUserPaymentPreview(this.targetId, this.sessionFilter || undefined, this.consultancyFilterId, this.courseFilterId);
    } else {
      obs$ = this.commissionService.getStudentPaymentPreview(this.targetId);
    }

    obs$.subscribe({
      next: (data) => {
        this.preview = data;
        this.amountToPay = data.outstandingAmount ?? 0;
        this.paymentDate = new Date().toISOString().slice(0, 10);
        this.paymentMode = 'BANK_TRANSFER';
        this.paymentReference = '';
        this.remarks = '';
        this.loadingPreview = false;
      },
      error: (err) => {
        this.errorMsg = err?.error?.message || 'Failed to load commission payment details.';
        this.loadingPreview = false;
      }
    });
  }

  get canSubmit(): boolean {
    if (this.loadingPreview || this.submitting || !this.preview) return false;
    const amt = Number(this.amountToPay);
    return Number.isFinite(amt) && amt > 0 && amt <= (this.preview.outstandingAmount ?? 0);
  }

  submitPayment(): void {
    if (!this.preview || !this.targetId || this.submitting) return;
    const amt = Number(this.amountToPay);
    if (!Number.isFinite(amt) || amt <= 0) {
      this.errorMsg = 'Please enter a valid payment amount greater than zero.';
      return;
    }
    if (amt > (this.preview.outstandingAmount ?? 0)) {
      this.errorMsg = `Amount cannot exceed outstanding ₹${this.fmt(this.preview.outstandingAmount)}.`;
      return;
    }

    this.submitting = true;
    this.errorMsg = null;

    const payload: CommissionPayRequest = {
      scope: this.scope,
      consultancyId: this.scope === 'CONSULTANCY' ? this.targetId : (this.scope === 'USER' && this.consultancyFilterId ? this.consultancyFilterId : undefined),
      userId: this.scope === 'USER' ? this.targetId : undefined,
      studentId: this.scope === 'STUDENT' ? this.targetId : undefined,
      session: this.sessionFilter || undefined,
      amount: Number(amt.toFixed(2)),
      paymentDate: this.paymentDate || undefined,
      paymentMode: this.paymentMode,
      paymentReference: this.paymentReference?.trim() || undefined,
      remarks: this.remarks?.trim() || undefined
    };

    this.commissionService.processPayment(payload).subscribe({
      next: (record) => {
        this.submitting = false;
        this.notificationService.success(
          'Payment Recorded',
          `Recorded ₹${this.fmt(record.totalAmount)} across ${record.studentCount} student record(s).`
        );
        this.paid.emit(record);
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err?.error?.message || 'Payment failed. Please verify and try again.';
      }
    });
  }

  onCancel(): void {
    if (!this.submitting) {
      this.close.emit();
    }
  }

  fmt(n?: number | null): string {
    return (n ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
}
