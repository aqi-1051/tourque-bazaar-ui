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
  templateUrl: './admin-outlets.html',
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
