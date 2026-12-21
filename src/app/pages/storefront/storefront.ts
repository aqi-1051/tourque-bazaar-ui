import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  PLATFORM_ID,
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
import {CartDrawer} from '../../components/cart-drawer/cart-drawer';
import {
  CustomerAuthModal,
  CustomerAuthMode,
} from '../../components/customer-auth-modal/customer-auth-modal';
import {OutletSelectorModal} from '../../components/outlet-selector-modal/outlet-selector-modal';
import {
  buildSocialUrl,
  FUEL_OPTIONS,
  HERO_PARTS_IMAGE,
  PAGE_SIZE_OPTIONS,
  PartCategory,
  PartSortOption,
  REGION_OPTIONS,
  RegionKey,
  SocialPostTarget,
  SparePart,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-storefront',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    RouterLink,
    CartDrawer,
    CustomerAuthModal,
    OutletSelectorModal,
  ],
  templateUrl: './storefront.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Storefront {
  protected readonly store = inject(TorqueStore);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly heroImage = HERO_PARTS_IMAGE;
  protected readonly regions = REGION_OPTIONS;
  protected readonly makes = this.store.carMakes;
  protected readonly fuels = FUEL_OPTIONS;
  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;
  protected readonly starOptions = [1, 2, 3, 4, 5] as const;

  protected readonly interiorHeroImage =
    '/assets/images/part_interior_kit_1797881330372.jpg';
  protected readonly exteriorHeroImage =
    '/assets/images/part_exterior_clean_1797881343975.jpg';

  protected readonly categories: readonly {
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

  protected readonly sortOptions: readonly {
    readonly key: PartSortOption;
    readonly label: string;
  }[] = [
    {key: 'featured', label: 'Sort: Featured'},
    {key: 'price-asc', label: 'Price: Low to High'},
    {key: 'price-desc', label: 'Price: High to Low'},
    {key: 'available-first', label: 'Availability: In Stock First'},
    {key: 'stock-desc', label: 'Availability: Highest Stock'},
  ];

  protected readonly pageNumbers = computed(() => {
    const total = this.store.totalCatalogPages();
    return Array.from({length: total}, (_, i) => i + 1);
  });

  protected readonly cartOpen = signal(false);
  protected readonly outletModalOpen = signal(false);
  protected readonly authModalOpen = signal(false);
  protected readonly authModalMode = signal<CustomerAuthMode>('login');
  protected readonly authOrderGate = signal(false);
  protected readonly accountMenuOpen = signal(false);

  protected readonly recentlyAddedId = signal<string | null>(null);
  protected readonly socialSuccess = signal(false);
  protected readonly socialPostedAllSuccess = signal(false);
  protected readonly socialValidationError = signal(false);
  protected readonly reviewRating = signal(5);
  protected readonly hoveredRating = signal<number | null>(null);
  protected readonly displayRating = computed(
    () => this.hoveredRating() ?? this.reviewRating(),
  );
  protected readonly reviewRatingLabel = computed(() => {
    const val = this.displayRating();
    if (val === 0) return 'No rating';
    if (val === 1) return 'Poor';
    if (val === 2) return 'Fair';
    if (val === 3) return 'Good';
    if (val === 4) return 'Very Good';
    return 'Excellent';
  });
  protected readonly heroImageFailed = signal(false);
  protected readonly failedPartImages = signal<Record<string, boolean>>({});
  protected readonly copiedChannel = signal<string | null>(null);

  // Freebie Carousel
  protected readonly activeFreebieIndex = signal(0);
  protected readonly freebieCarouselPaused = signal(false);

  protected readonly safeFreebieIndex = computed(() => {
    const list = this.store.currentFreebies();
    if (list.length === 0) return 0;
    return this.activeFreebieIndex() % list.length;
  });

  protected readonly activeFreebie = computed(() => {
    const list = this.store.currentFreebies();
    return list[this.safeFreebieIndex()] ?? this.store.currentOffer();
  });

  // Review Carousel
  protected readonly activeReviewIndex = signal(0);
  protected readonly carouselPaused = signal(false);

  protected readonly safeReviewIndex = computed(() => {
    const list = this.store.visibleReviews();
    if (list.length === 0) return 0;
    return this.activeReviewIndex() % list.length;
  });

  protected readonly activeReview = computed(() => {
    const list = this.store.visibleReviews();
    if (list.length === 0) return null;
    return list[this.safeReviewIndex()] ?? list[0];
  });

  protected readonly socialForm = new FormGroup({
    vehicleAndPart: new FormControl('', {nonNullable: true}),
    note: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5)],
    }),
    channel: new FormControl<SocialPostTarget>('Instagram', {
      nonNullable: true,
    }),
  });

  constructor() {
    effect(() => {
      // Reset freebie slide when user switches city or outlet
      const outletId = this.store.currentOutlet().id;
      if (outletId) {
        this.activeFreebieIndex.set(0);
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      const reviewTimer = setInterval(() => {
        if (this.carouselPaused()) return;
        const count = this.store.visibleReviews().length;
        if (count > 1) {
          this.activeReviewIndex.update((i) => (i + 1) % count);
        }
      }, 6500);

      const freebieTimer = setInterval(() => {
        if (this.freebieCarouselPaused()) return;
        const count = this.store.currentFreebies().length;
        if (count > 1) {
          this.activeFreebieIndex.update((i) => (i + 1) % count);
        }
      }, 5500);

      this.destroyRef.onDestroy(() => {
        clearInterval(reviewTimer);
        clearInterval(freebieTimer);
      });
    }
  }

  protected onRegionChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setRegion(select.value as RegionKey);
  }

  protected onMakeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setMake(select.value);
  }

  protected onModelChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setModel(select.value);
  }

  protected onFuelChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setFuel(select.value);
  }

  protected onCatalogMakeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setCatalogMakeFilter(select.value);
  }

  protected onCatalogSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setCatalogSort(select.value as PartSortOption);
  }

  protected onPageSizeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const size = Number(select.value);
    if (!Number.isNaN(size) && size > 0) {
      this.store.setCatalogPageSize(size);
    }
  }

  protected goToPage(page: number): void {
    this.store.setCatalogPage(page);
    if (isPlatformBrowser(this.platformId)) {
      const section = document.getElementById('catalog');
      section?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }

  protected browseCategory(category: PartCategory): void {
    this.store.setCategory(category);
    if (isPlatformBrowser(this.platformId)) {
      const section = document.getElementById('catalog');
      section?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }

  protected submitVehicleFinder(event: Event): void {
    event.preventDefault();
    this.store.applyVehicleFilter();
    if (isPlatformBrowser(this.platformId)) {
      const section = document.getElementById('catalog');
      section?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }

  protected resetCatalogFilters(): void {
    this.store.clearVehicleFilter();
    this.store.setCategory('all');
    this.store.setCatalogSort('featured');
    this.store.setCatalogPage(1);
  }

  protected addPart(part: SparePart): void {
    if (part.stockCount <= 0) return;
    this.store.addToCart(part);
    this.recentlyAddedId.set(part.id);
    setTimeout(() => {
      if (this.recentlyAddedId() === part.id) {
        this.recentlyAddedId.set(null);
      }
    }, 1000);
  }

  // Freebie Carousel controls
  protected prevFreebie(): void {
    const count = this.store.currentFreebies().length;
    if (count === 0) return;
    this.activeFreebieIndex.update((i) => (i - 1 + count) % count);
  }

  protected nextFreebie(): void {
    const count = this.store.currentFreebies().length;
    if (count === 0) return;
    this.activeFreebieIndex.update((i) => (i + 1) % count);
  }

  protected goToFreebie(idx: number): void {
    this.activeFreebieIndex.set(idx);
  }

  protected claimFreebie(offerId: string): void {
    this.store.applyFreebie(offerId);
  }

  protected isFreebieActive(offerId: string): boolean {
    return (
      this.store.freebieApplied() && this.store.currentOffer().id === offerId
    );
  }

  // Review Rating Star controls
  protected setHoveredRating(star: number): void {
    this.hoveredRating.set(star);
  }

  protected clearHoveredRating(): void {
    this.hoveredRating.set(null);
  }

  protected setRating(star: number): void {
    // Clicking the currently active star resets rating back to none (0)
    this.reviewRating.update((current) => (current === star ? 0 : star));
  }

  protected clearRating(): void {
    this.reviewRating.set(0);
    this.hoveredRating.set(null);
  }

  // Review Carousel controls
  protected prevReview(): void {
    const count = this.store.visibleReviews().length;
    if (count === 0) return;
    this.activeReviewIndex.update((i) => (i - 1 + count) % count);
  }

  protected nextReview(): void {
    const count = this.store.visibleReviews().length;
    if (count === 0) return;
    this.activeReviewIndex.update((i) => (i + 1) % count);
  }

  protected goToReview(idx: number): void {
    this.activeReviewIndex.set(idx);
  }

  protected submitSocialReview(): void {
    if (this.socialForm.invalid) {
      this.socialValidationError.set(true);
      this.socialSuccess.set(false);
      this.socialPostedAllSuccess.set(false);
      return;
    }
    this.socialValidationError.set(false);
    const {vehicleAndPart, note, channel} = this.socialForm.getRawValue();
    this.store.submitSocialReview(
      vehicleAndPart,
      note,
      channel,
      this.reviewRating(),
    );
    this.socialPostedAllSuccess.set(channel === 'All');
    this.activeReviewIndex.set(0);
    this.reviewRating.set(5);
    this.hoveredRating.set(null);
    this.socialForm.reset({
      vehicleAndPart: '',
      note: '',
      channel: 'Instagram',
    });
    this.socialSuccess.set(true);
  }

  protected socialUrl(
    network: 'instagram' | 'x' | 'whatsapp' | 'youtube',
    handleOrName: string,
    phone?: string,
  ): string {
    return buildSocialUrl(network, handleOrName, phone);
  }

  protected copySocialChannel(label: string, handle: string): void {
    this.copiedChannel.set(label);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(handle).catch(() => {
        // Ignore clipboard permission errors in restricted frames
      });
    }
    setTimeout(() => {
      if (this.copiedChannel() === label) {
        this.copiedChannel.set(null);
      }
    }, 1600);
  }

  protected markPartImageFailed(partId: string): void {
    this.failedPartImages.update((map) => ({...map, [partId]: true}));
  }

  protected isPartImageFailed(partId: string): boolean {
    return this.failedPartImages()[partId] === true;
  }

  protected openCart(): void {
    this.store.clearLastOrder();
    this.accountMenuOpen.set(false);
    this.cartOpen.set(true);
  }

  protected closeCart(): void {
    this.cartOpen.set(false);
  }

  protected openAuthModal(mode: CustomerAuthMode, fromOrderGate = false): void {
    this.accountMenuOpen.set(false);
    this.authModalMode.set(mode);
    this.authOrderGate.set(fromOrderGate);
    this.authModalOpen.set(true);
  }

  protected closeAuthModal(): void {
    this.authModalOpen.set(false);
    this.authOrderGate.set(false);
  }

  protected onCustomerAuthenticated(): void {
    this.authModalOpen.set(false);
    this.authOrderGate.set(false);
  }

  protected openOutletModal(): void {
    this.accountMenuOpen.set(false);
    this.outletModalOpen.set(true);
  }

  protected selectCityAndOpenOutlets(regionKey: RegionKey): void {
    this.store.setRegion(regionKey);
    this.outletModalOpen.set(true);
  }

  protected closeOutletModal(): void {
    this.outletModalOpen.set(false);
  }

  protected toggleAccountMenu(): void {
    this.accountMenuOpen.update((v) => !v);
  }

  protected signOutCustomer(): void {
    this.store.logoutCustomer();
    this.accountMenuOpen.set(false);
  }
}
