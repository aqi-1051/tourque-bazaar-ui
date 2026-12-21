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
import {RouterLink} from '@angular/router';
import {AdminShell} from '../../components/admin-shell/admin-shell';
import {SalesBoyDesk} from '../../components/sales-boy-desk/sales-boy-desk';
import {
  AdminTab,
  REGION_OPTIONS,
  SalesPeriod,
  SalesRecord,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-admin',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    RouterLink,
    AdminShell,
    SalesBoyDesk,
  ],
  templateUrl: './admin.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class Admin {
  protected readonly store = inject(TorqueStore);

  protected readonly regions = REGION_OPTIONS;

  protected readonly periods: readonly {
    readonly key: SalesPeriod;
    readonly label: string;
  }[] = [
    {key: 'daily', label: 'Daily'},
    {key: 'weekly', label: 'Weekly'},
    {key: 'monthly', label: 'Monthly'},
  ];

  protected readonly mobileTabs: readonly {
    readonly key: AdminTab;
    readonly label: string;
  }[] = [
    {key: 'sales', label: 'Sales'},
    {key: 'offers', label: 'Offers'},
    {key: 'social', label: 'Social'},
    {key: 'payroll', label: 'Payroll'},
  ];

  protected readonly activeMobileTab = signal<AdminTab>('sales');
  protected readonly searchQuery = signal('');

  // CRUD modal state
  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly formError = signal(false);
  protected readonly offerPublishedNotice = signal(false);

  protected readonly pageTitle = computed(() =>
    this.store.currentStaffRole() === 'Sales Boy'
      ? 'My Desk, Attendance & Counter Sales'
      : 'Dealer Operations & Sales Command',
  );

  protected readonly pageSubtitle = computed(() =>
    this.store.currentStaffRole() === 'Sales Boy'
      ? 'View your own payroll, check in/out attendance, and record counter sales for your assigned outlet'
      : 'Manage spare-parts sales, car servicing, regional offers, social sentiment & staff paychecks',
  );

  protected readonly filteredRecords = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const scoped = this.store.isOutletScopedManager();
    const city = this.store.currentStaffCityLabel();
    const list = this.store
      .salesRecords()
      .filter((r) => !scoped || r.region === city);
    if (!q) return list;
    return list.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.car.toLowerCase().includes(q) ||
        r.service.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q),
    );
  });

  protected readonly previewPayroll = computed(() =>
    this.store.payroll().slice(0, 3),
  );

  protected readonly crudForm = new FormGroup({
    car: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    service: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    region: new FormControl('Bengaluru', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    amount: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
    ]),
  });

  protected readonly offerForm = new FormGroup({
    region: new FormControl('Bengaluru — Koramangala', {nonNullable: true}),
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
  });

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  protected onPeriodSelect(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setPeriod(select.value as SalesPeriod);
  }

  protected setMobileTab(tab: AdminTab): void {
    this.activeMobileTab.set(tab);
  }

  protected openAddModal(): void {
    this.editingId.set(null);
    this.formError.set(false);
    this.crudForm.reset({
      car: '',
      service: '',
      region: 'Bengaluru',
      amount: null,
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(record: SalesRecord): void {
    this.editingId.set(record.id);
    this.formError.set(false);
    this.crudForm.reset({
      car: record.car,
      service: record.service,
      region: record.region,
      amount: record.amount,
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

  protected saveRecord(): void {
    if (this.crudForm.invalid) {
      this.formError.set(true);
      return;
    }
    this.formError.set(false);
    const {car, service, region, amount} = this.crudForm.getRawValue();
    const payload = {
      car: car.trim(),
      service: service.trim(),
      region: region.trim(),
      amount: Number(amount) || 0,
    };

    const currentId = this.editingId();
    if (currentId) {
      this.store.updateSalesRecord(currentId, payload);
    } else {
      this.store.addSalesRecord(payload);
    }
    this.modalOpen.set(false);
  }

  protected deleteRecord(id: string): void {
    this.store.deleteSalesRecord(id);
  }

  protected submitOffer(): void {
    if (this.offerForm.invalid) return;
    const {region, title} = this.offerForm.getRawValue();
    this.store.publishRegionalOffer(region, title);
    this.offerForm.controls.title.setValue('');
    this.offerPublishedNotice.set(true);
    setTimeout(() => {
      this.offerPublishedNotice.set(false);
    }, 2500);
  }

  protected markPaid(empId: string): void {
    this.store.markEmployeePaid(empId);
  }

  protected onSignedOut(): void {
    this.modalOpen.set(false);
  }
}
