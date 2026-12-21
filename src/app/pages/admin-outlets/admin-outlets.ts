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
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-admin-outlets',
  imports: [ReactiveFormsModule, MatIconModule, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-shell
      pageTitle="City Outlets"
      pageSubtitle="Add and manage multiple neighborhood outlets inside each city with PIN codes and dealer social handles"
    >
      <div header-actions>
        @if (store.canAccessSection('outlets')) {
          <button
            type="button"
            (click)="openAddModal()"
            class="inline-flex items-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-3.5 py-2 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <mat-icon class="text-[17px] w-[17px] h-[17px]" aria-hidden="true"
              >add_business</mat-icon
            >
            <span>Add Outlet</span>
          </button>
        }
      </div>

      @if (!store.canAccessSection('outlets')) {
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
            Only Admin accounts can create or modify city outlets.
          </p>
        </section>
      } @else {

      @if (bannerMessage(); as msg) {
        <div
          class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/45 border border-light-secondary/30 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm"
        >
          <span
            class="text-sm font-medium text-light-on-surface dark:text-dark-on-surface"
            >{{ msg }}</span
          >
          <button
            type="button"
            (click)="bannerMessage.set(null)"
            aria-label="Dismiss notification"
            class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <mat-icon class="text-[18px] w-[18px] h-[18px]" aria-hidden="true"
              >close</mat-icon
            >
          </button>
        </div>
      }

      <!-- City Filter Tabs -->
      <section class="flex flex-wrap items-center justify-between gap-4">
        <div
          class="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container overflow-x-auto max-w-full"
        >
          <button
            type="button"
            (click)="cityFilter.set('all')"
            [class]="
              cityFilter() === 'all'
                ? 'px-3 py-1.5 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap'
                : 'px-3 py-1.5 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap'
            "
          >
            All Cities ({{ store.outlets().length }})
          </button>
          @for (region of regions; track region.key) {
            <button
              type="button"
              (click)="cityFilter.set(region.key)"
              [class]="
                cityFilter() === region.key
                  ? 'px-3 py-1.5 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap'
                  : 'px-3 py-1.5 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap'
              "
            >
              {{ region.shortLabel }} ({{
                store.outletCountForCity(region.key)
              }})
            </button>
          }
        </div>
      </section>

      <!-- Outlet Cards Grid -->
      <section class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        @for (outlet of filteredOutlets(); track outlet.id) {
          <article
            class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4"
          >
            <div class="flex flex-col gap-2">
              <div
                class="flex items-center justify-between gap-2 text-xs text-light-secondary dark:text-dark-secondary font-medium"
              >
                <span
                  >{{ cityLabel(outlet.cityKey) }} · {{ outlet.area }}</span
                >
                <span class="font-mono tabular-nums"
                  >PIN {{ outlet.pinCode }}</span
                >
              </div>
              <h2
                class="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                {{ outlet.name }}
              </h2>
              <p
                class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {{ outlet.address }}
              </p>
              <p
                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {{ outlet.services }} · {{ outlet.hours }}
              </p>
              <p
                class="text-xs font-mono text-light-on-surface dark:text-dark-on-surface pt-1"
              >
                {{ outlet.instagramHandle }} · {{ outlet.xHandle }}
              </p>
            </div>

            <div
              class="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant"
            >
              <button
                type="button"
                (click)="openEditModal(outlet)"
                class="inline-flex items-center gap-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 text-xs font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
              >
                <mat-icon
                  class="text-[15px] w-[15px] h-[15px]"
                  aria-hidden="true"
                  >edit</mat-icon
                >
                <span>Edit</span>
              </button>
              <button
                type="button"
                (click)="removeOutlet(outlet)"
                class="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
              >
                <mat-icon
                  class="text-[15px] w-[15px] h-[15px]"
                  aria-hidden="true"
                  >delete</mat-icon
                >
                <span>Remove</span>
              </button>
            </div>
          </article>
        }
      </section>

      <!-- Add / Edit Outlet Modal -->
      @if (modalOpen()) {
        <div
          class="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-label="Outlet details form"
        >
          <div
            class="fixed inset-0 bg-black/50 dark:bg-black/75 tb-animate-fade"
            (click)="closeModal()"
            aria-hidden="true"
          ></div>
          <div
            class="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-6 flex flex-col gap-4 tb-animate-pop"
          >
            <div class="flex items-center justify-between gap-4">
              <h2
                class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {{ editingId() ? 'Edit City Outlet' : 'Add New City Outlet' }}
              </h2>
              <button
                type="button"
                (click)="closeModal()"
                aria-label="Close modal"
                class="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                <mat-icon
                  class="text-[20px] w-[20px] h-[20px]"
                  aria-hidden="true"
                  >close</mat-icon
                >
              </button>
            </div>

            <form
              [formGroup]="outletForm"
              (ngSubmit)="saveOutlet()"
              class="flex flex-col gap-3"
            >
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >City</span
                  >
                  <select
                    formControlName="cityKey"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-2.5 text-light-on-surface dark:text-dark-on-surface"
                  >
                    @for (region of regions; track region.key) {
                      <option [value]="region.key">
                        {{ region.shortLabel }}
                      </option>
                    }
                  </select>
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >6-Digit PIN Code</span
                  >
                  <input
                    type="text"
                    maxlength="6"
                    formControlName="pinCode"
                    placeholder="e.g. 560066"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-mono px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Outlet Name</span
                  >
                  <input
                    type="text"
                    formControlName="name"
                    placeholder="e.g. Whitefield Main Hub"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Neighborhood / Area</span
                  >
                  <input
                    type="text"
                    formControlName="area"
                    placeholder="e.g. Whitefield"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>
              </div>

              <label class="flex flex-col gap-1">
                <span
                  class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Street Address</span
                >
                <input
                  type="text"
                  formControlName="address"
                  placeholder="ITPL Main Road, Brookefield"
                  class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                />
              </label>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Opening Hours</span
                  >
                  <input
                    type="text"
                    formControlName="hours"
                    placeholder="Mon–Sun · 9:00 AM – 8:30 PM"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Contact Phone</span
                  >
                  <input
                    type="tel"
                    formControlName="phone"
                    placeholder="+91 80 4512 9200"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Instagram Handle</span
                  >
                  <input
                    type="text"
                    formControlName="instagramHandle"
                    placeholder="@torquebazaar.whitefield"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-mono px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >X (Twitter) Handle</span
                  >
                  <input
                    type="text"
                    formControlName="xHandle"
                    placeholder="@TB_Whitefield"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-mono px-3 text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>
              </div>

              <label class="flex flex-col gap-1">
                <span
                  class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >Services Offered</span
                >
                <input
                  type="text"
                  formControlName="services"
                  placeholder="OEM Counter · Same-Hour Pickup"
                  class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3 text-light-on-surface dark:text-dark-on-surface"
                />
              </label>

              @if (formError()) {
                <p class="text-xs text-light-error dark:text-dark-error">
                  {{ formError() }}
                </p>
              }

              <div class="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-4 text-sm font-medium text-light-on-surface dark:text-dark-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="h-10 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-5 text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  {{ editingId() ? 'Save Changes' : 'Create Outlet' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
      }
    </app-admin-shell>
  `,
})
export class AdminOutlets {
  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;

  protected readonly cityFilter = signal<'all' | RegionKey>('all');
  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly bannerMessage = signal<string | null>(null);

  protected readonly filteredOutlets = computed(() => {
    const filter = this.cityFilter();
    return filter === 'all'
      ? this.store.outlets()
      : this.store.outlets().filter((o) => o.cityKey === filter);
  });

  protected readonly outletForm = new FormGroup({
    cityKey: new FormControl<RegionKey>('bengaluru', {nonNullable: true}),
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    area: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    address: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    pinCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    hours: new FormControl('Mon–Sun · 9:00 AM – 8:30 PM', {nonNullable: true}),
    phone: new FormControl('', {nonNullable: true}),
    services: new FormControl('OEM Counter · Express Pickup', {
      nonNullable: true,
    }),
    instagramHandle: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    xHandle: new FormControl('', {nonNullable: true}),
  });

  protected cityLabel(key: RegionKey): string {
    return this.regions.find((r) => r.key === key)?.shortLabel ?? key;
  }

  protected openAddModal(): void {
    this.editingId.set(null);
    this.formError.set(null);
    const activeFilter = this.cityFilter();
    this.outletForm.reset({
      cityKey: activeFilter === 'all' ? 'bengaluru' : activeFilter,
      name: '',
      area: '',
      address: '',
      pinCode: '',
      hours: 'Mon–Sun · 9:00 AM – 8:30 PM',
      phone: '',
      services: 'OEM Counter · Express Pickup',
      instagramHandle: '',
      xHandle: '',
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(outlet: CityOutlet): void {
    this.editingId.set(outlet.id);
    this.formError.set(null);
    this.outletForm.reset({
      cityKey: outlet.cityKey,
      name: outlet.name,
      area: outlet.area,
      address: outlet.address,
      pinCode: outlet.pinCode,
      hours: outlet.hours,
      phone: outlet.phone,
      services: outlet.services,
      instagramHandle: outlet.instagramHandle,
      xHandle: outlet.xHandle,
    });
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
    this.formError.set(null);
  }

  protected saveOutlet(): void {
    if (this.outletForm.invalid) {
      this.formError.set(
        'Please complete city, outlet name, area, address, 6-digit PIN, and Instagram handle.',
      );
      return;
    }
    const v = this.outletForm.getRawValue();
    const region = this.regions.find((r) => r.key === v.cityKey);
    const payload: Omit<CityOutlet, 'id'> = {
      cityKey: v.cityKey,
      name: v.name.trim(),
      area: v.area.trim(),
      address: v.address.trim(),
      pinCode: v.pinCode.trim(),
      pinPrefix: v.pinCode.trim().slice(0, 3),
      hours: v.hours.trim() || 'Mon–Sun · 9:00 AM – 8:30 PM',
      phone: v.phone.trim() || region?.social.localPhone || '+91 80 4512 9100',
      services: v.services.trim() || 'OEM Counter · Express Pickup',
      instagramHandle: v.instagramHandle.trim(),
      xHandle: v.xHandle.trim() || region?.social.xHandle || '@TorqueBazaar',
      whatsappGroup: `${v.area.trim()} Parts Desk`,
      youtubeChannel:
        region?.social.youtubeChannel ?? 'TorqueBazaar Official',
    };

    const id = this.editingId();
    if (id) {
      this.store.updateOutlet(id, payload);
      this.bannerMessage.set(`Updated outlet "${payload.name}".`);
    } else {
      this.store.addOutlet(payload);
      this.bannerMessage.set(
        `Added new outlet "${payload.name}" in ${this.cityLabel(payload.cityKey)}.`,
      );
    }
    this.closeModal();
  }

  protected removeOutlet(outlet: CityOutlet): void {
    const removed = this.store.deleteOutlet(outlet.id);
    if (!removed) {
      this.bannerMessage.set(
        `Each city must keep at least one active outlet.`,
      );
      return;
    }
    this.bannerMessage.set(`Removed outlet "${outlet.name}".`);
  }
}
