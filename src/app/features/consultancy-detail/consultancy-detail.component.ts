
import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConsultancyService } from '../../core/services/consultancy.service';
import { ConsultancyCommissionDeal, ConsultancyDetail } from '../../core/models/consultancy.model';
import { ToastrService } from 'ngx-toastr';
import { NotificationService } from '../../core/services/notification.service';
import {
  NgApexchartsModule,
  ApexChart,
  ApexXAxis,
  ApexPlotOptions,
  ApexDataLabels,
  ApexFill,
  ApexTooltip,
  ApexYAxis,
  ApexGrid
} from 'ng-apexcharts';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { TopbarComponent } from '../../shared/components/topbar/topbar.component';
import { CourseService } from '../../core/services/course.service';
import { UserService } from '../../core/services/user.service';
import { InstitutionService } from '../../core/services/institution.service';
import { AdmissionService } from '../../core/services/admission.service';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';
import { AddConsultancyModalComponent } from '../consultancy-management/components/add-consultancy-modal/add-consultancy-modal.component';
import { AddUserModalComponent } from '../user-management/components/add-user-modal/add-user-modal.component';
import { CommissionDealModalComponent } from '../consultancy-management/components/commission-deal-modal/commission-deal-modal.component';
import { FeeStatusPipe, FeeStatusClassPipe } from '../../shared/pipes/fee-status.pipe';

/**
 * Component to display detailed information about a specific consultancy.
 */
@Component({
  selector: 'app-consultancy-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule, SidebarComponent, TopbarComponent, ConfirmationModalComponent, AddConsultancyModalComponent, AddUserModalComponent, FeeStatusClassPipe, CommissionDealModalComponent],
  templateUrl: './consultancy-detail.component.html',
  styleUrl: './consultancy-detail.component.scss'
})
export class ConsultancyDetailComponent implements OnInit {
  consultancy: ConsultancyDetail | null = null;
  loading = true;

  // Search and Pagination State
  courseSearch = '';
  coursePage = 1;
  coursePageSize = 5;

  userSearch = '';
  userPage = 1;
  userPageSize = 5;

  instSearch = '';
  instPage = 1;
  instPageSize = 5;

  admSearch = '';
  admPage = 1;
  admPageSize = 5;

  totalAppSearch = '';
  totalAppPage = 1;
  totalAppPageSize = 5;

  cancelledAppSearch = '';
  cancelledAppPage = 1;
  cancelledAppPageSize = 5;

  totalAdmSearch = '';
  totalAdmPage = 1;
  totalAdmPageSize = 5;

  cancelledAdmSearch = '';
  cancelledAdmPage = 1;
  cancelledAdmPageSize = 5;

  yearlyPage = 1;
  yearlyPageSize = 5;

  // Actions
  showAddModal = false;
  showDeleteModal = false;
  showRepresentativesModal = false;
  showEditUserModal = false;
  editUserId: number | null = null;
  itemToDelete: any = null;
  deleteType: 'consultancy' | 'course' | 'user' | 'institution' | 'admission' | 'commissionDeal' = 'consultancy';
  exporting: { [key: string]: boolean } = {};

  // Session-wise Commission Deals
  commissionDeals: ConsultancyCommissionDeal[] = [];
  showCommissionDealModal = false;
  editingCommissionDeal: ConsultancyCommissionDeal | null = null;

