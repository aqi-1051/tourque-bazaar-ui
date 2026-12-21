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
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-sales-boy-desk',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sales-boy-desk.html',
})
export class SalesBoyDesk {
  protected readonly store = inject(TorqueStore);
  protected readonly saleError = signal(false);
  protected readonly saleBanner = signal<string | null>(null);

  protected readonly saleForm = new FormGroup({
    car: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    service: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    amount: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
    ]),
  });

  protected readonly myAttendance = computed(() => {
    const userId = this.store.currentStaffUser()?.id;
    if (!userId) return [];
    return this.store.attendanceRecords().filter((a) => a.userId === userId);
  });

  protected readonly todayAttendance = computed(() =>
    this.myAttendance().find((a) => a.dateLabel === 'Today (21 Dec 2026)'),
  );

  protected readonly outletSales = computed(() => {
    const user = this.store.currentStaffUser();
    if (!user) return [];
    const cityLabel = this.store.currentStaffCityLabel().toLowerCase();
    return this.store
      .salesRecords()
      .filter(
        (r) =>
          r.outletId === user.outletId ||
          r.soldByUserId === user.id ||
          (!r.outletId && r.region.toLowerCase() === cityLabel),
      );
  });

  protected initials(name: string): string {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return 'SB';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  protected checkIn(): void {
    const user = this.store.currentStaffUser();
    if (!user) return;
    this.store.markAttendanceCheckIn(user.id);
  }

  protected checkOut(): void {
    const user = this.store.currentStaffUser();
    if (!user) return;
    this.store.markAttendanceCheckOut(user.id);
  }

  protected recordOutletSale(): void {
    if (this.saleForm.invalid) {
      this.saleError.set(true);
      return;
    }
    const user = this.store.currentStaffUser();
    if (!user) return;
    this.saleError.set(false);
    const {car, service, amount} = this.saleForm.getRawValue();
    this.store.addSalesRecord({
      car: car.trim(),
      service: `${service.trim()} (${this.store.currentStaffOutlet()?.area ?? 'Counter'})`,
      region: this.store.currentStaffCityLabel(),
      outletId: user.outletId,
      soldByUserId: user.id,
      amount: Number(amount) || 0,
    });
    this.saleForm.reset({car: '', service: '', amount: null});
    this.saleBanner.set('Sale recorded for your outlet!');
    setTimeout(() => this.saleBanner.set(null), 2600);
  }
}
