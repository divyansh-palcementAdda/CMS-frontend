import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/admin/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./features/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'admin/admission-management',
    loadComponent: () => import('./features/admission-management/admission-management.component').then(m => m.AdmissionManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'users',
    loadComponent: () => import('./features/user-management/user-management.component').then(m => m.UserManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'institutions',
    loadComponent: () => import('./features/institution-management/institution-management.component').then(m => m.InstitutionManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'institutions/:id',
    loadComponent: () => import('./features/institution-detail/institution-detail.component').then(m => m.InstitutionDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'roles',
    loadComponent: () => import('./features/role-management/role-management.component').then(m => m.RoleManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'courses',
    loadComponent: () => import('./features/course-management/course-management.component').then(m => m.CourseManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'courses/:id',
    loadComponent: () => import('./features/course-detail/course-detail.component').then(m => m.CourseDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'course-types',
    loadComponent: () => import('./features/course-type-management/course-type-management.component').then(m => m.CourseTypeManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'course-types/:id',
    loadComponent: () => import('./features/course-type-detail/course-type-detail.component').then(m => m.CourseTypeDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'consultancy',
    loadComponent: () => import('./features/consultancy-management/consultancy-management.component').then(m => m.ConsultancyManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'consultancy/:id',
    loadComponent: () => import('./features/consultancy-detail/consultancy-detail.component').then(m => m.ConsultancyDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'admissions/:id',
    loadComponent: () => import('./features/admission-detail/admission-detail.component').then(m => m.AdmissionDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'users/:id',
    loadComponent: () => import('./features/user-detail/user-detail.component').then(m => m.UserDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'unmapped',
    loadComponent: () => import('./features/unmapped-records/unmapped-records.component').then(m => m.UnmappedRecordsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'master-data',
    loadComponent: () => import('./features/master-data/master-data.component').then(m => m.MasterDataComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'historical-analytics',
    loadComponent: () => import('./features/historical-course-analytics/historical-course-analytics.component').then(m => m.HistoricalCourseAnalyticsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'lead-sources',
    loadComponent: () => import('./features/lead-source-management/lead-source-management.component').then(m => m.LeadSourceManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'course-target-configurations',
    loadComponent: () => import('./features/course-target-configurations/course-target-configuration-management.component').then(m => m.CourseTargetConfigurationManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'fees',
    loadComponent: () => import('./features/fees-management/fees-management.component').then(m => m.FeesManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'commissions',
    loadComponent: () => import('./features/commission-management/commission-management.component').then(m => m.CommissionManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'reports',
    loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'admin/profile',
    loadComponent: () => import('./features/my-profile/my-profile.component').then(m => m.MyProfileComponent),
    canActivate: [authGuard]  // All authenticated users — no roleGuard restriction
  },
  {
    path: 'location-analytics',
    loadComponent: () => import('./features/location-analytics/location-analytics.component').then(m => m.LocationAnalyticsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/cities',
    loadComponent: () => import('./features/location-analytics/cities/location-analytics-cities.component').then(m => m.LocationAnalyticsCitiesComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/cities/:cityId',
    loadComponent: () => import('./features/location-analytics/city-detail/city-detail.component').then(m => m.CityDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/states',
    loadComponent: () => import('./features/location-analytics/states/location-analytics-states.component').then(m => m.LocationAnalyticsStatesComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/states/:stateId',
    loadComponent: () => import('./features/location-analytics/state-detail/state-detail.component').then(m => m.StateDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/genders',
    loadComponent: () => import('./features/location-analytics/genders/location-analytics-genders.component').then(m => m.LocationAnalyticsGendersComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/genders/:genderId',
    loadComponent: () => import('./features/location-analytics/gender-detail/gender-detail.component').then(m => m.GenderDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/castes',
    loadComponent: () => import('./features/location-analytics/castes/location-analytics-castes.component').then(m => m.LocationAnalyticsCastesComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'location-analytics/castes/:casteId',
    loadComponent: () => import('./features/location-analytics/caste-detail/caste-detail.component').then(m => m.CasteDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  { path: '**', redirectTo: '/admin/dashboard' }

];