  // Chart Options
  public chartOptions: {
    chart: ApexChart;
    xaxis: ApexXAxis;
    plotOptions: ApexPlotOptions;
    dataLabels: ApexDataLabels;
    fill: ApexFill;
    tooltip: ApexTooltip;
    series: any[];
    colors: string[];
    yaxis: ApexYAxis;
    grid: ApexGrid;
  } = {
      series: [{
        name: 'Admission count',
        data: []
      }],
      chart: {
        type: 'bar',
        height: 350,
        toolbar: { show: false },
        fontFamily: 'Inter, sans-serif',
        animations: { enabled: true, speed: 800 }
      },
      plotOptions: {
        bar: {
          columnWidth: '35%',
          borderRadius: 8,
          distributed: false
        }
      },
      dataLabels: {
        enabled: false
      },
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'light',
          type: "vertical",
          shadeIntensity: 0.5,
          gradientToColors: ['#8B5CF6'],
          inverseColors: false,
          opacityFrom: 1,
          opacityTo: 0.9,
          stops: [0, 100]
        }
      },
      colors: ['#6366F1'],
      xaxis: {
        categories: [],
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
          style: { colors: '#64748B', fontSize: '12px', fontWeight: 500 },
          rotate: -45,
          trim: true
        }
      },
      yaxis: {
        labels: {
          style: { colors: '#64748B', fontSize: '12px' }
        }
      },
      grid: {
        borderColor: '#F1F5F9',
        strokeDashArray: 4,
        xaxis: { lines: { show: false } }
      },
      tooltip: {
        theme: 'light',
        y: { formatter: (val: number) => `${val} Admissions` }
      }
    };

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private consultancyService: ConsultancyService,
    private courseService: CourseService,
    private userService: UserService,
    private institutionService: InstitutionService,
    private admissionService: AdmissionService,
    private location: Location,
    private toastr: ToastrService,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.fetchConsultancy(id);
    }
  }

  fetchConsultancy(id: number): void {
    this.loading = true;
    this.consultancyService.getConsultancyById(id).subscribe({
      next: (data) => {
        // Safe initialization of categorized lists
        data.totalApplicationsList = data.totalApplicationsList || [];
        data.cancelledApplicationsList = data.cancelledApplicationsList || [];
        data.totalAdmissionsList = data.totalAdmissionsList || [];
        data.cancelledAdmissionsList = data.cancelledAdmissionsList || [];
        console.log(data);
        console.log(data.totalApplicationsList);
        console.log(data.cancelledApplicationsList);
        console.log(data.totalAdmissionsList);
        console.log(data.cancelledAdmissionsList);
        this.consultancy = data;
        this.commissionDeals = data.commissionDeals || [];
        this.updateChartData(data);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching consultancy:', err);
        this.loading = false;
      }
    });
  }

  updateChartData(data: ConsultancyDetail): void {
    if (data.topCourses && data.topCourses.length > 0) {
      this.chartOptions.series = [{
        name: 'Admission count',
        data: data.topCourses.map(c => c.value)
      }];
      this.chartOptions.xaxis = {
        ...this.chartOptions.xaxis,
        categories: data.topCourses.map(c => c.label)
      };
    }
  }

  // Helper Getters for Tables (Filtering + Pagination)
  get representativeNames(): string[] {
    return (this.consultancy?.representativeNames || []).filter(name => !!name?.trim());
  }

  findRepresentativeByName(name: string) {
    const normalized = name.trim().toLowerCase();
    return this.consultancy?.representatives?.find(
      r => r.name?.trim().toLowerCase() === normalized
    );
  }

  get filteredCourses() {
    if (!this.consultancy?.courses) return [];
    return this.consultancy.courses.filter(c =>
      c.name?.toLowerCase().includes(this.courseSearch.toLowerCase()) ||
      c.institution?.toLowerCase().includes(this.courseSearch.toLowerCase())
    );
  }

  get paginatedCourses() {
    const start = (this.coursePage - 1) * this.coursePageSize;
    return this.filteredCourses.slice(start, start + this.coursePageSize);
  }

  get filteredUsers() {
    if (!this.consultancy?.representatives) return [];
    return this.consultancy.representatives.filter(r =>
      r.name?.toLowerCase().includes(this.userSearch.toLowerCase()) ||
      r.email?.toLowerCase().includes(this.userSearch.toLowerCase())
    );
  }

  get paginatedUsers() {
    const start = (this.userPage - 1) * this.userPageSize;
    return this.filteredUsers.slice(start, start + this.userPageSize);
  }

  get filteredInstitutions() {
    if (!this.consultancy?.institutionsOverview) return [];
    return this.consultancy.institutionsOverview.filter(i =>
      i.institutionName?.toLowerCase().includes(this.instSearch.toLowerCase()) ||
      i.courseName?.toLowerCase().includes(this.instSearch.toLowerCase())
    );
  }

  get paginatedInstitutions() {
    const start = (this.instPage - 1) * this.instPageSize;
    return this.filteredInstitutions.slice(start, start + this.instPageSize);
  }

  get filteredAdmissions() {
    if (!this.consultancy?.allAdmissions) return [];
    return this.consultancy.allAdmissions.filter(a =>
      a.studentName?.toLowerCase().includes(this.admSearch.toLowerCase()) ||
      a.courseName?.toLowerCase().includes(this.admSearch.toLowerCase())
    );
  }

  get paginatedAdmissions() {
    const start = (this.admPage - 1) * this.admPageSize;
    return this.filteredAdmissions.slice(start, start + this.admPageSize);
  }

  // Total Applications
  get filteredTotalApplications() {
    if (!this.consultancy?.totalApplicationsList) return [];
    return this.consultancy.totalApplicationsList.filter(a =>
      a.studentName?.toLowerCase().includes(this.totalAppSearch.toLowerCase()) ||
      a.courseName?.toLowerCase().includes(this.totalAppSearch.toLowerCase())
    );
  }
  get paginatedTotalApplications() {
    const start = (this.totalAppPage - 1) * this.totalAppPageSize;
    return this.filteredTotalApplications.slice(start, start + this.totalAppPageSize);
  }

  // Cancelled Applications
  get filteredCancelledApplications() {
    if (!this.consultancy?.cancelledApplicationsList) return [];
    return this.consultancy.cancelledApplicationsList.filter(a =>
      a.studentName?.toLowerCase().includes(this.cancelledAppSearch.toLowerCase()) ||
      a.courseName?.toLowerCase().includes(this.cancelledAppSearch.toLowerCase())
    );
  }
  get paginatedCancelledApplications() {
    const start = (this.cancelledAppPage - 1) * this.cancelledAppPageSize;
    return this.filteredCancelledApplications.slice(start, start + this.cancelledAppPageSize);
  }

  // Total Admissions
  get filteredTotalAdmissions() {
    if (!this.consultancy?.totalAdmissionsList) return [];
    return this.consultancy.totalAdmissionsList.filter(a =>
      a.studentName?.toLowerCase().includes(this.totalAdmSearch.toLowerCase()) ||
      a.courseName?.toLowerCase().includes(this.totalAdmSearch.toLowerCase())
    );
  }
  get paginatedTotalAdmissions() {
    const start = (this.totalAdmPage - 1) * this.totalAdmPageSize;
    return this.filteredTotalAdmissions.slice(start, start + this.totalAdmPageSize);
  }

  // Cancelled Admissions
  get filteredCancelledAdmissions() {
    if (!this.consultancy?.cancelledAdmissionsList) return [];
    return this.consultancy.cancelledAdmissionsList.filter(a =>
      a.studentName?.toLowerCase().includes(this.cancelledAdmSearch.toLowerCase()) ||
      a.courseName?.toLowerCase().includes(this.cancelledAdmSearch.toLowerCase())
    );
  }
  get paginatedCancelledAdmissions() {
    const start = (this.cancelledAdmPage - 1) * this.cancelledAdmPageSize;
    return this.filteredCancelledAdmissions.slice(start, start + this.cancelledAdmPageSize);
  }

  get paginatedYearlyAdmissions() {
    if (!this.consultancy?.yearlyAdmissions) return [];
    const start = (this.yearlyPage - 1) * this.yearlyPageSize;
    return this.consultancy.yearlyAdmissions.slice(start, start + this.yearlyPageSize);
  }

  // Pagination Controls
  changePage(table: 'course' | 'user' | 'inst' | 'adm' | 'yearly' | 'totalApp' | 'cancelledApp' | 'totalAdm' | 'cancelledAdm', direction: number) {
    if (table === 'course') this.coursePage += direction;
    if (table === 'user') this.userPage += direction;
    if (table === 'inst') this.instPage += direction;
    if (table === 'adm') this.admPage += direction;
    if (table === 'yearly') this.yearlyPage += direction;
    if (table === 'totalApp') this.totalAppPage += direction;
    if (table === 'cancelledApp') this.cancelledAppPage += direction;
    if (table === 'totalAdm') this.totalAdmPage += direction;
    if (table === 'cancelledAdm') this.cancelledAdmPage += direction;
  }

  getTotalPages(total: number, size: number) {
    return Math.ceil(total / size) || 1;
  }

  goBack() {
    this.location.back();
  }

  scrollToTable(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  onEdit() {
    this.showAddModal = true;
  }

  onEditSuccess() {
    this.showAddModal = false;
    if (this.consultancy?.id) {
      this.fetchConsultancy(this.consultancy.id);
    }
  }

  // Session-Wise Commission Deal Actions
  openAddCommissionDeal() {
    this.editingCommissionDeal = null;
    this.showCommissionDealModal = true;
  }

  openEditCommissionDeal(deal: ConsultancyCommissionDeal) {
    this.editingCommissionDeal = deal;
    this.showCommissionDealModal = true;
  }

  closeCommissionDealModal() {
    this.showCommissionDealModal = false;
    this.editingCommissionDeal = null;
  }

  onCommissionDealSaved() {
    this.showCommissionDealModal = false;
    this.editingCommissionDeal = null;
    if (this.consultancy?.id) {
      this.fetchConsultancy(this.consultancy.id);
    }
  }

  get currentYearString(): string {
    return String(new Date().getFullYear());
  }

  get currentSessionDeal(): ConsultancyCommissionDeal | null {
    const deals = this.commissionDeals || [];
    const curr = this.currentYearString;
    const exact = deals.find(d => (d.session || '').trim().toLowerCase() === curr.toLowerCase());
    if (exact) return exact;
    return deals.find(d => (d.session || '').trim().startsWith(curr)) || null;
  }

  get displayedCommissionPercentage(): number {
    if (this.currentSessionDeal) {
      return this.currentSessionDeal.commissionPercentage;
    }
    if (this.consultancy?.effectiveCurrentCommissionPercentage != null) {
      return this.consultancy.effectiveCurrentCommissionPercentage;
    }
    return this.consultancy?.commissionPercentage ?? 0;
  }

  get displayedCommissionLabel(): string {
    if (this.currentSessionDeal) {
      return `Current Commission % (${this.currentSessionDeal.session})`;
    }
    if (this.consultancy?.currentDealSession) {
      return `Current Commission % (${this.consultancy.currentDealSession})`;
    }
    return 'Global Commission %';
  }

  get displayedCommissionDescription(): string {
    const fallback = this.consultancy?.commissionPercentage ?? 0;
    if (this.currentSessionDeal) {
      return `Active deal for Session ${this.currentSessionDeal.session} • Global fallback: ${fallback}%`;
    }
    if (this.consultancy?.currentDealSession) {
      return `Active deal for Session ${this.consultancy.currentDealSession} • Global fallback: ${fallback}%`;
    }
    return 'Fallback when no session deal exists';
  }

  async deleteCommissionDeal(deal: ConsultancyCommissionDeal) {
    if (!this.consultancy?.id || !deal.id) return;
    const confirmed = await this.notificationService.confirm(
      'Delete Commission Deal',
      `Are you sure you want to delete the ${deal.session} commission deal (${deal.commissionPercentage}%)? Eligible students in session ${deal.session} will revert to the global fallback (${this.consultancy.commissionPercentage ?? 0}%).`,
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.consultancyService.deleteCommissionDeal(this.consultancy.id, deal.id).subscribe({
      next: () => {
        this.toastr.success(`Commission deal for session ${deal.session} deleted and students recalculated.`, 'Deleted');
        this.fetchConsultancy(this.consultancy!.id!);
      },
      error: (err: any) => {
        this.toastr.error(err?.error?.message || 'Failed to delete commission deal.', 'Error');
      }
    });
  }

  onDelete() {
    this.itemToDelete = this.consultancy;
    this.deleteType = 'consultancy';
    this.showDeleteModal = true;
  }

  // Table Actions
  onViewCourse(id: number) { this.router.navigate(['/courses', id]); }
  onEditCourse(id: number) { this.router.navigate(['/course-management'], { fragment: 'edit' }); }
  onDeleteCourse(course: any) { this.itemToDelete = course; this.deleteType = 'course'; this.showDeleteModal = true; }

  onViewUser(id: number) { this.router.navigate(['/users', id]); }
  onEditUser(id: number) { this.router.navigate(['/users'], { fragment: 'edit' }); }
  onDeleteUser(user: any) { this.itemToDelete = user; this.deleteType = 'user'; this.showDeleteModal = true; }

  openEditUserModal(id: number) {
    this.showRepresentativesModal = false;
    this.editUserId = id;
    this.showEditUserModal = true;
  }

  onUserEditSuccess() {
    this.showEditUserModal = false;
    this.editUserId = null;
    this.fetchConsultancy(Number(this.route.snapshot.paramMap.get('id')));
  }

  onViewInstitution(id: number) { this.router.navigate(['/institutions', id]); }
  onEditInstitution(id: number) { this.router.navigate(['/institution-management'], { fragment: 'edit' }); }
  onDeleteInstitution(inst: any) { this.itemToDelete = inst; this.deleteType = 'institution'; this.showDeleteModal = true; }

  onViewAdmission(id: number) { this.router.navigate(['/admissions', id]); }
  onEditAdmission(id: number) { this.router.navigate(['/admission-management'], { fragment: 'edit' }); }
  onDeleteAdmission(adm: any) { this.itemToDelete = adm; this.deleteType = 'admission'; this.showDeleteModal = true; }

  cancelDelete() {
    this.itemToDelete = null;
    this.showDeleteModal = false;
  }

  confirmDelete() {
    if (!this.itemToDelete) return;
    this.loading = true;
    let deleteObservable;

    switch (this.deleteType) {
      case 'consultancy':
        deleteObservable = this.consultancyService.deleteConsultancy(this.itemToDelete.id);
        break;
      case 'course':
        deleteObservable = this.courseService.deleteCourse(this.itemToDelete.id);
        break;
      case 'user':
        deleteObservable = this.userService.deleteUser(this.itemToDelete.id);
        break;
      case 'institution':
        deleteObservable = this.institutionService.deleteInstitution(this.itemToDelete.id);
        break;
      case 'admission':
        deleteObservable = this.admissionService.deleteAdmission(this.itemToDelete.id);
        break;
      default:
        this.loading = false;
        this.showDeleteModal = false;
        return;
    }

    deleteObservable.subscribe({
      next: () => {
        this.showDeleteModal = false;
        this.itemToDelete = null;
        if (this.deleteType === 'consultancy') {
          this.router.navigate(['/consultancy']);
        } else {
          this.fetchConsultancy(Number(this.route.snapshot.paramMap.get('id')));
        }
      },
      error: (err: any) => {
        console.error(`Error deleting ${this.deleteType}`, err);
        this.loading = false;
        this.showDeleteModal = false;
      }
    });
  }

  downloadExcel(tab: string) {
    this.exporting[tab] = true;

    let search = '';
    let source = '';
    let scholar: boolean | null = null;

    if (tab === 'remaining_applications') {
      search = this.totalAppSearch;
    } else if (tab === 'cancelled_applications') {
      search = this.cancelledAppSearch;
    } else if (tab === 'confirmed_admissions') {
      search = this.totalAdmSearch;
    } else if (tab === 'cancelled_admissions') {
      search = this.cancelledAdmSearch;
    } else if (tab === 'total_applications') {
      search = this.admSearch;
    }

    if (!this.consultancy?.id) return;

    this.consultancyService.exportConsultancyStudents(this.consultancy.id, tab, search, source, scholar)
      .subscribe({
        next: (blob: Blob) => {
          this.exporting[tab] = false;
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;

          const now = new Date();
          const pad = (n: number) => n.toString().padStart(2, '0');
          const timestamp = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
          a.download = `consultancy_${tab}_${timestamp}.xlsx`;

          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        },
        error: (err) => {
          console.error('Failed to export Excel', err);
          this.exporting[tab] = false;
          alert('Failed to export Excel data. Please try again.');
        }
      });
  }
}
