import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ConsultancyCommissionDeal, ConsultancyCommissionDealRequest } from '../../../../core/models/consultancy.model';
import { ConsultancyService } from '../../../../core/services/consultancy.service';

@Component({
  selector: 'app-commission-deal-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './commission-deal-modal.component.html',
  styleUrls: ['./commission-deal-modal.component.scss']
})
export class CommissionDealModalComponent implements OnInit {
  @Input() consultancyId!: number;
  @Input() deal: ConsultancyCommissionDeal | null = null;
  @Input() existingDeals: ConsultancyCommissionDeal[] = [];
  @Input() globalCommissionPercentage?: number;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<ConsultancyCommissionDeal>();

  private fb = inject(FormBuilder);
  private consultancyService = inject(ConsultancyService);
  private toastr = inject(ToastrService);

  form!: FormGroup;
  isSubmitting = false;
  useCustomSession = false;
  backendError = '';
  sessionOptions: string[] = [];
  sortedPreviousDeals: ConsultancyCommissionDeal[] = [];
  private isSyncingFromPreviousDeal = false;

  ngOnInit(): void {
    const currentYear = new Date().getFullYear();
    const generated: string[] = [];
    for (let y = currentYear + 4; y >= currentYear - 5; y--) {
      generated.push(String(y));
    }
    if (this.deal?.session && !generated.includes(this.deal.session)) {
      generated.unshift(this.deal.session);
    }
    this.sessionOptions = generated;

    this.sortedPreviousDeals = [...(this.existingDeals || [])]
      .filter(d => !this.deal?.id || d.id !== this.deal.id)
      .sort((a, b) => (b.session || '').localeCompare(a.session || ''));

    const initialSession = this.deal?.session ?? '';
    this.useCustomSession = !!initialSession && !this.sessionOptions.includes(initialSession);

    const defaultSourceSession = this.pickDefaultSourceSession(initialSession);

    this.form = this.fb.group({
      sessionSelect: [this.useCustomSession ? '__CUSTOM__' : initialSession, this.useCustomSession ? [] : [Validators.required]],
      customSession: [this.useCustomSession ? initialSession : '', this.useCustomSession ? [Validators.required, Validators.maxLength(50)] : []],
      continuePreviousDeal: [false],
      sourceDealSession: [defaultSourceSession],
      useGlobalFallback: [false],
      commissionPercentage: [
        this.deal?.commissionPercentage ?? null,
        [Validators.required, Validators.min(0), Validators.max(100)]
      ]
    });

    this.form.get('sessionSelect')?.valueChanges.subscribe((val: string) => {
      this.backendError = '';
      if (val === '__CUSTOM__') {
        this.useCustomSession = true;
        this.form.get('customSession')?.setValidators([Validators.required, Validators.maxLength(50)]);
        this.form.get('sessionSelect')?.clearValidators();
      } else {
        this.useCustomSession = false;
        this.form.get('customSession')?.clearValidators();
        this.form.get('customSession')?.setValue('');
        this.form.get('sessionSelect')?.setValidators([Validators.required]);
      }
      this.form.get('customSession')?.updateValueAndValidity();
      this.form.get('sessionSelect')?.updateValueAndValidity();

      if (this.form.get('continuePreviousDeal')?.value) {
        const bestPrev = this.pickDefaultSourceSession(this.effectiveSession);
        if (bestPrev) {
          this.form.patchValue({ sourceDealSession: bestPrev }, { emitEvent: false });
          this.applySourceDealPercentage(bestPrev);
        }
      }
    });

    this.form.get('continuePreviousDeal')?.valueChanges.subscribe((checked: boolean) => {
      if (checked) {
        this.form.patchValue({ useGlobalFallback: false }, { emitEvent: false });
        const chosen = this.form.get('sourceDealSession')?.value || this.pickDefaultSourceSession(this.effectiveSession);
        if (chosen) {
          this.form.patchValue({ sourceDealSession: chosen }, { emitEvent: false });
          this.applySourceDealPercentage(chosen);
        }
      }
    });

    this.form.get('sourceDealSession')?.valueChanges.subscribe((sessionVal: string) => {
      if (this.form.get('continuePreviousDeal')?.value && sessionVal) {
        this.applySourceDealPercentage(sessionVal);
      }
    });

    this.form.get('useGlobalFallback')?.valueChanges.subscribe((checked: boolean) => {
      if (checked) {
        this.form.patchValue({ continuePreviousDeal: false }, { emitEvent: false });
        this.isSyncingFromPreviousDeal = true;
        this.form.patchValue({ commissionPercentage: this.globalCommissionPercentage ?? 0 });
        this.isSyncingFromPreviousDeal = false;
      }
    });

    this.form.get('commissionPercentage')?.valueChanges.subscribe((val) => {
      if (this.isSyncingFromPreviousDeal) return;
      if (this.form.get('continuePreviousDeal')?.value) {
        const sourceSession = this.form.get('sourceDealSession')?.value;
        const matched = this.sortedPreviousDeals.find(d => d.session === sourceSession);
        if (!matched || Number(val) !== Number(matched.commissionPercentage)) {
          this.form.patchValue({ continuePreviousDeal: false }, { emitEvent: false });
        }
      }
      if (this.form.get('useGlobalFallback')?.value && Number(val) !== Number(this.globalCommissionPercentage ?? 0)) {
        this.form.patchValue({ useGlobalFallback: false }, { emitEvent: false });
      }
    });
  }

