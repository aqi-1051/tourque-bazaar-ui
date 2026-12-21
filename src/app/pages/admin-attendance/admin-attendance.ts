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
  templateUrl: './admin-attendance.html',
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
