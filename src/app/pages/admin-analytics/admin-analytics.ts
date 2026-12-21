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
  templateUrl: './admin-analytics.html',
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