  private pickDefaultSourceSession(targetSession: string): string {
    if (!this.sortedPreviousDeals.length) return '';
    const trimmedTarget = (targetSession || '').trim();
    if (trimmedTarget) {
      const prior = this.sortedPreviousDeals.find(
        d => (d.session || '').trim().localeCompare(trimmedTarget) < 0
      );
      if (prior) return prior.session;
    }
    return this.sortedPreviousDeals[0].session;
  }

  private applySourceDealPercentage(sourceSession: string): void {
    const matched = this.sortedPreviousDeals.find(d => d.session === sourceSession);
    if (!matched) return;
    this.isSyncingFromPreviousDeal = true;
    this.form.patchValue({ commissionPercentage: matched.commissionPercentage });
    this.isSyncingFromPreviousDeal = false;
  }

  get effectiveSession(): string {
    const raw = this.useCustomSession
      ? this.form.get('customSession')?.value
      : this.form.get('sessionSelect')?.value;
    return (raw || '').toString().trim();
  }

  get isDuplicateSession(): boolean {
    const target = this.effectiveSession.toLowerCase();
    if (!target) return false;
    return (this.existingDeals || []).some(d =>
      (d.session || '').trim().toLowerCase() === target &&
      (!this.deal?.id || d.id !== this.deal.id)
    );
  }

  isSessionTaken(session: string): boolean {
    const target = session.trim().toLowerCase();
    return (this.existingDeals || []).some(d =>
      (d.session || '').trim().toLowerCase() === target &&
      (!this.deal?.id || d.id !== this.deal.id)
    );
  }

  onSubmit(): void {
    this.backendError = '';
    if (this.form.invalid || !this.effectiveSession) {
      this.form.markAllAsTouched();
      this.toastr.warning('Please enter valid session and commission percentage.', 'Validation Error');
      return;
    }

    if (this.isDuplicateSession) {
      this.backendError = `A commission deal for session "${this.effectiveSession}" already exists for this consultancy.`;
      this.toastr.warning(this.backendError, 'Duplicate Session');
      return;
    }

    const continuePrev = !!this.form.get('continuePreviousDeal')?.value;
    const payload: ConsultancyCommissionDealRequest = {
      session: this.effectiveSession,
      commissionPercentage: Number(this.form.get('commissionPercentage')?.value),
      continueFromPreviousDeal: continuePrev,
      sourceSession: continuePrev ? this.form.get('sourceDealSession')?.value : undefined
    };

    this.isSubmitting = true;
    const req$ = this.deal?.id
      ? this.consultancyService.updateCommissionDeal(this.consultancyId, this.deal.id, payload)
      : this.consultancyService.createCommissionDeal(this.consultancyId, payload);

    req$.subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        const savedDeal: ConsultancyCommissionDeal = res?.data ?? res;
        const recalcCount = savedDeal?.recalculatedStudentsCount;
        const msg = recalcCount != null
          ? `Commission deal saved. ${recalcCount} student record(s) recalculated.`
          : 'Commission deal saved successfully.';
        this.toastr.success(msg, 'Success');
        this.saved.emit(savedDeal);
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.backendError = err?.error?.message || err?.error?.detail || 'Failed to save commission deal.';
        this.toastr.error(this.backendError, 'Error');
      }
    });
  }

  onClose(): void {
    this.close.emit();
  }
}
