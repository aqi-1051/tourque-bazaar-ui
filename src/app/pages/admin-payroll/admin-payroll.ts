import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {AdminShell} from '../../components/admin-shell/admin-shell';
import {
  REGION_OPTIONS,
  USER_PAGE_SIZE_OPTIONS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

type PayFilter = 'all' | 'paid' | 'pending';
type PaySort =
  | 'name-asc'
  | 'name-desc'
  | 'net-desc'
  | 'net-asc'
  | 'base-desc'
  | 'bonus-desc'
  | 'hub-asc';

@Component({
  selector: 'app-admin-payroll',
  imports: [MatIconModule, RouterLink, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-shell
      pageTitle="Employee Payroll"
      [pageSubtitle]="'Review monthly paychecks, bonus adjustments, and settle pending technician payouts · ' + currentMonthLabel"
    >
      <div header-actions>
        @if (
          store.canAccessSection('payroll') &&
          store.payrollSummary().pendingCount > 0
        ) {
          <button
            type="button"
            (click)="store.markAllEmployeesPaid()"
            class="hidden sm:inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-body text-label-sm shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <mat-icon
              class="text-[16px] w-[16px] h-[16px]"
              aria-hidden="true"
              >done_all</mat-icon
            >
            <span>Mark All Paid</span>
          </button>
        }
      </div>

      @if (!store.canAccessSection('payroll')) {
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
            Admin Access Only
          </h2>
          <p
            class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md"
          >
            Organization-wide payroll management is restricted to Admin accounts.
            Sales Boy staff can view their own payslip from My Desk.
          </p>
        </section>
      } @else {

      <!-- Summary KPI Strip -->
      <section
        class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-lg items-stretch"
      >
        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Total Monthly Payroll</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.payrollSummary().formatted }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Base + Bonus · Dec 2026</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Paid Out</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-success dark:text-dark-success tabular-nums"
            >{{ store.payrollSummary().paidFormatted }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Disbursed via bank transfer</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Pending Payout</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-warning dark:text-dark-warning tabular-nums"
            >{{ store.payrollSummary().pendingFormatted }}</span
          >
          <span
            class="font-body text-label-sm text-light-warning dark:text-dark-warning tabular-nums"
            >{{ store.payrollSummary().pendingCount }} employees pending</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Employees on Payroll</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.payrollSummary().staffCount }}</span
          >
          <a
            routerLink="/admin/employees"
            class="font-body text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
            >Manage employee roster →</a
          >
        </article>
      </section>

      <!-- Current Month View Banner -->
      <section
        class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm"
      >
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span
              class="w-10 h-10 rounded-md bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0"
            >
              <mat-icon class="text-[20px] w-[20px] h-[20px]" aria-hidden="true"
                >calendar_month</mat-icon
              >
            </span>
            <div>
              <h2
                class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
              >
                Current Month View · {{ currentMonthLabel }}
              </h2>
              <p
                class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Pay cycle: 01 Dec 2026 – 31 Dec 2026 · 26 working days · Payout
                cutoff: 30 Dec 2026
              </p>
            </div>
          </div>

          <div class="flex items-center gap-gutter-md text-label-sm tabular-nums">
            <span class="text-light-success dark:text-dark-success font-semibold">
              {{ paidStaffCount() }} / {{ store.payrollSummary().staffCount }} Paid
            </span>
            <span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {{ payoutProgressPct() }}% settled
            </span>
          </div>
        </div>

        <div
          class="h-2 w-full rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden"
          role="progressbar"
          [attr.aria-valuenow]="payoutProgressPct()"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Current month payroll settlement progress"
        >
          <div
            class="h-full rounded-full bg-light-success dark:bg-dark-success transition-all duration-300"
            [style.width.%]="payoutProgressPct()"
          ></div>
        </div>
      </section>

      <!-- Filter & Sort Bar -->
      <section
        class="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
      >
        <div class="flex flex-wrap items-center gap-gutter-xs">
          @for (filter of statusFilters; track filter.key) {
            <button
              type="button"
              (click)="setStatusFilter(filter.key)"
              [class]="
                statusFilter() === filter.key
                  ? 'rounded-full px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-body text-label-sm whitespace-nowrap transition-colors'
                  : 'rounded-full px-gutter-md py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-sm whitespace-nowrap transition-colors'
              "
            >
              {{ filter.label }}
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <select
            [value]="regionFilter()"
            (change)="onRegionChange($event)"
            aria-label="Filter payroll by hub"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
          >
            <option value="all">All Hubs</option>
            @for (region of regions; track region.key) {
              <option [value]="region.shortLabel">
                {{ region.shortLabel }}
              </option>
            }
          </select>

          <select
            [value]="sortBy()"
            (change)="onSortChange($event)"
            aria-label="Sort payroll records"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
          >
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="name-desc">Sort: Name (Z–A)</option>
            <option value="net-desc">Sort: Net Pay (High–Low)</option>
            <option value="net-asc">Sort: Net Pay (Low–High)</option>
            <option value="base-desc">Sort: Base Salary (High–Low)</option>
            <option value="bonus-desc">Sort: Bonus (High–Low)</option>
            <option value="hub-asc">Sort: Hub (A–Z)</option>
          </select>

          <input
            type="search"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            placeholder="Search employee or role..."
            aria-label="Search payroll"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-md py-gutter-xs w-56"
          />

          @if (hasActiveFilters()) {
            <button
              type="button"
              (click)="resetFilters()"
              class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs text-label-sm font-medium text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              Reset
            </button>
          }

          @if (store.payrollSummary().pendingCount > 0) {
            <button
              type="button"
              (click)="store.markAllEmployeesPaid()"
              class="sm:hidden inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-body text-label-sm whitespace-nowrap"
            >
              <mat-icon
                class="text-[15px] w-[15px] h-[15px]"
                aria-hidden="true"
                >done_all</mat-icon
              >
              <span>Pay All</span>
            </button>
          }
        </div>
      </section>

      <!-- Mobile Payroll Cards -->
      <section class="flex flex-col gap-gutter-sm md:hidden">
        @for (emp of paginatedEmployees(); track emp.id) {
          <article
            class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
          >
            <div class="flex items-start justify-between gap-gutter-sm">
              <div>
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
                  emp.paid
                    ? 'font-body text-label-sm text-light-success dark:text-dark-success'
                    : 'font-body text-label-sm text-light-warning dark:text-dark-warning'
                "
              >
                {{ emp.paid ? 'Paid' : 'Pending' }}
              </span>
            </div>

            <div
              class="grid grid-cols-3 gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant text-label-sm"
            >
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Base</span
                >
                <span
                  class="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface"
                  >₹{{ store.formatInr(emp.amount) }}</span
                >
              </div>
              <div>
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Bonus</span
                >
                <span
                  class="font-mono tabular-nums text-light-secondary dark:text-dark-secondary"
                  >₹{{ store.formatInr(emp.bonus) }}</span
                >
              </div>
              <div class="text-right">
                <span
                  class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                  >Net Pay</span
                >
                <span
                  class="font-mono tabular-nums font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >₹{{ store.formatInr(emp.amount + emp.bonus) }}</span
                >
              </div>
            </div>

            <div class="flex items-center justify-between gap-gutter-sm pt-1">
              <div class="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  (click)="store.updateEmployeeBonus(emp.id, emp.bonus - 500)"
                  aria-label="Decrease bonus by 500"
                  class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-2 py-0.5 font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  -₹500
                </button>
                <button
                  type="button"
                  (click)="store.updateEmployeeBonus(emp.id, emp.bonus + 500)"
                  aria-label="Increase bonus by 500"
                  class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-2 py-0.5 font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  +₹500
                </button>
              </div>
              <button
                type="button"
                (click)="store.toggleEmployeePaid(emp.id)"
                [class]="
                  emp.paid
                    ? 'rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-label-sm text-light-on-surface dark:text-dark-on-surface'
                    : 'rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-body text-label-sm'
                "
              >
                {{ emp.paid ? 'Mark Pending' : 'Mark Paid' }}
              </button>
            </div>
          </article>
        }
      </section>

      <!-- Desktop Payroll Table -->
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
                  Employee
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Hub
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Base Salary
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Bonus Adjustment
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Net Pay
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
                  Action
                </th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
            >
              @if (filteredEmployees().length === 0) {
                <tr>
                  <td
                    colspan="7"
                    class="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No payroll entries match the current filter.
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
                        >{{ emp.role }}</span
                      >
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-body text-label-sm text-light-secondary dark:text-dark-secondary whitespace-nowrap"
                    >
                      {{ emp.region }}
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums text-right whitespace-nowrap"
                    >
                      ₹{{ store.formatInr(emp.amount) }}
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md text-right whitespace-nowrap"
                    >
                      <div class="inline-flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          (click)="
                            store.updateEmployeeBonus(emp.id, emp.bonus - 500)
                          "
                          [attr.aria-label]="
                            'Decrease bonus for ' + emp.name
                          "
                          class="w-6 h-6 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                        >
                          <mat-icon
                            class="text-[14px] w-[14px] h-[14px]"
                            aria-hidden="true"
                            >remove</mat-icon
                          >
                        </button>
                        <span
                          class="font-mono text-mono-md tabular-nums text-light-secondary dark:text-dark-secondary min-w-[68px] text-right"
                          >₹{{ store.formatInr(emp.bonus) }}</span
                        >
                        <button
                          type="button"
                          (click)="
                            store.updateEmployeeBonus(emp.id, emp.bonus + 500)
                          "
                          [attr.aria-label]="
                            'Increase bonus for ' + emp.name
                          "
                          class="w-6 h-6 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                        >
                          <mat-icon
                            class="text-[14px] w-[14px] h-[14px]"
                            aria-hidden="true"
                            >add</mat-icon
                          >
                        </button>
                      </div>
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-mono text-mono-md font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums text-right whitespace-nowrap"
                    >
                      ₹{{ store.formatInr(emp.amount + emp.bonus) }}
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md whitespace-nowrap font-body text-label-sm"
                    >
                      @if (emp.paid) {
                        <span
                          class="text-light-success dark:text-dark-success"
                          >Paid</span
                        >
                      } @else {
                        <span
                          class="text-light-warning dark:text-dark-warning"
                          >Pending</span
                        >
                      }
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md text-right whitespace-nowrap"
                    >
                      <button
                        type="button"
                        (click)="store.toggleEmployeePaid(emp.id)"
                        [class]="
                          emp.paid
                            ? 'rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap'
                            : 'rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-1 font-body text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap'
                        "
                      >
                        {{ emp.paid ? 'Mark Pending' : 'Mark Paid' }}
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
              aria-label="Payroll entries per page"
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
  `,
})
export class AdminPayroll {
  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;
  protected readonly pageSizeOptions = USER_PAGE_SIZE_OPTIONS;
  protected readonly currentMonthLabel = 'December 2026';

  protected readonly statusFilters: readonly {
    readonly key: PayFilter;
    readonly label: string;
  }[] = [
    {key: 'all', label: 'All Staff'},
    {key: 'paid', label: 'Paid'},
    {key: 'pending', label: 'Pending'},
  ];

  protected readonly statusFilter = signal<PayFilter>('all');
  protected readonly regionFilter = signal<string>('all');
  protected readonly searchQuery = signal<string>('');
  protected readonly sortBy = signal<PaySort>('name-asc');
  protected readonly pageSize = signal<number>(10);
  protected readonly currentPage = signal<number>(1);

  protected readonly paidStaffCount = computed(
    () => this.store.payroll().filter((e) => e.paid).length,
  );

  protected readonly payoutProgressPct = computed(() => {
    const total = this.store.payroll().length;
    if (total === 0) return 0;
    return Math.round((this.paidStaffCount() / total) * 100);
  });

  protected readonly hasActiveFilters = computed(
    () =>
      this.statusFilter() !== 'all' ||
      this.regionFilter() !== 'all' ||
      this.searchQuery().trim().length > 0 ||
      this.sortBy() !== 'name-asc',
  );

  protected readonly filteredEmployees = computed(() => {
    const status = this.statusFilter();
    const reg = this.regionFilter();
    const sort = this.sortBy();
    const q = this.searchQuery().trim().toLowerCase();

    const filtered = this.store.payroll().filter((emp) => {
      const statusMatch =
        status === 'all' ||
        (status === 'paid' && emp.paid) ||
        (status === 'pending' && !emp.paid);
      const regMatch = reg === 'all' || emp.region === reg;
      const qMatch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        (emp.employeeCode ?? '').toLowerCase().includes(q) ||
        emp.region.toLowerCase().includes(q);
      return statusMatch && regMatch && qMatch;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'net-desc':
          return b.amount + b.bonus - (a.amount + a.bonus);
        case 'net-asc':
          return a.amount + a.bonus - (b.amount + b.bonus);
        case 'base-desc':
          return b.amount - a.amount;
        case 'bonus-desc':
          return b.bonus - a.bonus;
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

  protected setStatusFilter(filter: PayFilter): void {
    this.statusFilter.set(filter);
    this.currentPage.set(1);
  }

  protected onRegionChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.regionFilter.set(select.value);
    this.currentPage.set(1);
  }

  protected onSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sortBy.set(select.value as PaySort);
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
    this.statusFilter.set('all');
    this.regionFilter.set('all');
    this.searchQuery.set('');
    this.sortBy.set('name-asc');
    this.currentPage.set(1);
  }
}
