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
  EmployeePayroll,
  EmployeeStatus,
  REGION_OPTIONS,
  USER_PAGE_SIZE_OPTIONS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-admin-employees',
  imports: [ReactiveFormsModule, MatIconModule, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    <app-admin-shell
      pageTitle="Manage Employees"
      pageSubtitle="Enroll new employees, update hub assignments, or manage workshop technicians and dispatch staff"
    >
      <div header-actions>
        @if (store.canManageEmployees()) {
          <button
            type="button"
            (click)="openAddModal()"
            class="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-body text-label-sm shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >person_add</mat-icon
            >
            <span class="hidden sm:inline">Enroll New Employee</span>
            <span class="sm:hidden">Enroll</span>
          </button>
        }
      </div>

      @if (!store.canManageEmployees()) {
        <section
          class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3"
        >
          <mat-icon
            class="text-[28px] w-[28px] h-[28px] text-light-error dark:text-dark-error"
            aria-hidden="true"
            >lock</mat-icon
          >
          <h2
            class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            Access Restricted
          </h2>
          <p
            class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md"
          >
            Only Admin and Outlet Manager roles can add, modify, or delete
            employees. Your current role is
            {{ store.currentStaffRole() || 'Guest' }}.
          </p>
        </section>
      } @else {
        @if (store.isOutletScopedManager()) {
          <div
            class="rounded-md bg-light-secondary-container/50 dark:bg-dark-secondary-container/30 border border-light-secondary/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span class="font-medium text-light-on-surface dark:text-dark-on-surface">
              Outlet Scope:
              <strong>{{
                store.currentStaffOutlet()?.name || 'Assigned Outlet'
              }}</strong>
              ({{ store.currentStaffCityLabel() }})
            </span>
            <span class="text-light-secondary dark:text-dark-secondary font-semibold">
              Add, Modify &amp; Delete enabled for {{ store.currentStaffCityLabel() }} hub staff
            </span>
          </div>
        }

      <!-- Summary KPI Strip -->
      <section
        class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-lg items-stretch"
      >
        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Total Staff</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.payrollSummary().staffCount }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Across 5 Indian hubs</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Active</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-success dark:text-dark-success tabular-nums"
            >{{ store.payrollSummary().activeCount }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Scheduled on duty</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >On Leave</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-warning dark:text-dark-warning tabular-nums"
            >{{ store.payrollSummary().onLeaveCount }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Temporary absence</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Avg Base Salary</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.payrollSummary().avgFormatted }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Monthly per employee</span
          >
        </article>
      </section>

      @if (enrolledBanner()) {
        <div
          role="status"
          class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm tb-animate-pop"
        >
          <span
            class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
            >{{ enrolledBanner() }}</span
          >
          <button
            type="button"
            (click)="enrolledBanner.set('')"
            aria-label="Dismiss notification"
            class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >close</mat-icon
            >
          </button>
        </div>
      }

      <!-- Filter & Sort Bar -->
      <section
        class="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-sm"
      >
        <div class="flex flex-wrap items-center gap-gutter-sm">
          @if (!store.isOutletScopedManager()) {
            <select
              [value]="regionFilter()"
              (change)="onRegionChange($event)"
              aria-label="Filter employees by hub"
              class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
            >
              <option value="all">All Hubs</option>
              @for (region of regions; track region.key) {
                <option [value]="region.shortLabel">
                  {{ region.shortLabel }}
                </option>
              }
            </select>
          } @else {
            <span
              class="rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs inline-flex items-center gap-1.5"
            >
              <mat-icon class="text-[14px] w-[14px] h-[14px]" aria-hidden="true"
                >location_on</mat-icon
              >
              <span>{{ store.currentStaffCityLabel() }} Hub</span>
            </span>
          }

          <select
            [value]="statusFilter()"
            (change)="onStatusChange($event)"
            aria-label="Filter employees by status"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
          </select>

          <select
            [value]="sortBy()"
            (change)="onSortChange($event)"
            aria-label="Sort employees"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
          >
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="name-desc">Sort: Name (Z–A)</option>
            <option value="salary-desc">Sort: Salary (High–Low)</option>
            <option value="salary-asc">Sort: Salary (Low–High)</option>
            <option value="joined-desc">Sort: Joined (Newest)</option>
            <option value="joined-asc">Sort: Joined (Oldest)</option>
            <option value="hub-asc">Sort: Hub (A–Z)</option>
          </select>

          <input
            type="search"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            placeholder="Search ID, name, role, or phone..."
            aria-label="Search employees"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-md py-gutter-xs w-64"
          />

          @if (hasActiveFilters()) {
            <button
              type="button"
              (click)="resetFilters()"
              class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs text-label-sm font-medium text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              Reset filters
            </button>
          }
        </div>

        <span
          class="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
        >
          {{ filteredEmployees().length }} employees
        </span>
      </section>

      <!-- Mobile Staff Cards -->
      <section class="flex flex-col gap-gutter-sm md:hidden">
        @for (emp of paginatedEmployees(); track emp.id) {
          <article
            class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs"
          >
            <div class="flex items-start justify-between gap-gutter-sm">
              <div>
                <span
                  class="font-mono text-label-sm text-light-secondary dark:text-dark-secondary block"
                  >{{ emp.employeeCode || 'TB-EMP' }}</span
                >
                <h2
                  class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ emp.name }}
                </h2>
                <p
                  class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {{ emp.role }} · {{ emp.region }}
                </p>
              </div>
              <span
                [class]="
                  emp.status === 'Active'
                    ? 'font-body text-label-sm text-light-success dark:text-dark-success'
                    : 'font-body text-label-sm text-light-warning dark:text-dark-warning'
                "
              >
                {{ emp.status }}
              </span>
            </div>
            <p
              class="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {{ emp.phone }}
              @if (emp.joiningDate) {
                <span> · Joined {{ emp.joiningDate }}</span>
              }
            </p>
            <div class="flex items-center justify-between pt-1">
              <span
                class="font-mono text-mono-md tabular-nums font-semibold text-light-on-surface dark:text-dark-on-surface"
                >₹{{ store.formatInr(emp.amount) }} / mo</span
              >
              <div class="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  (click)="openEditModal(emp)"
                  [attr.aria-label]="'Edit ' + emp.name"
                  class="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
                >
                  <mat-icon
                    class="text-[18px] w-[18px] h-[18px]"
                    aria-hidden="true"
                    >edit</mat-icon
                  >
                </button>
                <button
                  type="button"
                  (click)="store.deleteEmployee(emp.id)"
                  [attr.aria-label]="'Remove ' + emp.name"
                  class="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                >
                  <mat-icon
                    class="text-[18px] w-[18px] h-[18px]"
                    aria-hidden="true"
                    >delete</mat-icon
                  >
                </button>
              </div>
            </div>
          </article>
        }
      </section>

      <!-- Desktop Employee Directory Table -->
      <section
        class="hidden md:block rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
      >
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead
              class="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant"
            >
              <tr>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  ID &amp; Name
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Hub Location
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Contact
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Monthly Salary
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Status
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
            >
              @if (filteredEmployees().length === 0) {
                <tr>
                  <td
                    colspan="6"
                    class="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No employees matched your search. Click "Enroll New
                    Employee" to add a team member.
                  </td>
                </tr>
              } @else {
                @for (emp of paginatedEmployees(); track emp.id) {
                  <tr
                    class="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
                  >
                    <td class="px-gutter-md py-gutter-md">
                      <span
                        class="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface block"
                        >{{ emp.name }}</span
                      >
                      <span
                        class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                        >{{ emp.employeeCode || 'TB-EMP' }} · {{ emp.role }}
                        @if (emp.joiningDate) {
                          <span> · Joined {{ emp.joiningDate }}</span>
                        }
                      </span>
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-body text-label-sm text-light-secondary dark:text-dark-secondary whitespace-nowrap"
                    >
                      {{ emp.region }}
                    </td>
                    <td class="px-gutter-md py-gutter-md">
                      <span
                        class="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface block whitespace-nowrap"
                        >{{ emp.phone }}</span
                      >
                      <span
                        class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                        >{{ emp.email }}</span
                      >
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums text-right whitespace-nowrap"
                    >
                      ₹{{ store.formatInr(emp.amount) }}
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-body text-label-sm whitespace-nowrap"
                    >
                      <span
                        [class]="
                          emp.status === 'Active'
                            ? 'text-light-success dark:text-dark-success'
                            : 'text-light-warning dark:text-dark-warning'
                        "
                      >
                        {{ emp.status }}
                      </span>
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md text-right whitespace-nowrap"
                    >
                      <button
                        type="button"
                        (click)="openEditModal(emp)"
                        [attr.aria-label]="'Edit ' + emp.name"
                        class="p-gutter-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
                      >
                        <mat-icon
                          class="text-[18px] w-[18px] h-[18px]"
                          aria-hidden="true"
                          >edit</mat-icon
                        >
                      </button>
                      <button
                        type="button"
                        (click)="store.deleteEmployee(emp.id)"
                        [attr.aria-label]="'Remove ' + emp.name"
                        class="p-gutter-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                      >
                        <mat-icon
                          class="text-[18px] w-[18px] h-[18px]"
                          aria-hidden="true"
                          >delete</mat-icon
                        >
                      </button>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- Pagination Controls -->
      <section
        class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
      >
        <div class="flex flex-wrap items-center gap-gutter-sm">
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
          >
            Showing {{ pageRangeStart() }}–{{ pageRangeEnd() }} of
            {{ filteredEmployees().length }}
          </span>
          <label class="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Rows</span>
            <select
              [value]="pageSize()"
              (change)="onPageSizeChange($event)"
              aria-label="Employees per page"
              class="rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-2 py-1"
            >
              @for (size of pageSizeOptions; track size) {
                <option [value]="size">{{ size }}</option>
              }
            </select>
          </label>
        </div>

        <div class="flex items-center gap-gutter-xs">
          <button
            type="button"
            [disabled]="currentPage() <= 1"
            (click)="goToPage(currentPage() - 1)"
            class="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-1 text-label-sm text-light-on-surface dark:text-dark-on-surface disabled:opacity-40"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >chevron_left</mat-icon
            >
            <span>Prev</span>
          </button>
          <span
            class="font-mono text-label-sm tabular-nums text-light-on-surface dark:text-dark-on-surface px-2"
          >
            Page {{ currentPage() }} / {{ totalPages() }}
          </span>
          <button
            type="button"
            [disabled]="currentPage() >= totalPages()"
            (click)="goToPage(currentPage() + 1)"
            class="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-1 text-label-sm text-light-on-surface dark:text-dark-on-surface disabled:opacity-40"
          >
            <span>Next</span>
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >chevron_right</mat-icon
            >
          </button>
        </div>
      </section>
      }
    </app-admin-shell>

    <!-- Enroll / Edit Employee Modal -->
    @if (modalOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Enroll or edit employee"
        class="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/70 flex items-center justify-center p-gutter-md tb-animate-fade"
      >
        <div
          class="fixed inset-0"
          (click)="closeModal()"
          aria-hidden="true"
        ></div>

        <div
          class="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md tb-animate-pop"
        >
          <div class="flex items-center justify-between">
            <h3
              class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              {{ editingId() ? 'Edit Employee' : 'Enroll New Employee' }}
            </h3>
            <button
              type="button"
              (click)="closeModal()"
              aria-label="Close modal"
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <mat-icon
                class="text-[20px] w-[20px] h-[20px]"
                aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>

          <form
            [formGroup]="employeeForm"
            (ngSubmit)="saveEmployee()"
            class="flex flex-col gap-gutter-sm"
          >
            <label class="flex flex-col gap-gutter-xs">
              <span
                class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >Full Name</span
              >
              <input
                type="text"
                formControlName="name"
                placeholder="e.g. Arindam Bose"
                class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
              />
            </label>

            <div class="grid grid-cols-2 gap-gutter-sm">
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Role</span
                >
                <input
                  type="text"
                  formControlName="role"
                  placeholder="Lead Technician"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                />
              </label>

              <div class="flex flex-col gap-gutter-xs">
                <label
                  for="emp-hub-location"
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Hub Location</label
                >
                @if (store.isOutletScopedManager()) {
                  <input
                    id="emp-hub-location"
                    type="text"
                    formControlName="region"
                    readonly
                    class="rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant text-body-md px-gutter-sm py-gutter-xs cursor-not-allowed"
                  />
                } @else {
                  <select
                    id="emp-hub-location"
                    formControlName="region"
                    class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                  >
                    @for (region of regions; track region.key) {
                      <option [value]="region.shortLabel">
                        {{ region.shortLabel }}
                      </option>
                    }
                  </select>
                }
              </div>
            </div>

            <div class="grid grid-cols-2 gap-gutter-sm">
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Phone</span
                >
                <input
                  type="tel"
                  formControlName="phone"
                  placeholder="+91 98300 12345"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                />
              </label>

              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Joining Date</span
                >
                <input
                  type="date"
                  formControlName="joiningDate"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                />
              </label>
            </div>

            <div class="grid grid-cols-2 gap-gutter-sm">
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Email</span
                >
                <input
                  type="email"
                  formControlName="email"
                  placeholder="name@torquebazaar.in"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                />
              </label>

              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Status</span
                >
                <select
                  formControlName="status"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </label>
            </div>

            <div class="grid grid-cols-2 gap-gutter-sm">
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Base Salary (₹)</span
                >
                <input
                  type="number"
                  formControlName="amount"
                  placeholder="40000"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs tabular-nums"
                />
              </label>
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Monthly Bonus (₹)</span
                >
                <input
                  type="number"
                  formControlName="bonus"
                  placeholder="0"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs tabular-nums"
                />
              </label>
            </div>

            @if (formError()) {
              <p
                class="font-body text-label-sm text-light-error dark:text-dark-error"
              >
                Please fill in name, role, valid email, and base salary above
                zero.
              </p>
            }

            <div class="flex justify-end gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                (click)="closeModal()"
                class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg py-gutter-xs font-body text-label-lg hover:opacity-90 transition-opacity"
              >
                {{ editingId() ? 'Save Changes' : 'Enroll Employee' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class AdminEmployees {
  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;
  protected readonly pageSizeOptions = USER_PAGE_SIZE_OPTIONS;

  protected readonly regionFilter = signal<string>('all');
  protected readonly statusFilter = signal<'all' | EmployeeStatus>('all');
  protected readonly sortBy = signal<
    | 'name-asc'
    | 'name-desc'
    | 'salary-desc'
    | 'salary-asc'
    | 'joined-desc'
    | 'joined-asc'
    | 'hub-asc'
  >('name-asc');
  protected readonly searchQuery = signal<string>('');
  protected readonly pageSize = signal<number>(10);
  protected readonly currentPage = signal<number>(1);
  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly formError = signal(false);
  protected readonly enrolledBanner = signal('');

  protected readonly hasActiveFilters = computed(
    () =>
      (!this.store.isOutletScopedManager() && this.regionFilter() !== 'all') ||
      this.statusFilter() !== 'all' ||
      this.searchQuery().trim().length > 0 ||
      this.sortBy() !== 'name-asc',
  );

  protected readonly filteredEmployees = computed(() => {
    const scoped = this.store.isOutletScopedManager();
    const scopedCity = this.store.currentStaffCityLabel();
    const reg = scoped ? scopedCity : this.regionFilter();
    const status = this.statusFilter();
    const sort = this.sortBy();
    const q = this.searchQuery().trim().toLowerCase();
    const filtered = this.store.payroll().filter((emp) => {
      const regMatch = reg === 'all' || emp.region === reg;
      const statusMatch = status === 'all' || emp.status === status;
      const qMatch =
        !q ||
        (emp.employeeCode ?? '').toLowerCase().includes(q) ||
        emp.name.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        emp.phone.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q);
      return regMatch && statusMatch && qMatch;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'salary-desc':
          return b.amount - a.amount;
        case 'salary-asc':
          return a.amount - b.amount;
        case 'joined-desc':
          return (b.joiningDate ?? '').localeCompare(a.joiningDate ?? '');
        case 'joined-asc':
          return (a.joiningDate ?? '').localeCompare(b.joiningDate ?? '');
        case 'hub-asc':
          return a.region.localeCompare(b.region) || a.name.localeCompare(b.name);
        default:
          return a.name.localeCompare(b.name);
      }
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredEmployees().length / this.pageSize())),
  );

  protected readonly paginatedEmployees = computed(() => {
    const safePage = Math.min(this.currentPage(), this.totalPages());
    const start = (safePage - 1) * this.pageSize();
    return this.filteredEmployees().slice(start, start + this.pageSize());
  });

  protected readonly pageRangeStart = computed(() => {
    if (this.filteredEmployees().length === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return (safePage - 1) * this.pageSize() + 1;
  });

  protected readonly pageRangeEnd = computed(() => {
    const total = this.filteredEmployees().length;
    if (total === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return Math.min(safePage * this.pageSize(), total);
  });

  protected readonly employeeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    role: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    region: new FormControl('Kolkata', {nonNullable: true}),
    phone: new FormControl('+91 ', {nonNullable: true}),
    joiningDate: new FormControl('2026-12-20', {nonNullable: true}),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    amount: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
    ]),
    bonus: new FormControl<number>(0, {nonNullable: true}),
    status: new FormControl<EmployeeStatus>('Active', {nonNullable: true}),
  });

  protected onRegionChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.regionFilter.set(select.value);
    this.currentPage.set(1);
  }

  protected onStatusChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.statusFilter.set(select.value as 'all' | EmployeeStatus);
    this.currentPage.set(1);
  }

  protected onSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sortBy.set(
      select.value as
        | 'name-asc'
        | 'name-desc'
        | 'salary-desc'
        | 'salary-asc'
        | 'joined-desc'
        | 'joined-asc'
        | 'hub-asc',
    );
    this.currentPage.set(1);
  }

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
    this.currentPage.set(1);
  }

  protected onPageSizeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.pageSize.set(Number(select.value) || 10);
    this.currentPage.set(1);
  }

  protected goToPage(page: number): void {
    const clamped = Math.max(1, Math.min(page, this.totalPages()));
    this.currentPage.set(clamped);
  }

  protected resetFilters(): void {
    if (!this.store.isOutletScopedManager()) {
      this.regionFilter.set('all');
    }
    this.statusFilter.set('all');
    this.sortBy.set('name-asc');
    this.searchQuery.set('');
    this.currentPage.set(1);
  }

  protected openAddModal(): void {
    this.editingId.set(null);
    this.formError.set(false);
    const defaultRegion = this.store.isOutletScopedManager()
      ? this.store.currentStaffCityLabel()
      : 'Kolkata';
    this.employeeForm.reset({
      name: '',
      role: '',
      region: defaultRegion,
      phone: '+91 ',
      joiningDate: '2026-12-20',
      email: '',
      amount: null,
      bonus: 0,
      status: 'Active',
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(emp: EmployeePayroll): void {
    this.editingId.set(emp.id);
    this.formError.set(false);
    this.employeeForm.reset({
      name: emp.name,
      role: emp.role,
      region: this.store.isOutletScopedManager()
        ? this.store.currentStaffCityLabel()
        : emp.region,
      phone: emp.phone,
      joiningDate: emp.joiningDate ?? '2026-12-20',
      email: emp.email,
      amount: emp.amount,
      bonus: emp.bonus,
      status: emp.status,
    });
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
    this.formError.set(false);
  }

  protected onEscape(): void {
    if (this.modalOpen()) {
      this.closeModal();
    }
  }

  protected saveEmployee(): void {
    if (this.employeeForm.invalid) {
      this.formError.set(true);
      return;
    }
    this.formError.set(false);
    const val = this.employeeForm.getRawValue();
    const resolvedRegion = this.store.isOutletScopedManager()
      ? this.store.currentStaffCityLabel()
      : val.region;
    const payload = {
      name: val.name.trim(),
      role: val.role.trim(),
      region: resolvedRegion,
      phone: val.phone.trim(),
      joiningDate: val.joiningDate,
      email: val.email.trim(),
      amount: Number(val.amount) || 0,
      bonus: Math.max(0, Number(val.bonus) || 0),
      status: val.status,
    };

    const currentId = this.editingId();
    if (currentId) {
      this.store.updateEmployee(currentId, payload);
      this.enrolledBanner.set(`Updated employee profile for ${payload.name}.`);
    } else {
      const enrolled = this.store.addEmployee(payload);
      this.enrolledBanner.set(
        `Enrolled ${enrolled.name} (${enrolled.employeeCode}) at ${enrolled.region} Hub and added to Payroll.`,
      );
    }
    this.modalOpen.set(false);
  }
}
