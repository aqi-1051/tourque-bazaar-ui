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
  template: `
    @if (store.currentStaffUser(); as user) {
      <div class="flex flex-col gap-6">
        <!-- Role Scope Banner -->
        <section
          class="rounded-xl bg-light-secondary-container/55 dark:bg-dark-secondary-container/30 border border-light-secondary/25 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div class="flex items-center gap-3.5 min-w-0">
            <span
              class="w-12 h-12 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary flex items-center justify-center font-bold text-base shrink-0"
            >
              {{ initials(user.name) }}
            </span>
            <div class="min-w-0">
              <p
                class="text-xs font-semibold text-light-secondary dark:text-dark-secondary"
              >
                Sales Boy Workspace · {{ user.employeeCode || 'TB-STAFF' }}
              </p>
              <h2
                class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface truncate"
              >
                Welcome, {{ user.name }}
              </h2>
              <p
                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
              >
                Outlet:
                <strong
                  class="text-light-on-surface dark:text-dark-on-surface"
                  >{{ store.currentStaffOutlet()?.name || 'Assigned Outlet' }}</strong
                >
                ({{ store.currentStaffCityLabel() }}) · Shift
                {{ user.shiftTiming || '09:00 AM – 06:00 PM' }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            @if (!todayAttendance()) {
              <button
                type="button"
                (click)="checkIn()"
                class="inline-flex items-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 py-2 text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                <mat-icon
                  class="text-[16px] w-[16px] h-[16px]"
                  aria-hidden="true"
                  >login</mat-icon
                >
                <span>Check In Today</span>
              </button>
            } @else if (!todayAttendance()?.checkOut) {
              <button
                type="button"
                (click)="checkOut()"
                class="inline-flex items-center gap-1.5 rounded-md bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary px-4 py-2 text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                <mat-icon
                  class="text-[16px] w-[16px] h-[16px]"
                  aria-hidden="true"
                  >logout</mat-icon
                >
                <span>Check Out</span>
              </button>
            } @else {
              <span
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-light-success-container/60 text-light-success dark:text-dark-success text-xs font-semibold"
              >
                <mat-icon
                  class="text-[15px] w-[15px] h-[15px]"
                  aria-hidden="true"
                  >check_circle</mat-icon
                >
                <span>Shift Completed</span>
              </span>
            }
          </div>
        </section>

        <!-- Own Payroll (Read-Only) & Attendance Summary -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <!-- Own Payroll -->
          <article
            class="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4"
          >
            <div class="flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2">
                <h3
                  class="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface"
                >
                  My Payroll
                </h3>
                <span
                  class="px-2 py-0.5 rounded text-[11px] font-semibold bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Read-Only
                </span>
              </div>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div
                  class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high/60 p-3"
                >
                  <span
                    class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                    >Monthly Base Pay</span
                  >
                  <span
                    class="font-mono text-base font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
                  >
                    ₹{{ store.formatInr(user.baseSalary ?? 22000) }}
                  </span>
                </div>
                <div
                  class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high/60 p-3"
                >
                  <span
                    class="text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                    >Sales Bonus</span
                  >
                  <span
                    class="font-mono text-base font-bold text-light-secondary dark:text-dark-secondary tabular-nums"
                  >
                    ₹{{ store.formatInr(user.bonus ?? 1500) }}
                  </span>
                </div>
              </div>

              <div
                class="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex items-center justify-between"
              >
                <div>
                  <span
                    class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                    >Net Take-Home (Dec 2026)</span
                  >
                  <span
                    class="font-mono text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
                  >
                    ₹{{
                      store.formatInr(
                        (user.baseSalary ?? 22000) + (user.bonus ?? 1500)
                      )
                    }}
                  </span>
                </div>
                <span
                  class="px-2.5 py-1 rounded text-xs font-semibold bg-light-success-container/60 text-light-success dark:text-dark-success"
                >
                  Active Cycle
                </span>
              </div>
            </div>

            <p
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
            >
              Reporting Manager:
              <strong
                class="text-light-on-surface dark:text-dark-on-surface"
                >{{ user.reportingManager || 'Outlet Manager' }}</strong
              >
              · Joined {{ user.joiningDate || '2024-01-12' }}
            </p>
          </article>

          <!-- My Attendance -->
          <article
            class="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3
                  class="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface"
                >
                  My Attendance
                </h3>
                <p
                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Daily check-in log and monthly attendance percentage
                </p>
              </div>
              <span
                class="px-2.5 py-1 rounded-full bg-light-secondary-container/60 dark:bg-dark-secondary-container/40 text-xs font-bold font-mono text-light-secondary dark:text-dark-secondary tabular-nums"
              >
                {{ user.attendancePct ?? 95 }}% Monthly
              </span>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    class="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    <th class="py-2 pr-3 font-semibold">Date</th>
                    <th class="py-2 px-3 font-semibold">Check-In</th>
                    <th class="py-2 px-3 font-semibold">Check-Out</th>
                    <th class="py-2 pl-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody
                  class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
                >
                  @for (att of myAttendance(); track att.id) {
                    <tr>
                      <td
                        class="py-2.5 pr-3 font-medium text-light-on-surface dark:text-dark-on-surface"
                      >
                        {{ att.dateLabel }}
                      </td>
                      <td
                        class="py-2.5 px-3 font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {{ att.checkIn }}
                      </td>
                      <td
                        class="py-2.5 px-3 font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {{ att.checkOut || '—' }}
                      </td>
                      <td class="py-2.5 pl-3 text-right">
                        <span
                          [class]="
                            att.status === 'Present'
                              ? 'font-semibold text-light-success dark:text-dark-success'
                              : att.status === 'Half Day'
                                ? 'font-semibold text-amber-600 dark:text-amber-400'
                                : 'font-semibold text-light-warning dark:text-dark-warning'
                          "
                        >
                          {{ att.status }}
                        </span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </article>
        </section>

        <!-- Perform Counter Sale for Assigned Outlet -->
        <section
          class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-5"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3
                class="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                Perform Counter Sale
              </h3>
              <p
                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Locked to your assigned outlet:
                <strong>{{ store.currentStaffOutlet()?.name }}</strong> ({{
                  store.currentStaffCityLabel()
                }})
              </p>
            </div>
            @if (saleBanner()) {
              <span
                class="text-xs font-semibold text-light-success dark:text-dark-success"
              >
                {{ saleBanner() }}
              </span>
            }
          </div>

          <form
            [formGroup]="saleForm"
            (ngSubmit)="recordOutletSale()"
            class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <label class="md:col-span-3 flex flex-col gap-1">
              <span
                class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >Vehicle / Model</span
              >
              <input
                type="text"
                formControlName="car"
                placeholder="e.g. Hyundai Creta SX"
                class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 text-xs text-light-on-surface dark:text-dark-on-surface"
              />
            </label>

            <label class="md:col-span-5 flex flex-col gap-1">
              <span
                class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >Part Sold / Counter Service</span
              >
              <input
                type="text"
                formControlName="service"
                placeholder="e.g. Bosch Ceramic Brake Pads + Oil Filter"
                class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 text-xs text-light-on-surface dark:text-dark-on-surface"
              />
            </label>

            <label class="md:col-span-2 flex flex-col gap-1">
              <span
                class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >Amount (₹)</span
              >
              <input
                type="number"
                min="1"
                formControlName="amount"
                placeholder="2450"
                class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
              />
            </label>

            <button
              type="submit"
              class="md:col-span-2 h-10 inline-flex items-center justify-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
                >point_of_sale</mat-icon
              >
              <span>Record Sale</span>
            </button>
          </form>

          @if (saleError()) {
            <p class="text-xs text-light-error dark:text-dark-error">
              Please enter vehicle, part/service description, and a valid INR
              amount.
            </p>
          }

          <div
            class="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto"
          >
            <h4
              class="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface mb-2"
            >
              Recent Sales for {{ store.currentStaffCityLabel() }} /
              {{ store.currentStaffOutlet()?.area || 'Your Outlet' }}
            </h4>
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr
                  class="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  <th class="py-2 pr-3 font-semibold">Order ID</th>
                  <th class="py-2 px-3 font-semibold">Vehicle</th>
                  <th class="py-2 px-3 font-semibold">Part / Service</th>
                  <th class="py-2 px-3 font-semibold">Time</th>
                  <th class="py-2 pl-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody
                class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
              >
                @for (rec of outletSales(); track rec.id) {
                  <tr>
                    <td
                      class="py-2.5 pr-3 font-mono font-semibold text-light-secondary dark:text-dark-secondary"
                    >
                      {{ rec.id }}
                    </td>
                    <td
                      class="py-2.5 px-3 font-medium text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ rec.car }}
                    </td>
                    <td
                      class="py-2.5 px-3 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ rec.service }}
                    </td>
                    <td
                      class="py-2.5 px-3 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ rec.dateLabel }}
                    </td>
                    <td
                      class="py-2.5 pl-3 text-right font-mono font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    >
                      ₹{{ store.formatInr(rec.amount) }}
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td
                      colspan="5"
                      class="py-4 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      No counter sales recorded yet for this outlet.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      </div>
    }
  `,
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
