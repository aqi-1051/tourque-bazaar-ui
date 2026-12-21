import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {AdminShell} from '../../components/admin-shell/admin-shell';
import {
  ALL_SOCIAL_CHANNELS,
  PartCategory,
  REGION_OPTIONS,
  RegionKey,
  SocialChannel,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

interface CityRevenueBar {
  readonly key: RegionKey;
  readonly label: string;
  readonly revenue: number;
  readonly orderCount: number;
  readonly outletCount: number;
  readonly staffCount: number;
  readonly widthPct: number;
  readonly sharePct: number;
}

interface CategoryInventoryRow {
  readonly category: Exclude<PartCategory, 'all'>;
  readonly skuCount: number;
  readonly unitsInStock: number;
  readonly stockValue: number;
  readonly lowStockCount: number;
  readonly outOfStockCount: number;
  readonly widthPct: number;
}

interface ChannelBreakdownRow {
  readonly channel: SocialChannel;
  readonly count: number;
  readonly pct: number;
  readonly barClass: string;
}

interface RatingBucketRow {
  readonly label: string;
  readonly count: number;
  readonly pct: number;
}

interface OutletPerformanceRow {
  readonly id: string;
  readonly name: string;
  readonly cityLabel: string;
  readonly pinCode: string;
  readonly reviewCount: number;
  readonly staffCount: number;
  readonly salesHint: number;
}

const INVENTORY_CATEGORIES: readonly Exclude<PartCategory, 'all'>[] = [
  'Braking',
  'Engine',
  'Transmission',
  'Interior',
  'Exterior',
];

@Component({
  selector: 'app-admin-analytics',
  imports: [MatIconModule, RouterLink, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-shell
      pageTitle="Analytics"
      pageSubtitle="Revenue performance, inventory health, customer sentiment, and outlet metrics."
    >
      <div header-actions class="flex items-center gap-2">
        <select
          [value]="selectedCity()"
          (change)="onCityFilter($event)"
          aria-label="Filter analytics by city"
          class="h-9 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-medium px-2.5 cursor-pointer"
        >
          <option value="all">All Cities</option>
          @for (region of regions; track region.key) {
            <option [value]="region.key">{{ region.shortLabel }}</option>
          }
        </select>
      </div>

      @if (!store.canAccessSection('analytics')) {
        <section
          class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3"
        >
          <span
            class="w-12 h-12 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center"
          >
            <mat-icon class="text-[24px] w-[24px] h-[24px]" aria-hidden="true"
              >lock</mat-icon
            >
          </span>
          <h2
            class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Admin Access Required
          </h2>
          <p
            class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md"
          >
            Analytics insights are restricted to Admin role accounts. Your
            current role is
            <strong>{{ store.currentStaffRole() }}</strong>.
          </p>
          <a
            routerLink="/admin"
            class="mt-1 inline-flex items-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 py-2 text-xs font-semibold"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >arrow_back</mat-icon
            >
            <span>Back to Overview</span>
          </a>
        </section>
      } @else {
        <!-- Primary KPI Strip -->
        <section
          class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
        >
          <article
            class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >Recorded Revenue</span
              >
              <mat-icon
                class="text-[18px] w-[18px] h-[18px] text-light-primary dark:text-dark-primary"
                aria-hidden="true"
                >currency_rupee</mat-icon
              >
            </div>
            <p
              class="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >
              ₹{{ store.formatInr(summary().totalRevenue) }}
            </p>
            <p
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {{ summary().orderCount }} sales records · Avg order ₹{{
                store.formatInr(summary().avgOrderValue)
              }}
            </p>
          </article>

          <article
            class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >Inventory Stock Value</span
              >
              <mat-icon
                class="text-[18px] w-[18px] h-[18px] text-light-secondary dark:text-dark-secondary"
                aria-hidden="true"
                >inventory_2</mat-icon
              >
            </div>
            <p
              class="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >
              ₹{{ store.formatInr(summary().stockValue) }}
            </p>
            <p
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {{ summary().totalUnits }} units across
              {{ summary().totalSkus }} SKUs
            </p>
          </article>

          <article
            class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >Avg Review Rating</span
              >
              <mat-icon
                class="text-[18px] w-[18px] h-[18px] text-amber-500"
                aria-hidden="true"
                >star</mat-icon
              >
            </div>
            <p
              class="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >
              {{ summary().avgRatingLabel }}
            </p>
            <p
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {{ summary().ratedCount }} rated ·
              {{ summary().unratedCount }} unrated reviews
            </p>
          </article>

          <article
            class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >Stock Alerts</span
              >
              <mat-icon
                class="text-[18px] w-[18px] h-[18px] text-amber-600 dark:text-amber-400"
                aria-hidden="true"
                >warning_amber</mat-icon
              >
            </div>
            <p
              class="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >
              {{ summary().outOfStockCount + summary().lowStockCount }}
            </p>
            <p
              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {{ summary().outOfStockCount }} out of stock ·
              {{ summary().lowStockCount }} low (≤6 left)
            </p>
          </article>
        </section>

        <!-- Revenue by City & Channel Reviews Grid -->
        <section class="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          <!-- Revenue by City Bar Chart -->
          <div
            class="xl:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col gap-5"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Revenue by City Hub
                </h2>
                <p
                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Combined recorded sales across active city hubs
                </p>
              </div>
              <span
                class="font-mono text-xs text-light-secondary dark:text-dark-secondary"
              >
                {{ store.outlets().length }} outlets total
              </span>
            </div>

            <div class="flex flex-col gap-4">
              @for (bar of cityRevenueBars(); track bar.key) {
                <div class="flex flex-col gap-1.5">
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-2 min-w-0">
                      <span
                        class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                      >
                        {{ bar.label }}
                      </span>
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {{ bar.outletCount }} outlets · {{ bar.orderCount }}
                        orders
                      </span>
                    </div>
                    <div class="flex items-center gap-2 shrink-0 tabular-nums">
                      <span
                        class="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface"
                      >
                        ₹{{ store.formatInr(bar.revenue) }}
                      </span>
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant w-10 text-right"
                      >
                        {{ bar.sharePct }}%
                      </span>
                    </div>
                  </div>
                  <div
                    class="w-full h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden"
                  >
                    <div
                      class="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
                      [style.width.%]="bar.widthPct"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Reviews by Social Channel & Google Reviews -->
          <div
            class="xl:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col gap-5"
          >
            <div>
              <h2
                class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Reviews by Platform
              </h2>
              <p
                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Includes Instagram, X, WhatsApp, Google Reviews &amp; cross-posts
              </p>
            </div>

            <div class="flex flex-col gap-3.5">
              @for (item of channelBreakdown(); track item.channel) {
                <div class="flex flex-col gap-1.5">
                  <div class="flex items-center justify-between text-xs">
                    <span
                      class="font-semibold text-light-on-surface dark:text-dark-on-surface"
                      >{{ item.channel }}</span
                    >
                    <span
                      class="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                    >
                      {{ item.count }} posts ({{ item.pct }}%)
                    </span>
                  </div>
                  <div
                    class="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden"
                  >
                    <div
                      [class]="
                        'h-full rounded-full transition-all duration-300 ' +
                        item.barClass
                      "
                      [style.width.%]="item.pct"
                    ></div>
                  </div>
                </div>
              }
            </div>

            <div
              class="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
            >
              <span
                class="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                Star Rating Distribution
              </span>
              @for (bucket of ratingBuckets(); track bucket.label) {
                <div class="flex items-center gap-2 text-xs">
                  <span
                    class="w-16 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                    >{{ bucket.label }}</span
                  >
                  <div
                    class="flex-1 h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden"
                  >
                    <div
                      class="h-full rounded-full bg-amber-500 transition-all duration-300"
                      [style.width.%]="bucket.pct"
                    ></div>
                  </div>
                  <span
                    class="w-8 text-right font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    >{{ bucket.count }}</span
                  >
                </div>
              }
            </div>
          </div>
        </section>

        <!-- Catalog Inventory Breakdown & Payroll Health -->
        <section class="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          <div
            class="xl:col-span-8 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col gap-4"
          >
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2
                  class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Inventory Health by Category
                </h2>
                <p
                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Stock value, unit depth, and replenishment warnings across
                  catalog groups
                </p>
              </div>
              <a
                routerLink="/admin/parts"
                class="text-xs font-semibold text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
              >
                Manage Parts →
              </a>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr
                    class="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    <th class="py-2.5 pr-3 font-semibold">Category</th>
                    <th class="py-2.5 px-3 font-semibold text-right">SKUs</th>
                    <th class="py-2.5 px-3 font-semibold text-right">Units</th>
                    <th class="py-2.5 px-3 font-semibold text-right">
                      Stock Value
                    </th>
                    <th class="py-2.5 px-3 font-semibold text-right">
                      Low / Out
                    </th>
                    <th class="py-2.5 pl-3 font-semibold w-32">Share</th>
                  </tr>
                </thead>
                <tbody
                  class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
                >
                  @for (row of categoryRows(); track row.category) {
                    <tr>
                      <td
                        class="py-3 pr-3 font-semibold text-light-on-surface dark:text-dark-on-surface"
                      >
                        {{ row.category }}
                      </td>
                      <td
                        class="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {{ row.skuCount }}
                      </td>
                      <td
                        class="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface"
                      >
                        {{ row.unitsInStock }}
                      </td>
                      <td
                        class="py-3 px-3 text-right font-mono font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface"
                      >
                        ₹{{ store.formatInr(row.stockValue) }}
                      </td>
                      <td class="py-3 px-3 text-right tabular-nums">
                        @if (row.outOfStockCount > 0 || row.lowStockCount > 0) {
                          <span
                            class="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 font-semibold"
                          >
                            {{ row.lowStockCount }} / {{ row.outOfStockCount }}
                          </span>
                        } @else {
                          <span
                            class="text-light-success dark:text-dark-success font-medium"
                            >Healthy</span
                          >
                        }
                      </td>
                      <td class="py-3 pl-3">
                        <div
                          class="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden"
                        >
                          <div
                            class="h-full rounded-full bg-light-secondary dark:bg-dark-secondary"
                            [style.width.%]="row.widthPct"
                          ></div>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Payroll & Workforce Snapshot -->
          <div
            class="xl:col-span-4 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col justify-between gap-5"
          >
            <div class="flex flex-col gap-3">
              <div>
                <h2
                  class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Workforce &amp; Payroll
                </h2>
                <p
                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Monthly disbursement status and headcount overview
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3 pt-1">
                <div
                  class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high/60 p-3"
                >
                  <span
                    class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                    >Total Payroll</span
                  >
                  <span
                    class="font-mono text-base font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
                  >
                    {{ store.payrollSummary().formatted }}
                  </span>
                </div>
                <div
                  class="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high/60 p-3"
                >
                  <span
                    class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                    >Avg Base Pay</span
                  >
                  <span
                    class="font-mono text-base font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
                  >
                    {{ store.payrollSummary().avgFormatted }}
                  </span>
                </div>
              </div>

              <div class="flex flex-col gap-1.5 pt-2">
                <div class="flex items-center justify-between text-xs">
                  <span
                    class="font-medium text-light-on-surface dark:text-dark-on-surface"
                    >Disbursed ({{ payrollPaidPct() }}%)</span
                  >
                  <span
                    class="font-mono text-light-success dark:text-dark-success tabular-nums"
                    >{{ store.payrollSummary().paidFormatted }}</span
                  >
                </div>
                <div
                  class="w-full h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden"
                >
                  <div
                    class="h-full rounded-full bg-light-success dark:bg-dark-success transition-all duration-300"
                    [style.width.%]="payrollPaidPct()"
                  ></div>
                </div>
                <div
                  class="flex items-center justify-between text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  <span
                    >{{ store.payrollSummary().activeCount }} active ·
                    {{ store.payrollSummary().onLeaveCount }} on leave</span
                  >
                  <span
                    >Pending:
                    {{ store.payrollSummary().pendingFormatted }}</span
                  >
                </div>
              </div>
            </div>

            <a
              routerLink="/admin/payroll"
              class="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
            >
              <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
                >payments</mat-icon
              >
              <span>Open Payroll Manager</span>
            </a>
          </div>
        </section>

        <!-- Outlet Network Snapshot -->
        <section
          class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col gap-4"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Outlet Engagement Snapshot
              </h2>
              <p
                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Review volume, assigned staff accounts, and city hub demand
              </p>
            </div>
            <a
              routerLink="/admin/outlets"
              class="text-xs font-semibold text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
            >
              Manage Outlets →
            </a>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  class="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  <th class="py-2.5 pr-3 font-semibold">Outlet</th>
                  <th class="py-2.5 px-3 font-semibold">City</th>
                  <th class="py-2.5 px-3 font-semibold">PIN</th>
                  <th class="py-2.5 px-3 font-semibold text-right">Reviews</th>
                  <th class="py-2.5 px-3 font-semibold text-right">
                    System Staff
                  </th>
                  <th class="py-2.5 pl-3 font-semibold text-right">
                    City Sales Records
                  </th>
                </tr>
              </thead>
              <tbody
                class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
              >
                @for (outlet of outletRows(); track outlet.id) {
                  <tr>
                    <td
                      class="py-3 pr-3 font-semibold text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ outlet.name }}
                    </td>
                    <td
                      class="py-3 px-3 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ outlet.cityLabel }}
                    </td>
                    <td
                      class="py-3 px-3 font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                    >
                      {{ outlet.pinCode }}
                    </td>
                    <td
                      class="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ outlet.reviewCount }}
                    </td>
                    <td
                      class="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ outlet.staffCount }}
                    </td>
                    <td
                      class="py-3 pl-3 text-right font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ outlet.salesHint }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }
    </app-admin-shell>
  `,
})
export class AdminAnalytics {
  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;
  protected readonly selectedCity = signal<'all' | RegionKey>('all');

  private parseStarValue(ratingLabel: string): number | null {
    const first = Number.parseFloat(ratingLabel);
    if (Number.isNaN(first) || first <= 0) return null;
    return Math.min(5, Math.max(1, first));
  }

  private readonly filteredSales = computed(() => {
    const city = this.selectedCity();
    if (city === 'all') return this.store.salesRecords();
    const label =
      this.regions.find((r) => r.key === city)?.shortLabel.toLowerCase() ?? '';
    return this.store
      .salesRecords()
      .filter((r) => r.region.toLowerCase() === label);
  });

  private readonly filteredReviews = computed(() => {
    const city = this.selectedCity();
    if (city === 'all') return this.store.reviews();
    const label =
      this.regions.find((r) => r.key === city)?.shortLabel.toLowerCase() ?? '';
    return this.store
      .reviews()
      .filter((r) => r.region.toLowerCase() === label);
  });

  protected readonly summary = computed(() => {
    const sales = this.filteredSales();
    const totalRevenue = sales.reduce((s, r) => s + r.amount, 0);
    const orderCount = sales.length;
    const avgOrderValue =
      orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

    const parts = this.store.parts();
    const totalSkus = parts.length;
    const totalUnits = parts.reduce((s, p) => s + p.stockCount, 0);
    const stockValue = parts.reduce((s, p) => s + p.price * p.stockCount, 0);
    const outOfStockCount = parts.filter((p) => p.stockCount === 0).length;
    const lowStockCount = parts.filter(
      (p) => p.stockCount > 0 && p.stockCount <= 6,
    ).length;

    const reviews = this.filteredReviews();
    const starValues = reviews
      .map((r) => this.parseStarValue(r.rating))
      .filter((v): v is number => v !== null);
    const ratedCount = starValues.length;
    const unratedCount = reviews.length - ratedCount;
    const avgRatingLabel =
      ratedCount > 0
        ? `${(starValues.reduce((a, b) => a + b, 0) / ratedCount).toFixed(1)} ★`
        : 'No rating';

    return {
      totalRevenue,
      orderCount,
      avgOrderValue,
      totalSkus,
      totalUnits,
      stockValue,
      outOfStockCount,
      lowStockCount,
      ratedCount,
      unratedCount,
      avgRatingLabel,
    };
  });

  protected readonly cityRevenueBars = computed<readonly CityRevenueBar[]>(() => {
    const allSales = this.store.salesRecords();
    const allOutlets = this.store.outlets();
    const allPayroll = this.store.payroll();
    const grandTotal = allSales.reduce((s, r) => s + r.amount, 0);

    const rows = this.regions.map((region) => {
      const citySales = allSales.filter(
        (r) => r.region.toLowerCase() === region.shortLabel.toLowerCase(),
      );
      const revenue = citySales.reduce((s, r) => s + r.amount, 0);
      return {
        key: region.key,
        label: region.shortLabel,
        revenue,
        orderCount: citySales.length,
        outletCount: allOutlets.filter((o) => o.cityKey === region.key).length,
        staffCount: allPayroll.filter(
          (e) => e.region.toLowerCase() === region.shortLabel.toLowerCase(),
        ).length,
      };
    });

    const maxRevenue = Math.max(1, ...rows.map((r) => r.revenue));
    return rows
      .sort((a, b) => b.revenue - a.revenue)
      .map((r) => ({
        ...r,
        widthPct: Math.round((r.revenue / maxRevenue) * 100),
        sharePct: grandTotal > 0 ? Math.round((r.revenue / grandTotal) * 100) : 0,
      }));
  });

  protected readonly categoryRows = computed<readonly CategoryInventoryRow[]>(
    () => {
      const parts = this.store.parts();
      const raw = INVENTORY_CATEGORIES.map((category) => {
        const items = parts.filter((p) => p.category === category);
        const stockValue = items.reduce(
          (s, p) => s + p.price * p.stockCount,
          0,
        );
        return {
          category,
          skuCount: items.length,
          unitsInStock: items.reduce((s, p) => s + p.stockCount, 0),
          stockValue,
          lowStockCount: items.filter(
            (p) => p.stockCount > 0 && p.stockCount <= 6,
          ).length,
          outOfStockCount: items.filter((p) => p.stockCount === 0).length,
        };
      });
      const maxValue = Math.max(1, ...raw.map((r) => r.stockValue));
      return raw.map((r) => ({
        ...r,
        widthPct: Math.round((r.stockValue / maxValue) * 100),
      }));
    },
  );

  protected readonly channelBreakdown = computed<readonly ChannelBreakdownRow[]>(
    () => {
      const reviews = this.filteredReviews();
      const total = Math.max(1, reviews.length);
      const classByChannel: Record<SocialChannel, string> = {
        Instagram: 'bg-[#E1306C]',
        'X (Twitter)': 'bg-light-on-surface dark:bg-dark-on-surface',
        WhatsApp: 'bg-[#128C7E] dark:bg-[#25D366]',
        'Google Reviews': 'bg-[#4285F4]',
      };
      return ALL_SOCIAL_CHANNELS.map((channel) => {
        const count = reviews.filter(
          (r) =>
            r.channel === channel ||
            r.postedChannels?.includes(channel) === true,
        ).length;
        return {
          channel,
          count,
          pct: Math.round((count / total) * 100),
          barClass: classByChannel[channel],
        };
      });
    },
  );

  protected readonly ratingBuckets = computed<readonly RatingBucketRow[]>(() => {
    const reviews = this.filteredReviews();
    const total = Math.max(1, reviews.length);
    const counts: Record<number, number> = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0, 0: 0};
    for (const review of reviews) {
      const parsed = this.parseStarValue(review.rating);
      if (parsed === null) {
        counts[0] += 1;
      } else {
        const rounded = Math.round(parsed);
        counts[rounded] = (counts[rounded] ?? 0) + 1;
      }
    }
    return [
      {label: '5 Stars', count: counts[5], pct: Math.round((counts[5] / total) * 100)},
      {label: '4 Stars', count: counts[4], pct: Math.round((counts[4] / total) * 100)},
      {label: '3 Stars', count: counts[3], pct: Math.round((counts[3] / total) * 100)},
      {label: '2 Stars', count: counts[2], pct: Math.round((counts[2] / total) * 100)},
      {label: '1 Star', count: counts[1], pct: Math.round((counts[1] / total) * 100)},
      {label: 'Unrated', count: counts[0], pct: Math.round((counts[0] / total) * 100)},
    ];
  });

  protected readonly payrollPaidPct = computed(() => {
    const s = this.store.payrollSummary();
    if (s.total <= 0) return 0;
    return Math.round((s.paidTotal / s.total) * 100);
  });

  protected readonly outletRows = computed<readonly OutletPerformanceRow[]>(() => {
    const city = this.selectedCity();
    const outlets =
      city === 'all'
        ? this.store.outlets()
        : this.store.outlets().filter((o) => o.cityKey === city);
    const reviews = this.store.reviews();
    const users = this.store.systemUsers();
    const sales = this.store.salesRecords();

    return outlets.map((outlet) => {
      const cityLabel =
        this.regions.find((r) => r.key === outlet.cityKey)?.shortLabel ??
        outlet.cityKey;
      const reviewCount = reviews.filter(
        (r) =>
          r.outletId === outlet.id ||
          (!r.outletId &&
            r.region.toLowerCase() === cityLabel.toLowerCase()),
      ).length;
      const staffCount = users.filter((u) => u.outletId === outlet.id).length;
      const salesHint = sales.filter(
        (s) => s.region.toLowerCase() === cityLabel.toLowerCase(),
      ).length;
      return {
        id: outlet.id,
        name: outlet.name,
        cityLabel,
        pinCode: outlet.pinCode,
        reviewCount,
        staffCount,
        salesHint,
      };
    });
  });

  protected onCityFilter(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedCity.set(select.value as 'all' | RegionKey);
  }
}
