import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {TorqueStore} from '../../services/torque-store';
import {AdminLogin} from '../admin-login/admin-login';

@Component({
  selector: 'app-admin-shell',
  imports: [MatIconModule, RouterLink, RouterLinkActive, AdminLogin],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!store.isAdminAuthenticated()) {
      <app-admin-login />
    } @else {
      <div class="min-h-screen flex">
        <!-- Persistent Left Sidebar (Desktop) -->
        <aside
          class="hidden lg:flex w-64 shrink-0 min-h-screen bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex-col justify-between gap-gutter-lg sticky top-0 h-screen"
        >
          <div class="flex flex-col gap-gutter-xl">
            <a routerLink="/" class="flex items-center gap-gutter-sm">
              <span
                class="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0"
              >
                <mat-icon
                  class="text-[22px] w-[22px] h-[22px]"
                  aria-hidden="true"
                  >build</mat-icon
                >
              </span>
              <div>
                <span
                  class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface block leading-tight"
                  >TorqueBazaar</span
                >
                <span
                  class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block leading-tight"
                  >Dealer Ops Console</span
                >
              </div>
            </a>

            <nav aria-label="Admin sections" class="flex flex-col gap-gutter-xs">
              @if (store.canAccessSection('overview')) {
                <a
                  routerLink="/admin"
                  [routerLinkActiveOptions]="{exact: true}"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >analytics</mat-icon
                  >
                  <span>Overview &amp; Sales</span>
                </a>
              }

              @if (store.currentStaffRole() === 'Sales Boy') {
                <a
                  routerLink="/admin"
                  [routerLinkActiveOptions]="{exact: true}"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >badge</mat-icon
                  >
                  <span>My Desk &amp; Sales</span>
                </a>
              }

              @if (store.canAccessSection('analytics')) {
                <a
                  routerLink="/admin/analytics"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >insights</mat-icon
                  >
                  <span>Analytics</span>
                </a>
              }

              @if (store.canAccessSection('parts')) {
                <a
                  routerLink="/admin/parts"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >precision_manufacturing</mat-icon
                  >
                  <span>Motor Parts</span>
                </a>
              }

              @if (store.canAccessSection('outlets')) {
                <a
                  routerLink="/admin/outlets"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >store</mat-icon
                  >
                  <span>City Outlets</span>
                </a>
              }

              @if (store.canAccessSection('social')) {
                <a
                  routerLink="/admin/social-reviews"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >thumb_up</mat-icon
                  >
                  <span>Social Reviews</span>
                </a>
              }

              @if (store.canAccessSection('payroll')) {
                <a
                  routerLink="/admin/payroll"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >payments</mat-icon
                  >
                  <span>Employee Payroll</span>
                </a>
              }

              @if (store.canAccessSection('employees')) {
                <a
                  routerLink="/admin/employees"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >groups</mat-icon
                  >
                  <span>Manage Employees</span>
                </a>
              }

              @if (store.canAccessSection('attendance')) {
                <a
                  routerLink="/admin/attendance"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >event_available</mat-icon
                  >
                  <span>Attendance</span>
                </a>
              }

              @if (store.canAccessSection('users')) {
                <a
                  routerLink="/admin/users"
                  routerLinkActive="bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface"
                  class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >manage_accounts</mat-icon
                  >
                  <span>Users &amp; Roles</span>
                </a>
              }

              <div
                class="my-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant"
              ></div>

              <a
                routerLink="/"
                class="flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
              >
                <mat-icon
                  class="text-[20px] w-[20px] h-[20px]"
                  aria-hidden="true"
                  >storefront</mat-icon
                >
                <span>Customer Storefront</span>
              </a>

              <button
                type="button"
                (click)="onSignOut()"
                class="w-full text-left flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-label-lg transition-colors"
              >
                <mat-icon
                  class="text-[20px] w-[20px] h-[20px]"
                  aria-hidden="true"
                  >logout</mat-icon
                >
                <span>Sign Out</span>
              </button>
            </nav>
          </div>

          <div
            class="rounded-md bg-light-surface-container dark:bg-dark-surface-container p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm"
          >
            <img
              [src]="hubThumbnail"
              alt="Workshop inventory highlight"
              referrerpolicy="no-referrer"
              class="w-10 h-10 rounded object-cover shrink-0 bg-light-surface-container-high dark:bg-dark-surface-container-high"
            />
            <div class="min-w-0">
              <span
                class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface block truncate"
                >{{ store.currentStaffUser()?.name || 'Dealer Ops' }}</span
              >
              <span
                class="font-mono text-mono-md text-light-secondary dark:text-dark-secondary block truncate"
                >{{ store.currentStaffRole() }}</span
              >
            </div>
          </div>
        </aside>

        <!-- Main Workspace -->
        <div class="flex-1 min-w-0 flex flex-col">
          <!-- Sticky Top Bar -->
          <header
            class="sticky top-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex flex-col gap-gutter-sm"
          >
            <div class="flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
              <!-- Mobile Brand Lockup -->
              <div class="flex items-center gap-gutter-sm lg:hidden min-w-0">
                <span
                  class="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0"
                >
                  <mat-icon
                    class="text-[20px] w-[20px] h-[20px]"
                    aria-hidden="true"
                    >build</mat-icon
                  >
                </span>
                <div class="min-w-0">
                  <span
                    class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block leading-tight truncate"
                    >{{ pageTitle() }}</span
                  >
                  <span
                    class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block leading-tight truncate"
                    >TorqueBazaar Ops</span
                  >
                </div>
              </div>

              <!-- Desktop Title -->
              <div class="hidden lg:block min-w-0">
                <h1
                  class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ pageTitle() }}
                </h1>
                <p
                  class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {{ pageSubtitle() }}
                </p>
              </div>

              <div class="flex items-center gap-gutter-xs md:gap-gutter-sm shrink-0">
                <ng-content select="[header-actions]" />

                <!-- Mobile Storefront Link -->
                <a
                  routerLink="/"
                  aria-label="Open Customer Storefront"
                  class="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-secondary dark:text-dark-secondary"
                >
                  <mat-icon
                    class="text-[18px] w-[18px] h-[18px]"
                    aria-hidden="true"
                    >storefront</mat-icon
                  >
                </a>

                <button
                  type="button"
                  (click)="store.toggleTheme()"
                  aria-label="Toggle theme"
                  class="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <mat-icon
                    class="text-[18px] w-[18px] h-[18px] md:text-[20px] md:w-[20px] md:h-[20px]"
                    aria-hidden="true"
                    >{{ store.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon
                  >
                </button>

                <button
                  type="button"
                  (click)="onSignOut()"
                  aria-label="Sign out of Dealer Ops"
                  class="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                >
                  <mat-icon
                    class="text-[18px] w-[18px] h-[18px]"
                    aria-hidden="true"
                    >logout</mat-icon
                  >
                </button>
              </div>
            </div>

            <!-- Mobile Primary Section Nav -->
            <nav
              aria-label="Mobile admin navigation"
              class="lg:hidden flex items-center gap-1 overflow-x-auto rounded-md bg-light-surface-container dark:bg-dark-surface-container p-1 border border-light-outline-variant dark:border-dark-outline-variant"
            >
              @if (store.canAccessSection('overview')) {
                <a
                  routerLink="/admin"
                  [routerLinkActiveOptions]="{exact: true}"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Overview
                </a>
              }
              @if (store.currentStaffRole() === 'Sales Boy') {
                <a
                  routerLink="/admin"
                  [routerLinkActiveOptions]="{exact: true}"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  My Desk
                </a>
              }
              @if (store.canAccessSection('analytics')) {
                <a
                  routerLink="/admin/analytics"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Analytics
                </a>
              }
              @if (store.canAccessSection('parts')) {
                <a
                  routerLink="/admin/parts"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Parts
                </a>
              }
              @if (store.canAccessSection('outlets')) {
                <a
                  routerLink="/admin/outlets"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Outlets
                </a>
              }
              @if (store.canAccessSection('social')) {
                <a
                  routerLink="/admin/social-reviews"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Reviews
                </a>
              }
              @if (store.canAccessSection('payroll')) {
                <a
                  routerLink="/admin/payroll"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Payroll
                </a>
              }
              @if (store.canAccessSection('employees')) {
                <a
                  routerLink="/admin/employees"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Staff
                </a>
              }
              @if (store.canAccessSection('attendance')) {
                <a
                  routerLink="/admin/attendance"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Attendance
                </a>
              }
              @if (store.canAccessSection('users')) {
                <a
                  routerLink="/admin/users"
                  routerLinkActive="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  class="flex-1 text-center rounded px-2.5 py-1.5 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Users
                </a>
              }
            </nav>
          </header>

          <main
            class="p-gutter-md md:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl flex-1"
          >
            <ng-content />
          </main>
        </div>
      </div>
    }
  `,
})
export class AdminShell {
  readonly pageTitle = input.required<string>();
  readonly pageSubtitle = input.required<string>();
  readonly signedOut = output<void>();

  protected readonly store = inject(TorqueStore);
  protected readonly hubThumbnail =
    '/assets/images/part_oil_filter_1797787700786.jpg';

  protected onSignOut(): void {
    this.signedOut.emit();
    this.store.logoutAdmin();
  }
}
