import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {AdminShell} from '../../components/admin-shell/admin-shell';
import {
  AttendanceRecord,
  REGION_OPTIONS,
  RegionKey,
  SystemUser,
  USER_PAGE_SIZE_OPTIONS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

type AttendanceFilterStatus =
  | 'all'
  | 'Present'
  | 'Half Day'
  | 'On Leave'
  | 'Unmarked';

type AttendanceSortOption =
  | 'name-asc'
  | 'name-desc'
  | 'status-asc'
  | 'attendance-desc'
  | 'attendance-asc'
  | 'city-asc';

interface StaffAttendanceRow {
  readonly user: SystemUser;
  readonly cityLabel: string;
  readonly outletName: string;
  readonly record: AttendanceRecord | null;
  readonly displayStatus: 'Present' | 'Half Day' | 'On Leave' | 'Unmarked';
  readonly attendancePct: number;
}

@Component({
  selector: 'app-admin-attendance',
  imports: [MatIconModule, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-shell
      pageTitle="Staff Attendance"
      pageSubtitle="Track daily check-ins, half days, and leave across cities and outlets · December 2026"
    >
      <div header-actions class="flex items-center gap-gutter-xs">
        @if (store.canAccessSection('attendance')) {
          <button
            type="button"
            (click)="markVisiblePresent()"
            class="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-body text-label-sm shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >done_all</mat-icon
            >
            <span class="hidden sm:inline">Mark All Present</span>
            <span class="sm:hidden">All Present</span>
          </button>
        }
      </div>

      @if (!store.canAccessSection('attendance')) {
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
            Only Admin and Outlet Manager roles can manage team attendance.
            Sales Boy staff can view and mark their own attendance from My Desk.
          </p>
        </section>
      } @else {
        @if (store.isOutletScopedManager()) {
          <div
            class="rounded-md bg-light-secondary-container/50 dark:bg-dark-secondary-container/30 border border-light-secondary/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span
              class="font-medium text-light-on-surface dark:text-dark-on-surface"
            >
              Outlet Scope:
              <strong>{{
                store.currentStaffOutlet()?.name || 'Assigned Outlet'
              }}</strong>
              ({{ store.currentStaffCityLabel() }})
            </span>
            <span
              class="text-light-secondary dark:text-dark-secondary font-semibold"
            >
              Managing attendance for {{ store.currentStaffCityLabel() }} staff
            </span>
          </div>
        }

        @if (statusBanner()) {
          <div
            role="status"
            class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm tb-animate-pop"
          >
            <span
              class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
              >{{ statusBanner() }}</span
            >
            <button
              type="button"
              (click)="statusBanner.set('')"
              aria-label="Dismiss notification"
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>
        }

        <!-- KPI Summary Strip -->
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
              >{{ summary().total }}</span
            >
            <span
              class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Avg monthly: {{ summary().avgPct }}%</span
            >
          </article>

          <article
            class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
          >
            <span
              class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Present</span
            >
            <span
              class="font-headline text-title-lg lg:text-headline-md text-light-success dark:text-dark-success tabular-nums"
              >{{ summary().present }}</span
            >
            <span
              class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >{{ selectedDate() }}</span
            >
          </article>

          <article
            class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
          >
            <span
              class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Half Day</span
            >
            <span
              class="font-headline text-title-lg lg:text-headline-md text-light-secondary dark:text-dark-secondary tabular-nums"
              >{{ summary().halfDay }}</span
            >
            <span
              class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >Partial shift logged</span
            >
          </article>

          <article
            class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
          >
            <span
              class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >On Leave / Unmarked</span
            >
            <span
              class="font-headline text-title-lg lg:text-headline-md text-light-warning dark:text-dark-warning tabular-nums"
              >{{ summary().onLeave + summary().unmarked }}</span
            >
            <span
              class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >{{ summary().onLeave }} leave · {{ summary().unmarked }}
              unmarked</span
            >
          </article>
        </section>

        <!-- Date, Filter & Sort Toolbar -->
        <section class="flex flex-col gap-gutter-sm">
          <div class="flex flex-wrap items-center gap-gutter-xs">
            @for (dateOpt of availableDates; track dateOpt) {
              <button
                type="button"
                (click)="setDate(dateOpt)"
                [class]="
                  selectedDate() === dateOpt
                    ? 'rounded-full px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-body text-label-sm whitespace-nowrap transition-colors'
                    : 'rounded-full px-gutter-md py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-sm whitespace-nowrap transition-colors'
                "
              >
                {{ dateOpt }}
              </button>
            }
          </div>

          <div
            class="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-sm"
          >
            <div class="flex flex-wrap items-center gap-gutter-sm">
              @if (!store.isOutletScopedManager()) {
                <select
                  [value]="cityFilter()"
                  (change)="onCityChange($event)"
                  aria-label="Filter attendance by city"
                  class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
                >
                  <option value="all">All Cities</option>
                  @for (region of regions; track region.key) {
                    <option [value]="region.key">
                      {{ region.shortLabel }}
                    </option>
                  }
                </select>

                <select
                  [value]="outletFilter()"
                  (change)="onOutletChange($event)"
                  aria-label="Filter attendance by outlet"
                  class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
                >
                  <option value="all">All Outlets</option>
                  @for (outlet of filteredOutlets(); track outlet.id) {
                    <option [value]="outlet.id">{{ outlet.name }}</option>
                  }
                </select>
              }

              <select
                [value]="statusFilter()"
                (change)="onStatusChange($event)"
                aria-label="Filter attendance by status"
                class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
              >
                <option value="all">All Statuses</option>
                <option value="Present">Present</option>
                <option value="Half Day">Half Day</option>
                <option value="On Leave">On Leave</option>
                <option value="Unmarked">Unmarked</option>
              </select>

              <select
                [value]="sortBy()"
                (change)="onSortChange($event)"
                aria-label="Sort attendance rows"
                class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
              >
                <option value="name-asc">Sort: Name (A–Z)</option>
                <option value="name-desc">Sort: Name (Z–A)</option>
                <option value="status-asc">Sort: Status</option>
                <option value="attendance-desc">
                  Sort: Monthly % (High–Low)
                </option>
                <option value="attendance-asc">
                  Sort: Monthly % (Low–High)
                </option>
                <option value="city-asc">Sort: City (A–Z)</option>
              </select>

              <input
                type="search"
                [value]="searchQuery()"
                (input)="onSearchInput($event)"
                placeholder="Search name, code, or role..."
                aria-label="Search attendance"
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
            </div>

            <span
              class="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
            >
              {{ filteredRows().length }} staff
            </span>
          </div>
        </section>

        <!-- Mobile Attendance Cards -->
        <section class="flex flex-col gap-gutter-sm md:hidden">
          @for (row of paginatedRows(); track row.user.id) {
            <article
              class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span
                    class="font-mono text-label-sm text-light-secondary dark:text-dark-secondary block"
                    >{{ row.user.employeeCode || 'TB-USR' }}</span
                  >
                  <h2
                    class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    {{ row.user.name }}
                  </h2>
                  <p
                    class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {{ row.user.role }} · {{ row.cityLabel }}
                  </p>
                </div>
                <span [class]="statusClass(row.displayStatus)">
                  {{ row.displayStatus }}
                </span>
              </div>

              <div
                class="flex items-center justify-between text-label-sm font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                <span
                  >In: {{ row.record?.checkIn || '—' }} · Out:
                  {{ row.record?.checkOut || '—' }}</span
                >
                <span>{{ row.attendancePct }}% / mo</span>
              </div>

              <div class="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  (click)="markStatus(row.user, 'Present')"
                  [class]="actionBtnClass(row.displayStatus === 'Present', 'present')"
                >
                  Present
                </button>
                <button
                  type="button"
                  (click)="markStatus(row.user, 'Half Day')"
                  [class]="actionBtnClass(row.displayStatus === 'Half Day', 'half')"
                >
                  Half Day
                </button>
                <button
                  type="button"
                  (click)="markStatus(row.user, 'On Leave')"
                  [class]="actionBtnClass(row.displayStatus === 'On Leave', 'leave')"
                >
                  On Leave
                </button>
              </div>
            </article>
          }
        </section>

        <!-- Desktop Attendance Table -->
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
                    Staff Member
                  </th>
                  <th
                    scope="col"
                    class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    City &amp; Outlet
                  </th>
                  <th
                    scope="col"
                    class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    Check In / Out
                  </th>
                  <th
                    scope="col"
                    class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                  >
                    Monthly %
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
                    Quick Mark
                  </th>
                </tr>
              </thead>
              <tbody
                class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
              >
                @if (filteredRows().length === 0) {
                  <tr>
                    <td
                      colspan="6"
                      class="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      No staff records matched the current filters.
                    </td>
                  </tr>
                } @else {
                  @for (row of paginatedRows(); track row.user.id) {
                    <tr
                      class="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
                    >
                      <td class="px-gutter-md py-gutter-md">
                        <span
                          class="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface block"
                          >{{ row.user.name }}</span
                        >
                        <span
                          class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                          >{{ row.user.employeeCode || 'TB-USR' }} ·
                          {{ row.user.role }}</span
                        >
                      </td>
                      <td class="px-gutter-md py-gutter-md">
                        <span
                          class="font-body text-label-sm text-light-secondary dark:text-dark-secondary block"
                          >{{ row.cityLabel }}</span
                        >
                        <span
                          class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                          >{{ row.outletName }}</span
                        >
                      </td>
                      <td
                        class="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap tabular-nums"
                      >
                        {{ row.record?.checkIn || '—' }}
                        <span
                          class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          / {{ row.record?.checkOut || '—' }}
                        </span>
                      </td>
                      <td
                        class="px-gutter-md py-gutter-md font-mono text-mono-md text-right tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                      >
                        {{ row.attendancePct }}%
                      </td>
                      <td
                        class="px-gutter-md py-gutter-md whitespace-nowrap text-label-sm font-medium"
                      >
                        <span [class]="statusClass(row.displayStatus)">
                          {{ row.displayStatus }}
                        </span>
                      </td>
                      <td
                        class="px-gutter-md py-gutter-md text-right whitespace-nowrap"
                      >
                        <div class="inline-flex items-center gap-1">
                          <button
                            type="button"
                            (click)="markStatus(row.user, 'Present')"
                            [class]="actionBtnClass(row.displayStatus === 'Present', 'present')"
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            (click)="markStatus(row.user, 'Half Day')"
                            [class]="actionBtnClass(row.displayStatus === 'Half Day', 'half')"
                          >
                            Half
                          </button>
                          <button
                            type="button"
                            (click)="markStatus(row.user, 'On Leave')"
                            [class]="actionBtnClass(row.displayStatus === 'On Leave', 'leave')"
                          >
                            Leave
                          </button>
                        </div>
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
              {{ filteredRows().length }}
            </span>
            <label
              class="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <span>Rows</span>
              <select
                [value]="pageSize()"
                (change)="onPageSizeChange($event)"
                aria-label="Attendance records per page"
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
export class AdminAttendance {
  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;
  protected readonly pageSizeOptions = USER_PAGE_SIZE_OPTIONS;
  protected readonly availableDates: readonly string[] = [
    'Today (21 Dec 2026)',
    '20 Dec 2026',
    '19 Dec 2026',
    '18 Dec 2026',
    '17 Dec 2026',
  ];

  protected readonly selectedDate = signal<string>('Today (21 Dec 2026)');
  protected readonly cityFilter = signal<'all' | RegionKey>('all');
  protected readonly outletFilter = signal<string>('all');
  protected readonly statusFilter = signal<AttendanceFilterStatus>('all');
  protected readonly sortBy = signal<AttendanceSortOption>('name-asc');
  protected readonly searchQuery = signal<string>('');
  protected readonly pageSize = signal<number>(10);
  protected readonly currentPage = signal<number>(1);
  protected readonly statusBanner = signal<string>('');

  protected readonly filteredOutlets = computed(() => {
    const city = this.cityFilter();
    const list = this.store.outlets();
    return city === 'all' ? list : list.filter((o) => o.cityKey === city);
  });

  private readonly allRows = computed<readonly StaffAttendanceRow[]>(() => {
    const date = this.selectedDate();
    const scoped = this.store.isOutletScopedManager();
    const scopedCityKey = this.store.currentStaffUser()?.cityKey;
    const outletsById = new Map(this.store.outlets().map((o) => [o.id, o]));
    const regionLabel = new Map(
      REGION_OPTIONS.map((r) => [r.key, r.shortLabel]),
    );
    const recordsForDate = new Map(
      this.store
        .attendanceRecords()
        .filter((r) => r.dateLabel === date)
        .map((r) => [r.userId, r]),
    );

    return this.store
      .systemUsers()
      .filter((u) => !scoped || u.cityKey === scopedCityKey)
      .map((user) => {
        const record = recordsForDate.get(user.id) ?? null;
        return {
          user,
          cityLabel: regionLabel.get(user.cityKey) ?? user.cityKey,
          outletName: user.outletId
            ? (outletsById.get(user.outletId)?.name ?? 'Central Hub')
            : 'All Hubs',
          record,
          displayStatus: record?.status ?? 'Unmarked',
          attendancePct: user.attendancePct ?? 95,
        };
      });
  });

  protected readonly summary = computed(() => {
    const rows = this.allRows();
    const total = rows.length;
    const present = rows.filter((r) => r.displayStatus === 'Present').length;
    const halfDay = rows.filter((r) => r.displayStatus === 'Half Day').length;
    const onLeave = rows.filter((r) => r.displayStatus === 'On Leave').length;
    const unmarked = rows.filter((r) => r.displayStatus === 'Unmarked').length;
    const avgPct =
      total === 0
        ? 0
        : Math.round(rows.reduce((sum, r) => sum + r.attendancePct, 0) / total);
    return {total, present, halfDay, onLeave, unmarked, avgPct};
  });

  protected readonly hasActiveFilters = computed(
    () =>
      (!this.store.isOutletScopedManager() &&
        (this.cityFilter() !== 'all' || this.outletFilter() !== 'all')) ||
      this.statusFilter() !== 'all' ||
      this.sortBy() !== 'name-asc' ||
      this.searchQuery().trim().length > 0,
  );

  protected readonly filteredRows = computed(() => {
    const city = this.cityFilter();
    const outlet = this.outletFilter();
    const status = this.statusFilter();
    const sort = this.sortBy();
    const q = this.searchQuery().trim().toLowerCase();

    const filtered = this.allRows().filter((row) => {
      const cityMatch =
        this.store.isOutletScopedManager() ||
        city === 'all' ||
        row.user.cityKey === city;
      const outletMatch =
        this.store.isOutletScopedManager() ||
        outlet === 'all' ||
        row.user.outletId === outlet;
      const statusMatch = status === 'all' || row.displayStatus === status;
      const qMatch =
        !q ||
        row.user.name.toLowerCase().includes(q) ||
        row.user.role.toLowerCase().includes(q) ||
        (row.user.employeeCode ?? '').toLowerCase().includes(q) ||
        row.outletName.toLowerCase().includes(q);
      return cityMatch && outletMatch && statusMatch && qMatch;
    });

    const statusOrder: Record<StaffAttendanceRow['displayStatus'], number> = {
      Present: 1,
      'Half Day': 2,
      'On Leave': 3,
      Unmarked: 4,
    };

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name-desc':
          return b.user.name.localeCompare(a.user.name);
        case 'status-asc':
          return (
            statusOrder[a.displayStatus] - statusOrder[b.displayStatus] ||
            a.user.name.localeCompare(b.user.name)
          );
        case 'attendance-desc':
          return b.attendancePct - a.attendancePct;
        case 'attendance-asc':
          return a.attendancePct - b.attendancePct;
        case 'city-asc':
          return (
            a.cityLabel.localeCompare(b.cityLabel) ||
            a.user.name.localeCompare(b.user.name)
          );
        default:
          return a.user.name.localeCompare(b.user.name);
      }
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredRows().length / this.pageSize())),
  );

  protected readonly paginatedRows = computed(() => {
    const safePage = Math.min(this.currentPage(), this.totalPages());
    const start = (safePage - 1) * this.pageSize();
    return this.filteredRows().slice(start, start + this.pageSize());
  });

  protected readonly pageRangeStart = computed(() => {
    if (this.filteredRows().length === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return (safePage - 1) * this.pageSize() + 1;
  });

  protected readonly pageRangeEnd = computed(() => {
    const total = this.filteredRows().length;
    if (total === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return Math.min(safePage * this.pageSize(), total);
  });

  protected setDate(date: string): void {
    this.selectedDate.set(date);
    this.currentPage.set(1);
  }

  protected onCityChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.cityFilter.set(select.value as 'all' | RegionKey);
    this.outletFilter.set('all');
    this.currentPage.set(1);
  }

  protected onOutletChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.outletFilter.set(select.value);
    this.currentPage.set(1);
  }

  protected onStatusChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.statusFilter.set(select.value as AttendanceFilterStatus);
    this.currentPage.set(1);
  }

  protected onSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sortBy.set(select.value as AttendanceSortOption);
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
      this.cityFilter.set('all');
      this.outletFilter.set('all');
    }
    this.statusFilter.set('all');
    this.sortBy.set('name-asc');
    this.searchQuery.set('');
    this.currentPage.set(1);
  }

  protected markStatus(
    user: SystemUser,
    status: AttendanceRecord['status'],
  ): void {
    const date = this.selectedDate();
    const checkIn = status === 'On Leave' ? '—' : '09:00 AM';
    const checkOut =
      status === 'Half Day'
        ? '01:30 PM'
        : status === 'Present' && date !== 'Today (21 Dec 2026)'
          ? '06:00 PM'
          : undefined;
    this.store.setStaffAttendance(user.id, date, status, checkIn, checkOut);
    this.statusBanner.set(`Marked ${user.name} as ${status} for ${date}.`);
  }

  protected markVisiblePresent(): void {
    const date = this.selectedDate();
    const rows = this.filteredRows();
    for (const row of rows) {
      this.store.setStaffAttendance(
        row.user.id,
        date,
        'Present',
        '09:00 AM',
        date !== 'Today (21 Dec 2026)' ? '06:00 PM' : undefined,
      );
    }
    this.statusBanner.set(
      `Marked ${rows.length} staff members as Present for ${date}.`,
    );
  }

  protected statusClass(status: StaffAttendanceRow['displayStatus']): string {
    switch (status) {
      case 'Present':
        return 'text-label-sm font-semibold text-light-success dark:text-dark-success';
      case 'Half Day':
        return 'text-label-sm font-semibold text-light-secondary dark:text-dark-secondary';
      case 'On Leave':
        return 'text-label-sm font-semibold text-light-warning dark:text-dark-warning';
      default:
        return 'text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant';
    }
  }

  protected actionBtnClass(
    active: boolean,
    kind: 'present' | 'half' | 'leave',
  ): string {
    if (!active) {
      return 'rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors';
    }
    if (kind === 'present') {
      return 'rounded-full bg-light-success text-white px-2.5 py-1 text-label-sm font-semibold';
    }
    if (kind === 'half') {
      return 'rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary px-2.5 py-1 text-label-sm font-semibold';
    }
    return 'rounded-full bg-light-warning text-white px-2.5 py-1 text-label-sm font-semibold';
  }
}
