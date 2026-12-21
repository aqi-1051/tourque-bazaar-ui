import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {
  CityOutlet,
  REGION_OPTIONS,
  RegionKey,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-outlet-selector-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-[55] flex items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-label="Choose city and outlet"
      >
        <div
          class="fixed inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-[2px] tb-animate-fade"
          (click)="close()"
          aria-hidden="true"
        ></div>

        <div
          class="relative z-10 w-full max-w-2xl max-h-[88vh] rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl flex flex-col overflow-hidden tb-animate-pop"
        >
          <!-- Modal Header -->
          <div
            class="px-gutter-lg pt-gutter-lg pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-4 shrink-0"
          >
            <div>
              <h2
                class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Choose your city &amp; outlet
              </h2>
              <p
                class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
              >
                Select the neighborhood outlet nearest your PIN code for pickup
                and local dealer support.
              </p>
            </div>
            <button
              type="button"
              (click)="close()"
              aria-label="Close outlet selector"
              class="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              <mat-icon class="text-[20px] w-[20px] h-[20px]" aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>

          <!-- City Tabs -->
          <div
            class="px-gutter-lg py-3 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container/40 shrink-0"
          >
            <div
              class="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container overflow-x-auto"
              role="tablist"
              aria-label="Cities"
            >
              @for (region of regions; track region.key) {
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="store.selectedRegion() === region.key"
                  (click)="selectCity(region.key)"
                  [class]="
                    store.selectedRegion() === region.key
                      ? 'flex-1 px-3 py-1.5 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap transition-colors'
                      : 'flex-1 px-3 py-1.5 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap transition-colors'
                  "
                >
                  {{ region.shortLabel }} ({{
                    store.outletCountForCity(region.key)
                  }})
                </button>
              }
            </div>
          </div>

          <!-- Outlet List -->
          <div class="flex-1 overflow-y-auto px-gutter-lg py-gutter-md">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
              @for (outlet of store.cityOutlets(); track outlet.id) {
                <article
                  [class]="
                    store.currentOutlet().id === outlet.id
                      ? 'h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-primary dark:border-dark-primary p-4 flex flex-col justify-between gap-3 transition-colors'
                      : 'h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-3 hover:border-light-outline dark:hover:border-dark-outline transition-colors'
                  "
                >
                  <div class="flex flex-col gap-1.5">
                    <div
                      class="flex items-center justify-between gap-2 text-xs"
                    >
                      <span
                        class="font-medium text-light-secondary dark:text-dark-secondary"
                        >{{ outlet.area }} · PIN {{ outlet.pinCode }}</span
                      >
                      @if (store.currentOutlet().id === outlet.id) {
                        <span
                          class="font-semibold text-light-primary dark:text-dark-primary"
                          >Active</span
                        >
                      }
                    </div>
                    <h3
                      class="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ outlet.name }}
                    </h3>
                    <p
                      class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ outlet.address }}
                    </p>
                    <p
                      class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ outlet.services }} · {{ outlet.hours }}
                    </p>
                  </div>

                  <div
                    class="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <button
                      type="button"
                      (click)="copyHandle(outlet)"
                      class="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary truncate"
                    >
                      {{
                        copiedId() === outlet.id
                          ? 'Copied!'
                          : outlet.instagramHandle
                      }}
                    </button>
                    <button
                      type="button"
                      (click)="pickOutlet(outlet)"
                      [class]="
                        store.currentOutlet().id === outlet.id
                          ? 'px-3 py-1.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high text-xs font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0'
                          : 'px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0'
                      "
                    >
                      {{
                        store.currentOutlet().id === outlet.id
                          ? 'Selected'
                          : 'Select'
                      }}
                    </button>
                  </div>
                </article>
              }
            </div>
          </div>

          <!-- Footer -->
          <div
            class="px-gutter-lg py-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-4 shrink-0"
          >
            <span
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
            >
              Current:
              <strong
                class="text-light-on-surface dark:text-dark-on-surface font-medium"
                >{{ store.currentOutlet().name }}</strong
              >
            </span>
            <button
              type="button"
              (click)="close()"
              class="px-4 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class OutletSelectorModal {
  readonly open = input.required<boolean>();
  readonly closed = output<void>();

  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;
  protected readonly copiedId = signal<string | null>(null);

  protected onEscape(): void {
    if (this.open()) {
      this.close();
    }
  }

  protected selectCity(key: RegionKey): void {
    this.store.setRegion(key);
  }

  protected pickOutlet(outlet: CityOutlet): void {
    this.store.setOutlet(outlet.id);
    this.closed.emit();
  }

  protected copyHandle(outlet: CityOutlet): void {
    this.copiedId.set(outlet.id);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(outlet.instagramHandle).catch(() => {
        // Ignore clipboard errors in restricted frames
      });
    }
    setTimeout(() => {
      if (this.copiedId() === outlet.id) {
        this.copiedId.set(null);
      }
    }, 1500);
  }

  protected close(): void {
    this.closed.emit();
  }
}
