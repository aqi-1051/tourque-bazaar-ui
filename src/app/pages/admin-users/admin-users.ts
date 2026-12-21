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
  templateUrl: './admin-users.html',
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
