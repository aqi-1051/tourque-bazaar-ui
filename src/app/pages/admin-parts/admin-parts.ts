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
import {
  PART_IMAGE_PRESETS,
  PartCategory,
  SparePart,
  USER_PAGE_SIZE_OPTIONS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-admin-parts',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  templateUrl: './admin-parts.html',
})
export class AdminParts {
  protected readonly store = inject(TorqueStore);
  protected readonly imagePresets = PART_IMAGE_PRESETS;
  protected readonly pageSizeOptions = USER_PAGE_SIZE_OPTIONS;

  protected readonly categoryFilters: readonly {
    readonly key: PartCategory;
    readonly label: string;
  }[] = [
    {key: 'all', label: 'All Parts'},
    {key: 'Braking', label: 'Braking'},
    {key: 'Engine', label: 'Engine & Filters'},
    {key: 'Transmission', label: 'Clutch & Drive'},
    {key: 'Interior', label: 'Interior'},
    {key: 'Exterior', label: 'Exterior'},
  ];

  protected readonly categoryFilter = signal<PartCategory>('all');
  protected readonly makeFilter = signal<string>('all');
  protected readonly stockFilter = signal<
    'all' | 'in-stock' | 'low-stock' | 'out-of-stock'
  >('all');
  protected readonly sortBy = signal<
    | 'name-asc'
    | 'name-desc'
    | 'price-asc'
    | 'price-desc'
    | 'stock-desc'
    | 'stock-asc'
    | 'oem-asc'
  >('name-asc');
  protected readonly searchQuery = signal<string>('');
  protected readonly pageSize = signal<number>(10);
  protected readonly currentPage = signal<number>(1);
  protected readonly modalOpen = signal(false);
  protected readonly makeModalOpen = signal(false);
  protected readonly makeFeedback = signal<{ok: boolean; message: string} | null>(
    null,
  );
  protected readonly editingId = signal<string | null>(null);
  protected readonly selectedMakes = signal<string[]>(['Maruti Suzuki']);
  protected readonly formError = signal(false);
  protected readonly savedBanner = signal('');

  protected readonly inlineMakeControl = new FormControl('', {
    nonNullable: true,
  });

  protected readonly makeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly categoryCounts = computed(() => {
    const list = this.store.parts();
    return {
      braking: list.filter((p) => p.category === 'Braking').length,
      engine: list.filter((p) => p.category === 'Engine').length,
      transmission: list.filter((p) => p.category === 'Transmission').length,
    };
  });

  protected readonly totalStockUnits = computed(() =>
    this.store.parts().reduce((sum, p) => sum + p.stockCount, 0),
  );

  protected readonly hasActiveFilters = computed(
    () =>
      this.categoryFilter() !== 'all' ||
      this.makeFilter() !== 'all' ||
      this.stockFilter() !== 'all' ||
      this.sortBy() !== 'name-asc' ||
      this.searchQuery().trim().length > 0,
  );

  protected readonly filteredParts = computed(() => {
    const cat = this.categoryFilter();
    const make = this.makeFilter();
    const stock = this.stockFilter();
    const sort = this.sortBy();
    const q = this.searchQuery().trim().toLowerCase();

    const filtered = this.store.parts().filter((p) => {
      const catMatch = cat === 'all' || p.category === cat;
      const makeMatch = make === 'all' || p.compatibleMakes.includes(make);
      const stockMatch =
        stock === 'all' ||
        (stock === 'in-stock' && p.stockCount >= 10) ||
        (stock === 'low-stock' && p.stockCount > 0 && p.stockCount < 10) ||
        (stock === 'out-of-stock' && p.stockCount === 0);
      const qMatch =
        !q ||
        p.oemCode.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.fitmentLabel.toLowerCase().includes(q);
      return catMatch && makeMatch && stockMatch && qMatch;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'stock-desc':
          return b.stockCount - a.stockCount;
        case 'stock-asc':
          return a.stockCount - b.stockCount;
        case 'oem-asc':
          return a.oemCode.localeCompare(b.oemCode);
        default:
          return a.name.localeCompare(b.name);
      }
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredParts().length / this.pageSize())),
  );

  protected readonly paginatedParts = computed(() => {
    const safePage = Math.min(this.currentPage(), this.totalPages());
    const start = (safePage - 1) * this.pageSize();
    return this.filteredParts().slice(start, start + this.pageSize());
  });

  protected readonly pageRangeStart = computed(() => {
    if (this.filteredParts().length === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return (safePage - 1) * this.pageSize() + 1;
  });

  protected readonly pageRangeEnd = computed(() => {
    const total = this.filteredParts().length;
    if (total === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return Math.min(safePage * this.pageSize(), total);
  });

  protected readonly partForm = new FormGroup({
    oemCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    category: new FormControl<Exclude<PartCategory, 'all'>>('Braking', {
      nonNullable: true,
    }),
    fitmentLabel: new FormControl('', {nonNullable: true}),
    price: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
    ]),
    stockCount: new FormControl<number>(20, {
      nonNullable: true,
      validators: [Validators.min(0)],
    }),
    warranty: new FormControl('12-month OEM fitment warranty', {
      nonNullable: true,
    }),
    imageUrl: new FormControl(PART_IMAGE_PRESETS[0].url, {nonNullable: true}),
  });

