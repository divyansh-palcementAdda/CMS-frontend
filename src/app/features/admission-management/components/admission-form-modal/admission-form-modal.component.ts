import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AdmissionService } from '../../../../core/services/admission.service';
import { ConsultancyService } from '../../../../core/services/consultancy.service';
import { InstitutionService } from '../../../../core/services/institution.service';
import { CourseService } from '../../../../core/services/course.service';
import { UserService } from '../../../../core/services/user.service';
import { LocationService } from '../../../../core/services/location.service';
import { LeadSourceService } from '../../../../core/services/lead-source.service';

@Component({
  selector: 'app-admission-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admission-form-modal.component.html',
  styleUrls: ['./admission-form-modal.component.scss']
})
export class AdmissionFormModalComponent implements OnInit, OnChanges {
  @Input() isVisible = false;
  @Input() studentId?: number | null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private admissionService = inject(AdmissionService);
  private consultancyService = inject(ConsultancyService);
  private institutionService = inject(InstitutionService);
  private courseService = inject(CourseService);
  private userService = inject(UserService);
  private locationService = inject(LocationService);
  private leadSourceService = inject(LeadSourceService);
  private toastr = inject(ToastrService);

  admissionForm: FormGroup;
  backendErrors: { [key: string]: string } = {};
  currentStep = 1;
  activeTab: 'single' | 'bulk' = 'single';
  isEditMode = false;
  isSaving = false;
  isUploading = false;
  isSameAsMobile = false;

  private originalSourceSnapshot: {
    admissionSource: string;
    consultancyId: number | null;
    admittedByUserId: number | null;
  } | null = null;

  // Dropdown Data
  allConsultancies: any[] = [];
  filteredConsultancies: any[] = [];
  allUsers: any[] = [];
  filteredUsers: any[] = [];
  institutions: any[] = [];
  courses: any[] = [];
  filteredCourses: any[] = [];
  activeLeadSources: any[] = [];
  sessions: string[] = (() => {
    const currentYear = new Date().getFullYear();
    const result = [];
    for (let i = 4; i >= -1; i--) {
      result.push((currentYear - i).toString());
    }
    return result;
  })();


  // Location Data
  states: string[] = [];
  cities: string[] = [];
  isLoadingCities = false;

