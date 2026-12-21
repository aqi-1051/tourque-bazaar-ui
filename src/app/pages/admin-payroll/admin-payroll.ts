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
  templateUrl: './admin-payroll.html',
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