  protected setCategoryFilter(category: PartCategory): void {
    this.categoryFilter.set(category);
    this.currentPage.set(1);
  }

  protected onMakeFilter(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.makeFilter.set(select.value);
    this.currentPage.set(1);
  }

  protected onStockFilter(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.stockFilter.set(
      select.value as 'all' | 'in-stock' | 'low-stock' | 'out-of-stock',
    );
    this.currentPage.set(1);
  }

  protected onSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sortBy.set(
      select.value as
        | 'name-asc'
        | 'name-desc'
        | 'price-asc'
        | 'price-desc'
        | 'stock-desc'
        | 'stock-asc'
        | 'oem-asc',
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
    this.categoryFilter.set('all');
    this.makeFilter.set('all');
    this.stockFilter.set('all');
    this.sortBy.set('name-asc');
    this.searchQuery.set('');
    this.currentPage.set(1);
  }

  protected openAddMakeModal(): void {
    this.makeFeedback.set(null);
    this.makeForm.reset({name: ''});
    this.makeModalOpen.set(true);
  }

  protected closeAddMakeModal(): void {
    this.makeModalOpen.set(false);
    this.makeFeedback.set(null);
  }

  protected submitNewCarMake(): void {
    const result = this.store.addCarMake(this.makeForm.controls.name.value);
    if (!result.ok) {
      this.makeFeedback.set({ok: false, message: result.message});
      return;
    }
    this.makeFeedback.set({
      ok: true,
      message: `Added "${result.make}" — now available in Motor Parts and Storefront.`,
    });
    this.savedBanner.set(`Added new car make: ${result.make}.`);
    this.makeForm.reset({name: ''});
  }

  protected addInlineCarMake(): void {
    const result = this.store.addCarMake(this.inlineMakeControl.value);
    if (!result.ok) {
      this.makeFeedback.set({ok: false, message: result.message});
      return;
    }
    this.selectedMakes.update((list) => [...list, result.make]);
    this.inlineMakeControl.setValue('');
    this.makeFeedback.set({
      ok: true,
      message: `Added and selected "${result.make}".`,
    });
  }

  protected isMakeSelected(make: string): boolean {
    return this.selectedMakes().includes(make);
  }

  protected toggleCarMake(make: string): void {
    this.selectedMakes.update((list) =>
      list.includes(make) ? list.filter((m) => m !== make) : [...list, make],
    );
  }

  protected openAddModal(): void {
    this.editingId.set(null);
    this.formError.set(false);
    this.selectedMakes.set(['Maruti Suzuki', 'Hyundai']);
    this.partForm.reset({
      oemCode: '',
      name: '',
      category: 'Braking',
      fitmentLabel: '',
      price: null,
      stockCount: 20,
      warranty: '18-month OEM fitment warranty',
      imageUrl: PART_IMAGE_PRESETS[0].url,
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(part: SparePart): void {
    this.editingId.set(part.id);
    this.formError.set(false);
    this.selectedMakes.set([...part.compatibleMakes]);
    this.partForm.reset({
      oemCode: part.oemCode,
      name: part.name,
      category: part.category,
      fitmentLabel: part.fitmentLabel,
      price: part.price,
      stockCount: part.stockCount,
      warranty: part.warranty,
      imageUrl: part.imageUrl,
    });
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
    this.formError.set(false);
  }

  protected onEscape(): void {
    if (this.makeModalOpen()) {
      this.closeAddMakeModal();
      return;
    }
    if (this.modalOpen()) {
      this.closeModal();
    }
  }

  protected savePart(): void {
    if (this.partForm.invalid || this.selectedMakes().length === 0) {
      this.formError.set(true);
      return;
    }
    this.formError.set(false);
    const val = this.partForm.getRawValue();
    const makes = [...this.selectedMakes()];
    const fitment =
      val.fitmentLabel.trim() || `${makes.join(', ')} (All Standard Variants)`;

    const payload: Omit<SparePart, 'id'> = {
      oemCode: val.oemCode.trim().toUpperCase(),
      name: val.name.trim(),
      category: val.category,
      fitmentLabel: fitment,
      compatibleMakes: makes,
      price: Math.max(1, Number(val.price) || 0),
      stockCount: Math.max(0, Number(val.stockCount) || 0),
      warranty: val.warranty.trim() || '12-month OEM fitment warranty',
      imageUrl: val.imageUrl,
      imageAlt: val.name.trim(),
    };

    const currentId = this.editingId();
    if (currentId) {
      this.store.updatePart(currentId, payload);
      this.savedBanner.set(`Updated ${payload.name} (${payload.oemCode}).`);
    } else {
      this.store.addPart(payload);
      this.savedBanner.set(
        `Added ${payload.name} (${payload.oemCode}) for ${makes.join(', ')} — now live on the storefront.`,
      );
    }
    this.modalOpen.set(false);
  }
}