  // Bulk Upload State
  selectedFile: File | null = null;
  bulkResponse: any = null;
  isDragging = false;

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.validateAndSetFile(file);
    }
  }

  private validateAndSetFile(file: File): void {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'xls') {
      alert('Only Excel (.xlsx, .xls) files are allowed');
      return;
    }
    this.selectedFile = file;
    this.bulkResponse = null;
  }

  constructor() {
    this.admissionForm = this.initForm();
  }

  ngOnInit(): void {
    this.loadDropdownData();
    this.loadStates();
    this.setupScholarDiscountLogic();
    this.setupDuplicateFormLogic();
    this.setupRelationshipFiltering();
    this.setupLocationListeners();
    this.adjustValidators();
  }

  private setupLocationListeners(): void {
    // State change listener
    this.admissionForm.get('state')?.valueChanges.subscribe(state => {
      this.onStateChange(state);
    });

    // City change listener
    this.admissionForm.get('city')?.valueChanges.subscribe(city => {
      if (this.admissionForm.get('city')?.dirty) {
        this.fetchLocationByCity(city);
      }
    });
  }

  private setupRelationshipFiltering(): void {
    // 1. Source Listener
    this.admissionForm.get('admissionSource')?.valueChanges.subscribe(source => {
      this.resetRelationshipFilters();
    });

    // 2. Consultancy -> Users Filter
    this.admissionForm.get('consultancyId')?.valueChanges.subscribe(consultancyId => {
      if (this.admissionForm.get('admissionSource')?.value === 'CONSULTANCY' && consultancyId) {
        this.filterUsersByConsultancy(Number(consultancyId));
      } else if (!consultancyId) {
        this.filteredUsers = [...this.allUsers];
      }
    });

    // 3. User -> Consultancy Filter
    this.admissionForm.get('admittedByUserId')?.valueChanges.subscribe(userId => {
      if (this.admissionForm.get('admissionSource')?.value === 'CONSULTANCY' && userId && !this.admissionForm.get('consultancyId')?.value) {
        this.filterConsultanciesByUser(Number(userId));
      } else if (!userId && !this.admissionForm.get('consultancyId')?.value) {
        this.filteredConsultancies = [...this.allConsultancies];
      }
    });
  }

  private filterUsersByConsultancy(consultancyId: number): void {
    this.consultancyService.getConsultancyById(consultancyId).subscribe(detail => {
      if (detail && detail.representatives) {
        const mappedUserNames = detail.representatives.map(r => r.name);
        this.filteredUsers = this.allUsers.filter(u => mappedUserNames.includes(u.fullName));
      }
    });
  }

  private filterConsultanciesByUser(userId: number): void {
    this.userService.getUserById(userId).subscribe(user => {
      if (user && user.consultancies) {
        const mappedConsultancyIds = user.consultancies.map(c => c.id);
        this.filteredConsultancies = this.allConsultancies.filter(c => mappedConsultancyIds.includes(c.id));
      }
    });
  }

  private resetRelationshipFilters(): void {
    this.filteredUsers = [...this.allUsers];
    this.filteredConsultancies = [...this.allConsultancies];
  }

  private setupScholarDiscountLogic(): void {
    this.admissionForm.get('isScholar')?.valueChanges.subscribe(isScholar => {
      if (isScholar) {
        this.admissionForm.patchValue({
          discountType: null,
          discountValue: 0
        }, { emitEvent: false });
      }
    });
  }

  private setupDuplicateFormLogic(): void {
    this.admissionForm.get('isDuplicateForm')?.valueChanges.subscribe(isDuplicate => {
      if (!isDuplicate) {
        this.admissionForm.patchValue({
          duplicateRemarks: ''
        }, { emitEvent: false });
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isVisible']?.currentValue) {
      this.resetModal();
      if (this.studentId) {
        this.isEditMode = true;
        this.activeTab = 'single';
        this.loadStudentData(this.studentId);
      } else {
        this.isEditMode = false;
      }
      this.adjustValidators();
    }
  }

  private adjustValidators(): void {
    const fields = [
      'fullName', 'dateOfBirth', 'gender', 'email', 'phoneNumber', 
      'city', 'state', 'address', 'admissionSource', 'leadSourceId',
      'admittedByUserId', 'institutionId', 'courseId', 'admissionDate'
    ];

    fields.forEach(fieldName => {
      const control = this.admissionForm.get(fieldName);
      if (control) {
        if (this.isEditMode) {
          control.clearValidators();
          // Keep non-required validators
          if (fieldName === 'fullName') control.setValidators([Validators.minLength(2)]);
          if (fieldName === 'email') control.setValidators([Validators.email]);
          if (fieldName === 'phoneNumber') control.setValidators([Validators.pattern('^[6-9]\\d{9}$')]);
          if (fieldName === 'address') control.setValidators([Validators.minLength(5)]);
        } else {
          // Add required validators back
          if (fieldName === 'fullName') control.setValidators([Validators.required, Validators.minLength(2)]);
          else if (fieldName === 'dateOfBirth') control.setValidators([Validators.required]);
          else if (fieldName === 'gender') control.setValidators([Validators.required]);
          else if (fieldName === 'email') control.setValidators([Validators.required, Validators.email]);
          else if (fieldName === 'phoneNumber') control.setValidators([Validators.required, Validators.pattern('^[6-9]\\d{9}$')]);
          else if (fieldName === 'city') control.setValidators([Validators.required]);
          else if (fieldName === 'state') control.setValidators([Validators.required]);
          else if (fieldName === 'address') control.setValidators([Validators.required, Validators.minLength(5)]);
          else if (fieldName === 'admissionSource') control.setValidators([Validators.required]);
          else if (fieldName === 'leadSourceId') control.setValidators([Validators.required]);
          else if (fieldName === 'admittedByUserId') control.setValidators([Validators.required]);
          else if (fieldName === 'institutionId') control.setValidators([Validators.required]);
          else if (fieldName === 'courseId') control.setValidators([Validators.required]);
          else if (fieldName === 'admissionDate') control.setValidators([Validators.required]);
        }
        control.updateValueAndValidity();
      }
    });
  }

  private initForm(): FormGroup {
    return this.fb.group({
      // Step 1: Personal
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      fatherName: [''],
      motherName: [''],
      dateOfBirth: ['', Validators.required],
      gender: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern('^[6-9]\\d{9}$')]],
      alternatePhone: ['', Validators.pattern('^[6-9]\\d{9}$')],
      whatsappPhoneNo: ['', Validators.pattern('^[6-9]\\d{9}$')],
      city: ['', Validators.required],
      state: ['', Validators.required],
      address: ['', [Validators.required, Validators.minLength(5)]],

      // Education & Category Details
      recentEducation: [''],
      eduStatus: [''],
      board: [''],
      customBoard: [''],
      schoolOrCollegeName: [''],
      casteCategory: [''],
      customCasteCategory: [''],

      // Step 2: Admission
      enrollmentId: ['', [Validators.required]],
      admissionSource: ['USER', Validators.required],
      leadSourceId: [null, Validators.required],
      consultancyId: [null],
      admittedByUserId: ['', Validators.required],
      institutionId: ['', Validators.required],
      courseId: ['', Validators.required],
      admissionDate: [new Date().toISOString().split('T')[0], Validators.required],
      session: [''],
      discountType: [null],
      discountValue: [0],
      isScholar: [false],
      scholarshipDetails: [''],
      counselorName: [''],
      sourceNarration: ['', Validators.maxLength(1000)],
      isDuplicateForm: [false],
      duplicateRemarks: ['']
    });
  }

  private loadDropdownData(): void {
    this.consultancyService.getConsultancyData().subscribe(data => {
      this.allConsultancies = data.consultancies;
      this.filteredConsultancies = [...this.allConsultancies];
    });
    this.userService.getUsersData().subscribe(data => {
      this.allUsers = data.users;
      this.filteredUsers = [...this.allUsers];
    });
    this.institutionService.getInstitutionsData().subscribe(data => this.institutions = data.institutions);
    this.courseService.getAllCourses()?.subscribe(data => this.courses = data);
    this.leadSourceService.getActive().subscribe(res => this.activeLeadSources = res.data);
  }

  private loadStates() {
    this.locationService.getAllStates().subscribe(res => this.states = res);
  }

  private onStateChange(state: string) {
    if (!state) {
      this.cities = [];
      return;
    }
    this.isLoadingCities = true;
    this.locationService.getCitiesByState(state).subscribe({
      next: (res) => {
        this.cities = res;
        this.isLoadingCities = false;
      },
      error: () => this.isLoadingCities = false
    });
  }

  private fetchLocationByCity(city: string) {
    if (!city) return;
    this.locationService.getLocationByCity(city).subscribe(res => {
      if (res && (!this.admissionForm.get('state')?.value)) {
        this.admissionForm.patchValue({
          state: res.state
        }, { emitEvent: false });
      }
    });
  }

  private loadStudentData(id: number): void {
    this.admissionService.getAdmissionById(id).subscribe({
      next: (data) => {
        let boardVal = data.board;
        let customBoardVal = '';
        if (boardVal && !['CBSE', 'ICSE', 'MP Board', 'State Board'].includes(boardVal)) {
          boardVal = 'Other';
          customBoardVal = data.board;
        }

        let casteVal = data.casteCategory;
        let customCasteVal = '';
        if (casteVal && !['General', 'OBC', 'SC', 'ST', 'EWS'].includes(casteVal)) {
          casteVal = 'Other';
          customCasteVal = data.casteCategory;
        }

        this.originalSourceSnapshot = {
          admissionSource: data.admissionSource || '',
          consultancyId: data.consultancyId ? Number(data.consultancyId) : null,
          admittedByUserId: data.admittedByUserId ? Number(data.admittedByUserId) : null
        };

        this.admissionForm.patchValue({
          ...data,
          sourceNarration: '',
          board: boardVal || '',
          customBoard: customBoardVal,
          casteCategory: casteVal || '',
          customCasteCategory: customCasteVal
        });
        if (data.institutionId) {
          this.onInstitutionChange();
          // Ensure courseId is set AFTER filteredCourses are loaded
          setTimeout(() => this.admissionForm.get('courseId')?.setValue(data.courseId), 100);
        }
        this.isSameAsMobile = data.phoneNumber === data.whatsappPhoneNo;
      },
      error: (err) => {
        this.toastr.error('Failed to load student details', 'Error');
        this.onClose();
      }
    });
  }

  onInstitutionChange(): void {
    const instId = this.admissionForm.get('institutionId')?.value;
    if (instId) {
      this.institutionService.getInstitutionCourses(Number(instId)).subscribe(courses => {
        this.filteredCourses = courses;
      });
    } else {
      this.filteredCourses = [];
    }
  }

  toggleSameAsMobile(): void {
    this.isSameAsMobile = !this.isSameAsMobile;
    if (this.isSameAsMobile) {
      const mobile = this.admissionForm.get('phoneNumber')?.value;
      this.admissionForm.patchValue({
        whatsappPhoneNo: mobile,
        alternatePhone: mobile
      });
    }
  }

  nextStep(): void {
    if (this.currentStep === 1) {
      this.backendErrors = {};
      // Validate Step 1 fields
      const step1Fields = ['fullName', 'enrollmentId', 'dateOfBirth', 'gender', 'email', 'phoneNumber', 'city', 'state', 'address'];
      let isValid = true;
      step1Fields.forEach(field => {
        const control = this.admissionForm.get(field);
        if (control?.invalid) {
          control.markAsTouched();
          isValid = false;
        }
      });
      if (isValid) this.currentStep = 2;
    }
  }

  prevStep(): void {
    if (this.currentStep === 2) this.currentStep = 1;
  }

  setTab(tab: 'single' | 'bulk'): void {
    if (!this.isEditMode) {
      this.activeTab = tab;
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.bulkResponse = null;
    }
  }

  removeFile(): void {
    this.selectedFile = null;
    this.bulkResponse = null;
  }

  uploadBulk(): void {
    if (!this.selectedFile) return;
    this.isUploading = true;
    this.admissionService.bulkUpload(this.selectedFile).subscribe({
      next: (res: any) => {
        this.isUploading = false;
        this.bulkResponse = res;
        alert('Bulk upload completed!');
      },
      error: (err: any) => {
        this.isUploading = false;
        alert(err.error?.message || 'Bulk upload failed');
      }
    });
  }

  downloadTemplate(): void {
    this.admissionService.downloadTemplate();
  }

  hasSourceAssignmentChanged(): boolean {
    if (!this.isEditMode || !this.originalSourceSnapshot) {
      return false;
    }
    const currSource = this.admissionForm.get('admissionSource')?.value || '';
    const currCon = this.admissionForm.get('consultancyId')?.value;
    const currUser = this.admissionForm.get('admittedByUserId')?.value;
    const normalizedCon = currSource === 'CONSULTANCY' && currCon ? Number(currCon) : null;
    const normalizedUser = currSource !== 'UNMAPPED' && currUser ? Number(currUser) : null;

    return currSource !== this.originalSourceSnapshot.admissionSource
      || normalizedCon !== this.originalSourceSnapshot.consultancyId
      || normalizedUser !== this.originalSourceSnapshot.admittedByUserId;
  }

  get shouldShowSourceNarration(): boolean {
    if (this.isEditMode) {
      return this.hasSourceAssignmentChanged();
    }
    return this.admissionForm.get('admissionSource')?.value !== 'UNMAPPED';
  }

  get sourceNarrationLength(): number {
    return (this.admissionForm.get('sourceNarration')?.value || '').length;
  }

  onSubmit(): void {
    if (this.admissionForm.invalid) {
      this.admissionForm.markAllAsTouched();
      this.toastr.warning('Please check all required fields', 'Form Invalid');
      return;
    }

    const rawNarration: string = (this.admissionForm.get('sourceNarration')?.value || '').trim();
    if (rawNarration.length > 1000) {
      this.currentStep = 2;
      this.toastr.warning('Source narration cannot exceed 1000 characters.', 'Validation Error');
      return;
    }
    if (this.isEditMode && this.hasSourceAssignmentChanged() && !rawNarration) {
      this.currentStep = 2;
      this.admissionForm.get('sourceNarration')?.markAsTouched();
      this.toastr.warning('Please provide a Source Narration explaining why the source/assignment changed.', 'Source Narration Required');
      return;
    }

    this.isSaving = true;
    this.backendErrors = {};
    const data = { ...this.admissionForm.value };

    // Cleanup: Convert empty strings to null for backend enum/number compatibility
    if (data.discountType === '') data.discountType = null;
    if (data.admittedByUserId === '') data.admittedByUserId = null;
    if (data.consultancyId === '') data.consultancyId = null;
    if (rawNarration) {
      data.sourceNarration = rawNarration;
    } else {
      delete data.sourceNarration;
    }

    if (data.board === 'Other') {
      data.board = data.customBoard;
    }
    if (data.casteCategory === 'Other') {
      data.casteCategory = data.customCasteCategory;
    }
    delete data.customBoard;
    delete data.customCasteCategory;

    const request = this.isEditMode
      ? this.admissionService.updateAdmission(this.studentId!, data)
      : this.admissionService.createAdmission(data);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.toastr.success(this.isEditMode ? 'Admission updated successfully!' : 'Admission created successfully!', 'Success');
        this.saved.emit();
        this.onClose();
      },
      error: (err) => {
        this.isSaving = false;
        console.error(err);
        if (err.error?.errors) {
          this.backendErrors = err.error.errors;
          this.toastr.error('Validation failed. Please check individual fields.', 'Error');
          
          // If errors are on Step 1, go back
          const step1Fields = ['fullName', 'dateOfBirth', 'gender', 'email', 'phoneNumber', 'city', 'state', 'address'];
          const hasStep1Errors = Object.keys(this.backendErrors).some(key => step1Fields.includes(key));
          if (hasStep1Errors) {
            this.currentStep = 1;
          }
        } else {
          this.toastr.error(err.error?.detail || err.error?.message || 'Operation failed', 'Error');
        }

        // Redirect back even on error as requested
        setTimeout(() => this.onClose(), 3000);
      }
    });
  }

  onClose(): void {
    this.close.emit();
  }

  private resetModal(): void {
    this.admissionForm.reset(this.initForm().value);
    this.currentStep = 1;
    this.activeTab = 'single';
    this.selectedFile = null;
    this.bulkResponse = null;
    this.isSameAsMobile = false;
    this.originalSourceSnapshot = null;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.admissionForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
