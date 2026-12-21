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
  templateUrl: './admin-employees.html',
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
