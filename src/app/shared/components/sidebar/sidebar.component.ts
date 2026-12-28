import { Component, signal, inject, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { routes } from '../../../app.routes';

export interface NavItem {
  label: string;
  icon: string | SafeHtml;
  path: string;
  queryParams?: any;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <!-- Desktop & Tablet Sidebar Layout -->
    <aside class="sidebar" [class.collapsed]="collapsed()">
      <div class="sidebar-logo-area">
        <a routerLink="/admin/dashboard" class="logo-container">
          <img src="/assets/logo.png" alt="Logo" class="logo-img">
        </a>
        <button class="sidebar-collapse-btn" (click)="toggleCollapse()">
          <svg width="100%" height="100%" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 0C12.6522 0 15.1957 1.05357 17.0711 2.92893C18.9464 4.8043 20 7.34784 20 10C20 11.3132 19.7413 12.6136 19.2388 13.8268C18.7362 15.0401 17.9997 16.1425 17.0711 17.0711C15.1957 18.9464 12.6522 20 10 20C7.34784 20 4.8043 18.9464 2.92893 17.0711C1.05357 15.1957 0 12.6522 0 10C0 8.68678 0.258658 7.38642 0.761205 6.17317C1.26375 4.95991 2.00035 3.85752 2.92893 2.92893C3.85752 2.00035 4.95991 1.26375 6.17317 0.761204C7.38642 0.258657 8.68678 0 10 0ZM13.4 14.6L8.8 10L13.4 5.4L12 4L6 10L12 16L13.4 14.6Z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <nav class="sidebar-nav">
        <ul class="sidebar-menu">
          <li *ngFor="let item of getFilteredNavItems()" class="sidebar-menu-item">
            <a [routerLink]="item.path" 
               [queryParams]="item.queryParams"
               routerLinkActive="active"
               [routerLinkActiveOptions]="{exact: item.path === '/admin/dashboard'}"
               class="sidebar-menu-link" [title]="item.label">
              <span class="nav-icon" [innerHTML]="item.icon"></span>
              <span class="nav-label" *ngIf="!collapsed()">{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </nav>
    </aside>

    <!-- Mobile Floating Bottom Navigation Dock -->
    <div class="mobile-bottom-bar" *ngIf="!filterDrawerOpen()">
      <div class="bottom-bar-container">
        <a *ngFor="let item of bottomBarItems"
           [routerLink]="item.path"
           [queryParams]="item.queryParams"
           routerLinkActive="active"
           [routerLinkActiveOptions]="{exact: item.path === '/admin/dashboard'}"
           class="bottom-bar-item">
          <span class="bottom-bar-icon" [innerHTML]="item.icon"></span>
          <span class="bottom-bar-label">{{ item.label }}</span>
        </a>

        <!-- More Button -->
        <button class="bottom-bar-item more-trigger" 
                [class.active]="moreSheetOpen"
                (click)="toggleMoreSheet()">
          <span class="bottom-bar-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </span>
          <span class="bottom-bar-label">More</span>
        </button>
      </div>
    </div>

    <!-- Backdrop Overlay for sliding sheet -->
    <div class="sheet-overlay" *ngIf="moreSheetOpen" (click)="closeMoreSheet()"></div>

    <!-- Sliding Bottom Sheet Drawer -->
    <div class="bottom-sheet" [class.open]="moreSheetOpen">
      <div class="sheet-drag-handle" (click)="closeMoreSheet()"></div>

      <div class="sheet-header">
        <h3 class="sheet-title">Explore Modules</h3>
        <div class="sheet-search">
          <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" 
                 placeholder="Search feature..." 
                 [(ngModel)]="searchQuery" 
                 class="search-input" />
        </div>
      </div>

      <div class="sheet-content">
        <div class="modules-grid" *ngIf="filteredMoreItems.length > 0; else noResults">
          <a *ngFor="let item of filteredMoreItems"
             [routerLink]="item.path"
             [queryParams]="item.queryParams"
             routerLinkActive="active"
             [routerLinkActiveOptions]="{exact: item.path === '/admin/dashboard'}"
             (click)="closeMoreSheet()"
             class="module-card">
            <div class="card-header">
              <span class="card-icon" [innerHTML]="item.icon"></span>
            </div>
            <div class="card-body">
              <span class="card-title">{{ item.label }}</span>
              <span class="card-subtitle">{{ getSubtitle(item) }}</span>
            </div>
          </a>
        </div>
        <ng-template #noResults>
          <div class="no-results">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <p>No modules match your search query</p>
          </div>
        </ng-template>
      </div>

      <!-- Profile Section -->
      <div class="sheet-profile-section">
        <div class="profile-user-info">
          <div class="profile-avatar">{{ initials }}</div>
          <div class="profile-text">
            <span class="profile-name">{{ username }}</span>
            <span class="profile-role">{{ userRole }}</span>
          </div>
        </div>
        <div class="profile-actions">
          <a routerLink="/admin/profile" (click)="closeMoreSheet()" class="profile-btn secondary">
            <svg class="btn-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            My Profile
          </a>
          <button (click)="logout()" class="profile-btn danger">
            <svg class="btn-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnDestroy {
  collapsed = signal(false);
  searchQuery = '';
  moreSheetOpen = false;
  filterDrawerOpen = signal(false);
  private mutationObserver: MutationObserver | null = null;
  private sanitizer = inject(DomSanitizer);

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M14 9q-.425 0-.712-.288T13 8V4q0-.425.288-.712T14 3h6q.425 0 .713.288T21 4v4q0 .425-.288.713T20 9zM4 13q-.425 0-.712-.288T3 12V4q0-.425.288-.712T4 3h6q.425 0 .713.288T11 4v8q0 .425-.288.713T10 13zm10 8q-.425 0-.712-.288T13 20v-8q0-.425.288-.712T14 11h6q.425 0 .713.288T21 12v8q0 .425-.288.713T20 21zM4 21q-.425 0-.712-.288T3 20v-4q0-.425.288-.712T4 15h6q.425 0 .713.288T11 16v4q0 .425-.288.713T10 21z"/></svg>`), path: '/admin/dashboard' },
    { label: 'Users', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M16 17v2H2v-2s0-4 7-4s7 4 7 4m-3.5-9.5A3.5 3.5 0 1 0 9 11a3.5 3.5 0 0 0 3.5-3.5m3.44 5.5A5.32 5.32 0 0 1 18 17v2h4v-2s0-3.63-6.06-4M15 4a3.4 3.4 0 0 0-1.93.59a5 5 0 0 1 0 5.82A3.4 3.4 0 0 0 15 11a3.5 3.5 0 0 0 0-7"/></svg>`), path: '/users' },
    { label: 'Institution', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="currentColor"><path d="m6 10.524l-2.27.638a1 1 0 0 0-.73.963V20a1 1 0 0 0 1 1h2zm12 0l2.27.638a1 1 0 0 1 .73.963V20a1 1 0 0 1-1 1h-2z"/><path fill-rule="evenodd" d="M12.555 3.168a1 1 0 0 0-1.11 0l-6 4a1 1 0 0 0 1.11 1.664L8 7.869V21h8V7.869l1.445.963A1 1 0 0 0 18 9a.999.999 0 0 0 .555-1.832zM10 12a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1m1-4a1 1 0 1 0 0 2h2a1 1 0 1 0 0-2z" clip-rule="evenodd"/></g></svg>`), path: '/institutions' },
    { label: 'Roles', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 22q-3.475-.875-5.738-3.988T4 11.1V5l8-3l8 3v6.1q0 3.8-2.262 6.913T12 22"/></svg>`), path: '/roles' },
    { label: 'Courses', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M21.5 5.134a1 1 0 0 1 .493.748L22 6v13a1 1 0 0 1-1.5.866A8 8 0 0 0 13 19.6V4.426a10 10 0 0 1 8.5.708M11 4.427l.001 15.174a8 8 0 0 0-7.234.117l-.327.18l-.103.044l-.049.016l-.11.026l-.061.01L3 20h-.042l-.11-.012l-.077-.014l-.108-.032l-.126-.056l-.095-.056l-.089-.067l-.06-.056l-.073-.082l-.064-.089l-.022-.036l-.032-.06l-.044-.103l-.016-.049l-.026-.11l-.01-.061l-.004-.049L2 6a1 1 0 0 1 .5-.866a10 10 0 0 1 8.5-.707"/></svg>`), path: '/courses' },
    { label: 'Course Type', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M6 22q-.825 0-1.412-.587T4 20V4q0-.825.588-1.412T6 2h12q.825 0 1.413.588T20 4v16q0 .825-.587 1.413T18 22zm5-11l2.5-1.5L16 11V4h-5z"/></svg>`), path: '/course-types' },
    { label: 'Consultancy', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M15 3a1 1 0 0 1 1 1v2h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5V4a1 1 0 0 1 1-1zM8 8H6v11h2zm10 0h-2v11h2zm-4-3h-4v1h4z"/></svg>`), path: '/consultancy' },
    { label: 'Admission', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M15.775 18.525Q16 18.3 16 18t-.225-.525t-.525-.225t-.525.225T14.5 18t.225.525t.525.225t.525-.225m2.75 0q.225-.225.225-.525t-.225-.525T18 17.25t-.525.225t-.225.525t.225.525t.525.225t.525-.225m2.75 0Q21.5 18.3 21.5 18t-.225-.525t-.525-.225t-.525.225T20 18t.225.525t.525.225t.525-.225M18 23q-2.075 0-3.537-1.463T13 18t1.463-3.537T18 13t3.538 1.463T23 18t-1.463 3.538T18 23M7 9h10V7H7zm4.675 12H5q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h14q.825 0 1.413.588T21 5v6.7q-.725-.35-1.463-.525T18 11q-.275 0-.513.012t-.487.063V11H7v2h6.125q-.45.425-.812.925T11.675 15H7v2h4.075q-.05.25-.062.488T11 18q0 .825.15 1.538T11.675 21"/></svg>`), path: '/admin/admission-management', queryParams: { tab: 'Admission' } },
    { label: 'Applications', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M16 20h4v-4h-4zm0-6h4v-4h-4zm0-6h4V4h-4zm-6 12h4v-4h-4zm0-6h4v-4h-4zm0-6h4V4h-4zM4 20h4v-4H4zm0-6h4v-4H4zm0-6h4V4H4z"/></svg>`), path: '/admin/admission-management', queryParams: { tab: 'applications' } },
    { label: 'Fee Payment History', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21q-3.45 0-6.012-2.287T3.05 13H5.1q.35 2.6 2.313 4.3T12 19q2.925 0 4.963-2.037T19 12t-2.037-4.962T12 5q-1.725 0-3.225.8T6.25 8H9v2H3V4h2v2.35Q6.1 4.45 8.325 3.225T12 2q2.075 0 3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 21m2.8-4.8l-3.3-3.3V8h2v4.1l2.7 2.7z"/></svg>`), path: '/fees' },
    { label: 'Commissions', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M11 17h2v-1h1q.425 0 .713-.288T15 15v-3q0-.425-.288-.712T14 11h-3v-1h4V8h-2V7h-2v1h-1q-.425 0-.712.288T9 9v3q0 .425.288.713T10 13h3v1H9v2h2zm1 5q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22"/></svg>`), path: '/commissions' },
    { label: 'UnMapped Records', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg width="18" height="20" viewBox="0 0 18 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 7H14L9 2V5C9 5.55 9.196 6.021 9.588 6.413C9.98 6.805 10.4507 7.00067 11 7ZM14 17.425L12.6 18.8C12.4167 18.9833 12.1877 19.0793 11.913 19.088C11.6383 19.0967 11.4007 19.0007 11.2 18.8C11.0167 18.6167 10.925 18.3833 10.925 18.1C10.925 17.8167 11.0167 17.5833 11.2 17.4L12.6 16L11.2 14.6C11.0167 14.4167 10.925 14.1833 10.925 13.9C10.925 13.6167 11.0167 13.3833 11.2 13.2C11.3833 13.0167 11.6167 12.925 11.9 12.925C12.1833 12.925 12.4167 13.0167 12.6 13.2L14 14.6L15.4 13.2C15.5833 13.0167 15.8127 12.921 16.088 12.913C16.3633 12.905 16.6007 13.0007 16.8 13.2C16.9833 13.3833 17.075 13.6167 17.075 13.9C17.075 14.1833 16.9833 14.4167 16.8 14.6L15.425 16L16.8 17.4C16.9833 17.5833 17.0793 17.8127 17.088 18.088C17.0967 18.3633 17.0007 18.6007 16.8 18.8C16.6167 18.9833 16.3833 19.075 16.1 19.075C15.8167 19.075 15.5833 18.9833 15.4 18.8L14 17.425ZM2 20C1.45 20 0.979333 19.8043 0.588 19.413C0.196666 19.0217 0.000666667 18.5507 0 18V2C0 1.45 0.196 0.979333 0.588 0.588C0.98 0.196667 1.45067 0.000666667 2 0H9.175C9.44167 0 9.696 0.0500001 9.938 0.15C10.18 0.25 10.3923 0.391667 10.575 0.575L15.425 5.425C15.6083 5.60833 15.75 5.821 15.85 6.063C15.95 6.305 16 6.559 16 6.825V9.55C16 9.75 15.9207 9.90833 15.762 10.025C15.6033 10.1417 15.4243 10.175 15.225 10.125C14.2417 9.90833 13.2667 9.94167 12.3 10.225C11.3333 10.5083 10.4833 11.0167 9.75 11.75C9.21667 12.2833 8.79167 12.9123 8.475 13.637C8.15833 14.3617 8 15.1413 8 15.976C8 16.4593 8.05833 16.9427 8.175 17.426C8.29167 17.9093 8.46667 18.3673 8.7 18.8C8.85 19.0833 8.85833 19.3543 8.725 19.613C8.59167 19.8717 8.38333 20.0007 8.1 20H2Z" fill="black" fill-opacity="0.6"/></svg>`), path: '/unmapped' },
    { label: 'Reports & Analytics', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2M9 17H7v-7h2zm4 0h-2V7h2zm4 0h-2v-4h2z"/></svg>`), path: '/reports' },
    { label: 'Location Analytics', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7m0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5s-1.12 2.5-2.5 2.5"/></svg>`), path: '/location-analytics' },
    { label: 'Master Data', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/><path fill="currentColor" d="M13 7h-2v4H7v2h4v4h2v-4h4v-2h-4V7z"/></svg>`), path: '/master-data' },
    { label: 'My Profile', icon: this.sanitizer.bypassSecurityTrustHtml(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`), path: '/admin/profile' },
  ];

  constructor(private auth: AuthService) {
    this.mutationObserver = new MutationObserver(() => {
      this.filterDrawerOpen.set(document.body.classList.contains('filter-drawer-open'));
    });
    this.mutationObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  ngOnDestroy(): void {
    this.mutationObserver?.disconnect();
  }

  toggleCollapse(): void { 
    this.collapsed.update(v => !v); 
  }

  getFilteredNavItems(): NavItem[] {
    return this.navItems.filter(item => {
      const cleanPath = item.path.startsWith('/') ? item.path.slice(1) : item.path;
      const route = routes.find(r => r.path === cleanPath);
      if (route && route.data && (route.data as any).role) {
        return this.auth.hasRole((route.data as any).role);
      }
      return true;
    });
  }

  get bottomBarItems(): NavItem[] {
    const allowed = this.getFilteredNavItems();
    const result: NavItem[] = [];

    const dashboardItem = allowed.find(item => item.path === '/admin/dashboard');
    if (dashboardItem) result.push(dashboardItem);

    const admissionItem = allowed.find(item => item.path === '/admin/admission-management' && item.queryParams?.tab === 'Admission');
    if (admissionItem) result.push(admissionItem);

    const usersItem = allowed.find(item => item.path === '/users');
    if (usersItem) result.push(usersItem);

    const reportsItem = allowed.find(item => item.path === '/reports');
    if (reportsItem) result.push(reportsItem);

    return result;
  }

  get morePanelItems(): NavItem[] {
    const allowed = this.getFilteredNavItems();
    const bottomBar = this.bottomBarItems;
    return allowed.filter(item => !bottomBar.includes(item));
  }

  get filteredMoreItems(): NavItem[] {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) {
      return this.morePanelItems;
    }
    return this.morePanelItems.filter(item => 
      item.label.toLowerCase().includes(query)
    );
  }

  getSubtitle(item: NavItem): string {
    switch (item.label) {
      case 'Institution': return 'University partners';
      case 'Roles': return 'Permissions & roles';
      case 'Courses': return 'Academic programs';
      case 'Course Type': return 'Program categories';
      case 'Consultancy': return 'Consultant partners';
      case 'Applications': return 'Student applications';
      case 'Fee Payment History': return 'Fee records';
      case 'Commissions': return 'Payouts & commission deals';
      case 'UnMapped Records': return 'Resolve records';
      case 'Reports & Analytics': return 'Analytics & graphs';
      case 'Location Analytics': return 'Location analytics';
      case 'Master Data': return 'Global settings';
      case 'My Profile': return 'Account settings';
      default: return 'Management module';
    }
  }

  get username(): string {
    return this.auth.user()?.username || 'User';
  }

  get userRole(): string {
    const roles = this.auth.user()?.roles || [];
    if (roles.includes('ROLE_ADMIN') || roles.includes('ADMIN')) return 'Admin';
    if (roles.length > 0) {
      return roles[0].replace('ROLE_', '').toLowerCase().replace(/^\w/, c => c.toUpperCase());
    }
    return 'User';
  }

  get initials(): string {
    const name = this.username;
    return name.slice(0, 2).toUpperCase();
  }

  toggleMoreSheet(): void {
    this.moreSheetOpen = !this.moreSheetOpen;
    if (this.moreSheetOpen) {
      this.searchQuery = '';
    }
  }

  closeMoreSheet(): void {
    this.moreSheetOpen = false;
  }

  logout(): void {
    this.closeMoreSheet();
    this.auth.logout();
  }
}

