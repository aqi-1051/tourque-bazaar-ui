import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {AdminShell} from '../../components/admin-shell/admin-shell';
import {
  CityOutlet,
  REGION_OPTIONS,
  RegionKey,
  STAFF_ROLES,
  StaffRole,
  SystemUser,
  USER_PAGE_SIZE_OPTIONS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-admin-users',
  imports: [ReactiveFormsModule, MatIconModule, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    <app-admin-shell
      pageTitle="Users & Roles"
      pageSubtitle="Create staff logins, filter by city or outlet, inspect read-only employee details, and manage role permissions"
    >
      <div header-actions>
        @if (store.canAccessSection('users')) {
          <button
            type="button"
            (click)="openAddModal()"
            class="inline-flex items-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-3.5 py-2 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <mat-icon class="text-[17px] w-[17px] h-[17px]" aria-hidden="true"
              >person_add</mat-icon
            >
            <span>Add User</span>
          </button>
        }
      </div>

      @if (!store.canAccessSection('users')) {
        <section
          class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3"
        >
          <span
            class="w-12 h-12 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center"
          >
            <mat-icon class="text-[24px] w-[24px] h-[24px]" aria-hidden="true"
              >admin_panel_settings</mat-icon
            >
          </span>
          <h2
            class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            Admin role required
          </h2>
          <p
            class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md"
          >
            Your current role ({{ store.currentStaffRole() }}) cannot add or
            modify system user accounts. Contact an Admin to manage staff roles.
          </p>
        </section>
      } @else {
        @if (bannerMessage(); as msg) {
          <div
            class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/45 border border-light-secondary/30 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm"
          >
            <span
              class="text-sm font-medium text-light-on-surface dark:text-dark-on-surface"
              >{{ msg }}</span
            >
            <button
              type="button"
              (click)="bannerMessage.set(null)"
              aria-label="Dismiss notification"
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
            >
              <mat-icon
                class="text-[18px] w-[18px] h-[18px]"
                aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>
        }

        <!-- Role KPI Strip -->
        <section class="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <article
            class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1"
          >
            <span
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Total System Users</span
            >
            <span
              class="font-headline text-2xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface"
              >{{ store.systemUsers().length }}</span
            >
          </article>
          <article
            class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1"
          >
            <span
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Admins</span
            >
            <span
              class="font-headline text-2xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface"
              >{{ roleCount('Admin') }}</span
            >
          </article>
          <article
            class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1"
          >
            <span
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Managers (Outlet &amp; Sales)</span
            >
            <span
              class="font-headline text-2xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface"
              >{{
                roleCount('Outlet Manager') + roleCount('Store Sales-Manager')
              }}</span
            >
          </article>
          <article
            class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1"
          >
            <span
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Sales Boys</span
            >
            <span
              class="font-headline text-2xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface"
              >{{ roleCount('Sales Boy') }}</span
            >
          </article>
        </section>

        <!-- Role Tabs, City/Outlet Filters, Search & Per-Page Toolbar -->
        <section
          class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex flex-col gap-3"
        >
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div
              class="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high overflow-x-auto max-w-full"
            >
              <button
                type="button"
                (click)="setRoleFilter('all')"
                [class]="
                  roleFilter() === 'all'
                    ? 'px-3 py-1.5 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap cursor-pointer'
                    : 'px-3 py-1.5 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap cursor-pointer'
                "
              >
                All Roles
              </button>
              @for (role of roles; track role) {
                <button
                  type="button"
                  (click)="setRoleFilter(role)"
                  [class]="
                    roleFilter() === role
                      ? 'px-3 py-1.5 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap cursor-pointer'
                      : 'px-3 py-1.5 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap cursor-pointer'
                  "
                >
                  {{ role }}
                </button>
              }
            </div>

            <input
              type="search"
              [value]="searchQuery()"
              (input)="onSearch($event)"
              placeholder="Search name, code, email..."
              aria-label="Search system users"
              class="h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 text-xs text-light-on-surface dark:text-dark-on-surface w-full lg:w-64"
            />
          </div>

          <div
            class="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant"
          >
            <div class="flex flex-wrap items-center gap-2.5">
              <!-- City Filter -->
              <label class="inline-flex items-center gap-1.5 text-xs">
                <span
                  class="font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >City</span
                >
                <select
                  [value]="cityFilter()"
                  (change)="onCityFilterChange($event)"
                  aria-label="Filter users by city"
                  class="h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-medium px-2.5 cursor-pointer"
                >
                  <option value="all">All Cities</option>
                  @for (region of regions; track region.key) {
                    <option [value]="region.key">{{ region.shortLabel }}</option>
                  }
                </select>
              </label>

              <!-- Outlet Filter -->
              <label class="inline-flex items-center gap-1.5 text-xs">
                <span
                  class="font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Outlet</span
                >
                <select
                  [value]="outletFilter()"
                  (change)="onOutletFilterChange($event)"
                  aria-label="Filter users by outlet"
                  class="h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-medium px-2.5 cursor-pointer max-w-[210px]"
                >
                  <option value="all">All Outlets</option>
                  @for (outlet of filterOutletOptions(); track outlet.id) {
                    <option [value]="outlet.id">{{ outlet.name }}</option>
                  }
                </select>
              </label>

              @if (hasActiveFilters()) {
                <button
                  type="button"
                  (click)="resetFilters()"
                  class="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline cursor-pointer px-1"
                >
                  Reset filters
                </button>
              }
            </div>

            <div class="flex items-center gap-3 text-xs">
              <span
                class="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
              >
                {{ rangeLabel() }}
              </span>
              <label class="inline-flex items-center gap-1.5">
                <span
                  class="font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                  >Per page</span
                >
                <select
                  [value]="pageSize()"
                  (change)="onPageSizeChange($event)"
                  aria-label="Users per page"
                  class="h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-xs px-2.5 cursor-pointer"
                >
                  @for (size of pageSizeOptions; track size) {
                    <option [value]="size">{{ size }}</option>
                  }
                </select>
              </label>
            </div>
          </div>
        </section>

        @if (paginatedUsers().length === 0) {
          <section
            class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-2"
          >
            <p
              class="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface"
            >
              No users match the selected filters
            </p>
            <p
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Try clearing the city, outlet, role, or search query.
            </p>
            <button
              type="button"
              (click)="resetFilters()"
              class="mt-2 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 py-1.5 text-xs font-semibold cursor-pointer"
            >
              Show All Users
            </button>
          </section>
        } @else {
          <!-- Users Table (Desktop) -->
          <section
            class="hidden md:block rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto"
          >
            <table class="w-full text-left text-sm">
              <thead
                class="border-b border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                <tr>
                  <th class="px-5 py-3 font-medium">Employee / User</th>
                  <th class="px-5 py-3 font-medium">Assigned Role</th>
                  <th class="px-5 py-3 font-medium">City &amp; Outlet</th>
                  <th class="px-5 py-3 font-medium">Status</th>
                  <th class="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody
                class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
              >
                @for (user of paginatedUsers(); track user.id) {
                  <tr
                    class="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/50"
                  >
                    <td class="px-5 py-3.5">
                      <div
                        class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                      >
                        {{ user.name }}
                        @if (store.currentStaffUser()?.id === user.id) {
                          <span
                            class="text-xs font-normal text-light-secondary dark:text-dark-secondary"
                          >
                            · You</span
                          >
                        }
                      </div>
                      <div
                        class="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {{ user.employeeCode || 'TB-USR' }} · {{ user.email }}
                      </div>
                    </td>
                    <td
                      class="px-5 py-3.5 font-medium text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ user.role }}
                    </td>
                    <td
                      class="px-5 py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ cityLabel(user.cityKey) }} ·
                      {{ outletName(user.outletId) }}
                    </td>
                    <td class="px-5 py-3.5">
                      <span
                        [class]="
                          user.active
                            ? 'text-xs font-semibold text-light-success dark:text-dark-success'
                            : 'text-xs font-semibold text-light-warning dark:text-dark-warning'
                        "
                        >{{ user.active ? 'Active' : 'Disabled' }}</span
                      >
                    </td>
                    <td class="px-5 py-3.5">
                      <div class="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          (click)="openViewModal(user)"
                          [attr.aria-label]="'View details for ' + user.name"
                          title="View employee details (read-only)"
                          class="p-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-secondary dark:text-dark-secondary hover:bg-light-secondary-container/50 dark:hover:bg-dark-secondary-container/30 cursor-pointer transition-colors"
                        >
                          <mat-icon
                            class="text-[18px] w-[18px] h-[18px]"
                            aria-hidden="true"
                            >visibility</mat-icon
                          >
                        </button>
                        <button
                          type="button"
                          (click)="openEditModal(user)"
                          class="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                        >
                          Edit
                        </button>
                        @if (store.currentStaffUser()?.id !== user.id) {
                          <button
                            type="button"
                            (click)="toggleActive(user)"
                            class="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
                          >
                            {{ user.active ? 'Disable' : 'Enable' }}
                          </button>
                          <button
                            type="button"
                            (click)="removeUser(user)"
                            [attr.aria-label]="'Delete ' + user.name"
                            class="p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error cursor-pointer"
                          >
                            <mat-icon
                              class="text-[18px] w-[18px] h-[18px]"
                              aria-hidden="true"
                              >delete</mat-icon
                            >
                          </button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </section>

          <!-- Users Cards (Mobile) -->
          <section class="grid grid-cols-1 gap-3 md:hidden">
            @for (user of paginatedUsers(); track user.id) {
              <article
                class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2"
              >
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h3
                      class="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ user.name }}
                    </h3>
                    <p
                      class="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ user.employeeCode || 'TB-USR' }} · {{ user.email }}
                    </p>
                  </div>
                  <span
                    [class]="
                      user.active
                        ? 'text-xs font-semibold text-light-success dark:text-dark-success'
                        : 'text-xs font-semibold text-light-warning dark:text-dark-warning'
                    "
                    >{{ user.active ? 'Active' : 'Disabled' }}</span
                  >
                </div>
                <p
                  class="text-xs text-light-secondary dark:text-dark-secondary font-medium"
                >
                  {{ user.role }} · {{ cityLabel(user.cityKey) }} ·
                  {{ outletName(user.outletId) }}
                </p>
                <div
                  class="flex items-center gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <button
                    type="button"
                    (click)="openViewModal(user)"
                    [attr.aria-label]="'View details for ' + user.name"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-secondary dark:text-dark-secondary cursor-pointer"
                  >
                    <mat-icon
                      class="text-[15px] w-[15px] h-[15px]"
                      aria-hidden="true"
                      >visibility</mat-icon
                    >
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    (click)="openEditModal(user)"
                    class="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                  >
                    Edit
                  </button>
                  @if (store.currentStaffUser()?.id !== user.id) {
                    <button
                      type="button"
                      (click)="toggleActive(user)"
                      class="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
                    >
                      {{ user.active ? 'Disable' : 'Enable' }}
                    </button>
                    <button
                      type="button"
                      (click)="removeUser(user)"
                      class="ml-auto text-xs font-medium text-light-error dark:text-dark-error cursor-pointer"
                    >
                      Delete
                    </button>
                  }
                </div>
              </article>
            }
          </section>

          <!-- Pagination Bar -->
          <nav
            aria-label="Users pagination"
            class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2"
          >
            <p
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
            >
              {{ rangeLabel() }} · Page {{ safePage() }} of {{ totalPages() }}
            </p>
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                [disabled]="safePage() <= 1"
                (click)="goToPage(safePage() - 1)"
                class="inline-flex items-center gap-1 h-9 px-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-xs font-semibold text-light-on-surface dark:text-dark-on-surface disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <mat-icon
                  class="text-[16px] w-[16px] h-[16px]"
                  aria-hidden="true"
                  >chevron_left</mat-icon
                >
                <span>Prev</span>
              </button>
              @for (p of pageNumbers(); track p) {
                <button
                  type="button"
                  (click)="goToPage(p)"
                  [attr.aria-current]="safePage() === p ? 'page' : null"
                  [class]="
                    safePage() === p
                      ? 'h-9 min-w-[36px] px-2.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-xs font-semibold tabular-nums cursor-pointer'
                      : 'h-9 min-w-[36px] px-2.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-xs font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums cursor-pointer'
                  "
                >
                  {{ p }}
                </button>
              }
              <button
                type="button"
                [disabled]="safePage() >= totalPages()"
                (click)="goToPage(safePage() + 1)"
                class="inline-flex items-center gap-1 h-9 px-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-xs font-semibold text-light-on-surface dark:text-dark-on-surface disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <mat-icon
                  class="text-[16px] w-[16px] h-[16px]"
                  aria-hidden="true"
                  >chevron_right</mat-icon
                >
              </button>
            </div>
          </nav>
        }

        <!-- Role Access Reference (Updated 4-Tier RBAC) -->
        <section
          class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <div>
            <p
              class="font-semibold text-light-on-surface dark:text-dark-on-surface"
            >
              1. Admin
            </p>
            <p
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
            >
              Full control across Analytics, Users &amp; Roles, all outlets,
              employees, payroll, motor parts, and social reviews.
            </p>
          </div>
          <div>
            <p
              class="font-semibold text-light-on-surface dark:text-dark-on-surface"
            >
              2. Outlet Manager
            </p>
            <p
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
            >
              Add, modify &amp; delete employees, social reviews, and motor parts
              for the associated outlet only.
            </p>
          </div>
          <div>
            <p
              class="font-semibold text-light-on-surface dark:text-dark-on-surface"
            >
              3. Store Sales-Manager
            </p>
            <p
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
            >
              Modify social reviews (no delete) and add/modify motor parts (no
              delete) for the associated outlet only.
            </p>
          </div>
          <div>
            <p
              class="font-semibold text-light-on-surface dark:text-dark-on-surface"
            >
              4. Sales Boy
            </p>
            <p
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
            >
              View own payroll, check attendance, and perform counter sales for
              the assigned outlet only.
            </p>
          </div>
        </section>
      }

      <!-- Read-Only Employee Details Modal -->
      @if (viewingUser(); as detail) {
        <div
          class="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-label="Employee read-only details"
        >
          <div
            class="fixed inset-0 bg-black/50 dark:bg-black/75 tb-animate-fade"
            (click)="closeViewModal()"
            aria-hidden="true"
          ></div>
          <div
            class="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-6 flex flex-col gap-5 tb-animate-pop"
          >
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-center gap-3.5 min-w-0">
                <span
                  class="w-12 h-12 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary text-base font-bold inline-flex items-center justify-center shrink-0"
                >
                  {{ initials(detail.name) }}
                </span>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <h2
                      class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface truncate"
                    >
                      {{ detail.name }}
                    </h2>
                    <span
                      class="px-2 py-0.5 rounded text-[11px] font-semibold bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 text-light-secondary dark:text-dark-secondary"
                    >
                      Read-Only
                    </span>
                  </div>
                  <p
                    class="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
                  >
                    {{ detail.employeeCode || 'TB-USR' }} · {{ detail.role }} ·
                    {{ detail.active ? 'Active' : 'Disabled' }}
                  </p>
                </div>
              </div>
              <button
                type="button"
                (click)="closeViewModal()"
                aria-label="Close employee details"
                class="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer shrink-0"
              >
                <mat-icon
                  class="text-[20px] w-[20px] h-[20px]"
                  aria-hidden="true"
                  >close</mat-icon
                >
              </button>
            </div>

            <!-- Section 1: Contact & Identity -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div
                class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-3.5 flex flex-col gap-1"
              >
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Work Email</span
                >
                <span
                  class="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface break-all"
                  >{{ detail.email }}</span
                >
              </div>
              <div
                class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-3.5 flex flex-col gap-1"
              >
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Phone Number</span
                >
                <span
                  class="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.phone || 'Not provided' }}</span
                >
              </div>
              <div
                class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-3.5 flex flex-col gap-1"
              >
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Emergency Contact</span
                >
                <span
                  class="font-medium text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.emergencyContact || 'Not recorded' }}</span
                >
              </div>
              <div
                class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-3.5 flex flex-col gap-1"
              >
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Residential / Work Address</span
                >
                <span
                  class="font-medium text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.address || outletFor(detail.outletId)?.address || '—' }}</span
                >
              </div>
            </div>

            <!-- Section 2: Outlet & Role Metadata -->
            <div
              class="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs"
            >
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Department</span
                >
                <span
                  class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.department || 'Outlet Operations' }}</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >City &amp; Outlet</span
                >
                <span
                  class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ cityLabel(detail.cityKey) }} ·
                  {{ outletName(detail.outletId) }}</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Outlet PIN</span
                >
                <span
                  class="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ outletFor(detail.outletId)?.pinCode || '—' }}</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Joining Date</span
                >
                <span
                  class="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.joiningDate || '2024-01-15' }}</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Shift Timing</span
                >
                <span
                  class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.shiftTiming || '09:00 AM – 06:00 PM' }}</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Reporting Manager</span
                >
                <span
                  class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.reportingManager || 'Vikram Deshpande' }}</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Attendance Rate</span
                >
                <span
                  class="font-mono font-semibold text-light-success dark:text-dark-success tabular-nums"
                  >{{ detail.attendancePct ?? 95 }}%</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Monthly Base + Bonus</span
                >
                <span
                  class="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums"
                >
                  ₹{{ store.formatInr(detail.baseSalary ?? 25000) }} + ₹{{
                    store.formatInr(detail.bonus ?? 0)
                  }}
                </span>
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Last Active</span
                >
                <span
                  class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >{{ detail.lastActiveLabel || 'Recently active' }}</span
                >
              </div>
            </div>

            <!-- Section 3: Permission Scope Summary -->
            <div
              class="rounded-lg bg-light-secondary-container/40 dark:bg-dark-secondary-container/25 border border-light-secondary/20 px-4 py-3 text-xs"
            >
              <span
                class="font-semibold text-light-secondary dark:text-dark-secondary block mb-1"
                >Granted Role Scope ({{ detail.role }})</span
              >
              <p
                class="text-light-on-surface dark:text-dark-on-surface leading-relaxed"
              >
                {{ roleDescription(detail.role) }}
              </p>
            </div>

            <div class="flex justify-end pt-1">
              <button
                type="button"
                (click)="closeViewModal()"
                class="h-10 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-5 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Add / Edit User Modal -->
      @if (modalOpen()) {
        <div
          class="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-label="Add or edit system user"
        >
          <div
            class="fixed inset-0 bg-black/50 dark:bg-black/75 tb-animate-fade"
            (click)="closeModal()"
            aria-hidden="true"
          ></div>
          <div
            class="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-6 flex flex-col gap-4 tb-animate-pop"
          >
            <div class="flex items-center justify-between gap-4">
              <h2
                class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {{ editingId() ? 'Edit System User' : 'Add New System User' }}
              </h2>
              <button
                type="button"
                (click)="closeModal()"
                aria-label="Close modal"
                class="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <mat-icon
                  class="text-[20px] w-[20px] h-[20px]"
                  aria-hidden="true"
                  >close</mat-icon
                >
              </button>
            </div>

            <form
              [formGroup]="userForm"
              (ngSubmit)="saveUser()"
              class="flex flex-col gap-3"
            >
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Full Name</span
                  >
                  <input
                    type="text"
                    formControlName="name"
                    placeholder="e.g. Karan Verma"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Role</span
                  >
                  <select
                    formControlName="role"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-2.5 text-light-on-surface dark:text-dark-on-surface"
                  >
                    @for (role of roles; track role) {
                      <option [value]="role">{{ role }}</option>
                    }
                  </select>
                </label>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Work Email</span
                  >
                  <input
                    type="email"
                    formControlName="email"
                    placeholder="name@torquebazaar.in"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Phone</span
                  >
                  <input
                    type="tel"
                    formControlName="phone"
                    placeholder="+91 98450 00000"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>
              </div>

              <label class="flex flex-col gap-1">
                <span
                  class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Temporary Login Password</span
                >
                <input
                  type="text"
                  formControlName="password"
                  placeholder="Min 6 characters"
                  class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-mono px-3 text-light-on-surface dark:text-dark-on-surface"
                />
              </label>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Assigned City</span
                  >
                  <select
                    formControlName="cityKey"
                    (change)="onCityChange()"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-2.5 text-light-on-surface dark:text-dark-on-surface"
                  >
                    @for (region of regions; track region.key) {
                      <option [value]="region.key">
                        {{ region.shortLabel }}
                      </option>
                    }
                  </select>
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Assigned Outlet</span
                  >
                  <select
                    formControlName="outletId"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-2.5 text-light-on-surface dark:text-dark-on-surface"
                  >
                    @for (outlet of outletsForSelectedCity(); track outlet.id) {
                      <option [value]="outlet.id">{{ outlet.name }}</option>
                    }
                  </select>
                </label>
              </div>

              @if (formError()) {
                <p class="text-xs text-light-error dark:text-dark-error">
                  {{ formError() }}
                </p>
              }

              <div class="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-4 text-sm font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="h-10 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-5 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {{ editingId() ? 'Save User' : 'Create User' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </app-admin-shell>
  `,
})
export class AdminUsers {
  protected readonly store = inject(TorqueStore);
  protected readonly roles = STAFF_ROLES;
  protected readonly regions = REGION_OPTIONS;
  protected readonly pageSizeOptions = USER_PAGE_SIZE_OPTIONS;

  // Filters & Pagination
  protected readonly roleFilter = signal<'all' | StaffRole>('all');
  protected readonly cityFilter = signal<'all' | RegionKey>('all');
  protected readonly outletFilter = signal<string>('all');
  protected readonly searchQuery = signal('');
  protected readonly pageSize = signal<number>(10);
  protected readonly currentPage = signal<number>(1);

  // Modals
  protected readonly selectedCityForForm = signal<RegionKey>('bengaluru');
  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly viewingUser = signal<SystemUser | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly bannerMessage = signal<string | null>(null);

  protected readonly outletsForSelectedCity = computed(() =>
    this.store
      .outlets()
      .filter((o) => o.cityKey === this.selectedCityForForm()),
  );

  protected readonly filterOutletOptions = computed<readonly CityOutlet[]>(() => {
    const city = this.cityFilter();
    if (city === 'all') return this.store.outlets();
    return this.store.outlets().filter((o) => o.cityKey === city);
  });

  protected readonly hasActiveFilters = computed(
    () =>
      this.roleFilter() !== 'all' ||
      this.cityFilter() !== 'all' ||
      this.outletFilter() !== 'all' ||
      this.searchQuery().trim().length > 0,
  );

  protected readonly filteredUsers = computed(() => {
    const r = this.roleFilter();
    const c = this.cityFilter();
    const o = this.outletFilter();
    const q = this.searchQuery().trim().toLowerCase();
    return this.store.systemUsers().filter((u) => {
      const roleMatch = r === 'all' || u.role === r;
      const cityMatch = c === 'all' || u.cityKey === c;
      const outletMatch = o === 'all' || u.outletId === o;
      const outletLabel = this.outletName(u.outletId).toLowerCase();
      const code = (u.employeeCode ?? '').toLowerCase();
      const qMatch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        code.includes(q) ||
        outletLabel.includes(q);
      return roleMatch && cityMatch && outletMatch && qMatch;
    });
  });

  protected readonly totalPages = computed(() => {
    const total = this.filteredUsers().length;
    return Math.max(1, Math.ceil(total / Math.max(1, this.pageSize())));
  });

  protected readonly safePage = computed(() =>
    Math.min(this.totalPages(), Math.max(1, this.currentPage())),
  );

  protected readonly pageNumbers = computed(() =>
    Array.from({length: this.totalPages()}, (_, i) => i + 1),
  );

  protected readonly paginatedUsers = computed(() => {
    const size = Math.max(1, this.pageSize());
    const start = (this.safePage() - 1) * size;
    return this.filteredUsers().slice(start, start + size);
  });

  protected readonly rangeLabel = computed(() => {
    const total = this.filteredUsers().length;
    if (total === 0) return '0 of 0 users';
    const size = Math.max(1, this.pageSize());
    const start = (this.safePage() - 1) * size + 1;
    const end = Math.min(total, this.safePage() * size);
    return `Showing ${start}–${end} of ${total} users`;
  });

  protected readonly userForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', {nonNullable: true}),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    role: new FormControl<StaffRole>('Sales Boy', {nonNullable: true}),
    cityKey: new FormControl<RegionKey>('bengaluru', {nonNullable: true}),
    outletId: new FormControl('', {nonNullable: true}),
  });

  protected roleCount(role: StaffRole): number {
    return this.store.systemUsers().filter((u) => u.role === role).length;
  }

  protected cityLabel(key: RegionKey): string {
    return this.regions.find((r) => r.key === key)?.shortLabel ?? key;
  }

  protected outletFor(id: string): CityOutlet | undefined {
    return this.store.outlets().find((o) => o.id === id);
  }

  protected outletName(id: string): string {
    return this.outletFor(id)?.name ?? 'Assigned Hub';
  }

  protected initials(name: string): string {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return 'TB';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  protected roleDescription(role: StaffRole): string {
    if (role === 'Admin') {
      return 'Full system access across Analytics, Users & Roles, all city outlets, payroll, employees, motor parts catalog, and social reviews.';
    }
    if (role === 'Outlet Manager') {
      return 'Can add, modify, and delete employees, social reviews, and motor parts for the associated outlet only.';
    }
    if (role === 'Store Sales-Manager') {
      return 'Can modify social reviews (no delete) and add or modify motor parts (no delete) for the associated outlet only.';
    }
    return 'Read-only access to own payroll and attendance (with Check-In/Out), plus performing counter sales for the assigned outlet only.';
  }

  protected setRoleFilter(role: 'all' | StaffRole): void {
    this.roleFilter.set(role);
    this.currentPage.set(1);
  }

  protected onCityFilterChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.cityFilter.set(select.value as 'all' | RegionKey);
    this.outletFilter.set('all');
    this.currentPage.set(1);
  }

  protected onOutletFilterChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.outletFilter.set(select.value);
    this.currentPage.set(1);
  }

  protected onPageSizeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const size = Number(select.value);
    if (!Number.isNaN(size) && size > 0) {
      this.pageSize.set(size);
      this.currentPage.set(1);
    }
  }

  protected goToPage(page: number): void {
    this.currentPage.set(Math.min(this.totalPages(), Math.max(1, page)));
  }

  protected resetFilters(): void {
    this.roleFilter.set('all');
    this.cityFilter.set('all');
    this.outletFilter.set('all');
    this.searchQuery.set('');
    this.currentPage.set(1);
  }

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
    this.currentPage.set(1);
  }

  protected onCityChange(): void {
    const cityKey = this.userForm.controls.cityKey.value;
    this.selectedCityForForm.set(cityKey);
    const first = this.store.outlets().find((o) => o.cityKey === cityKey);
    if (first) {
      this.userForm.controls.outletId.setValue(first.id);
    }
  }

  protected openViewModal(user: SystemUser): void {
    this.viewingUser.set(user);
  }

  protected closeViewModal(): void {
    this.viewingUser.set(null);
  }

  protected onEscape(): void {
    if (this.viewingUser()) {
      this.closeViewModal();
    } else if (this.modalOpen()) {
      this.closeModal();
    }
  }

  protected openAddModal(): void {
    this.editingId.set(null);
    this.formError.set(null);
    const defaultCity: RegionKey = 'bengaluru';
    this.selectedCityForForm.set(defaultCity);
    const firstOutlet = this.store
      .outlets()
      .find((o) => o.cityKey === defaultCity);
    this.userForm.reset({
      name: '',
      email: '',
      phone: '',
      password: 'StaffDemo#2026',
      role: 'Sales Boy',
      cityKey: defaultCity,
      outletId: firstOutlet?.id ?? '',
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(user: SystemUser): void {
    this.editingId.set(user.id);
    this.formError.set(null);
    this.selectedCityForForm.set(user.cityKey);
    this.userForm.reset({
      name: user.name,
      email: user.email,
      phone: user.phone,
      password: user.password,
      role: user.role,
      cityKey: user.cityKey,
      outletId: user.outletId,
    });
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
    this.formError.set(null);
  }

  protected saveUser(): void {
    if (this.userForm.invalid) {
      this.formError.set(
        'Enter a full name, valid email, and password (at least 6 characters).',
      );
      return;
    }
    const v = this.userForm.getRawValue();
    const editingId = this.editingId();
    if (editingId) {
      const existing = this.store.systemUsers().find((u) => u.id === editingId);
      const res = this.store.updateSystemUser(editingId, {
        ...(existing ?? {}),
        name: v.name.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
        password: v.password,
        role: v.role,
        cityKey: v.cityKey,
        outletId: v.outletId,
        active: existing?.active ?? true,
      });
      if (!res.ok) {
        this.formError.set(res.message);
        return;
      }
      this.bannerMessage.set(`Updated "${v.name.trim()}" (${v.role}).`);
    } else {
      const nextCodeNum = this.store.systemUsers().length + 1;
      const res = this.store.addSystemUser({
        employeeCode: `TB-USR-${String(nextCodeNum).padStart(3, '0')}`,
        name: v.name.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
        password: v.password,
        role: v.role,
        cityKey: v.cityKey,
        outletId: v.outletId,
        active: true,
        department:
          v.role === 'Admin'
            ? 'Executive Operations'
            : v.role === 'Outlet Manager'
              ? 'Outlet Operations'
              : v.role === 'Store Sales-Manager'
                ? 'Counter Sales & Reviews'
                : 'Front Counter Sales',
        joiningDate: '2026-12-21',
        shiftTiming: '09:00 AM – 06:00 PM',
        reportingManager: 'Vikram Deshpande',
        attendancePct: 100,
        baseSalary:
          v.role === 'Admin'
            ? 90000
            : v.role === 'Outlet Manager'
              ? 55000
              : v.role === 'Store Sales-Manager'
                ? 44000
                : 22000,
        bonus: 0,
        lastActiveLabel: 'Just created',
      });
      if (!res.ok) {
        this.formError.set(res.message);
        return;
      }
      this.bannerMessage.set(
        `Added "${res.user.name}" as ${res.user.role}. They can now sign in to Dealer Ops with ${res.user.email}.`,
      );
    }
    this.closeModal();
  }

  protected toggleActive(user: SystemUser): void {
    const ok = this.store.toggleSystemUserActive(user.id);
    if (!ok) {
      this.bannerMessage.set(
        'You cannot disable the currently signed-in account.',
      );
      return;
    }
    this.bannerMessage.set(
      `${user.name} is now ${user.active ? 'disabled' : 'active'}.`,
    );
  }

  protected removeUser(user: SystemUser): void {
    const ok = this.store.deleteSystemUser(user.id);
    if (!ok) {
      this.bannerMessage.set(
        'You cannot delete the currently signed-in account.',
      );
      return;
    }
    this.bannerMessage.set(`Removed system user "${user.name}".`);
  }
}
