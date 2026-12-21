import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {AdminShell} from '../../components/admin-shell/admin-shell';
import {
  REGION_OPTIONS,
  SocialChannel,
  SocialReview,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-admin-social-reviews',
  imports: [ReactiveFormsModule, MatIconModule, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-shell
      pageTitle="Social Reviews"
      pageSubtitle="Moderate customer feedback, reply to posts, and feature top fitment reviews on the storefront"
    >
      @if (!store.canAccessSection('social')) {
        <section
          class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3"
        >
          <mat-icon
            class="text-[28px] w-[28px] h-[28px] text-light-error dark:text-dark-error"
            aria-hidden="true"
            >lock</mat-icon
          >
          <h2 class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
            Access Restricted
          </h2>
          <p class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            Your role ({{ store.currentStaffRole() }}) does not have permission
            to manage social reviews.
          </p>
        </section>
      } @else {
        @if (store.isOutletScopedManager()) {
          <div
            class="rounded-md bg-light-secondary-container/50 dark:bg-dark-secondary-container/30 border border-light-secondary/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span class="font-medium text-light-on-surface dark:text-dark-on-surface">
              Showing reviews for:
              <strong>{{ store.currentStaffOutlet()?.name || 'Assigned Outlet' }}</strong>
              ({{ store.currentStaffCityLabel() }})
            </span>
            <span class="text-light-secondary dark:text-dark-secondary font-semibold">
              @if (store.canDeleteReviews()) {
                Modify &amp; Delete enabled
              } @else {
                Modify only (Feature, Reply &amp; Hide — Delete restricted)
              }
            </span>
          </div>
        }

      <!-- Summary KPI Strip -->
      <section
        class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-lg items-stretch"
      >
        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Total Social Shares</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.socialStats().totalShares }}</span
          >
          <span
            class="font-body text-label-sm text-light-success dark:text-dark-success"
            >{{ store.socialStats().sentimentPct }}</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Instagram</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.socialStats().instagramShares }}</span
          >
          <span
            class="font-body text-label-sm text-light-secondary dark:text-dark-secondary"
            >Reels &amp; Stories</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >X (Twitter)</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.socialStats().xMentions }}</span
          >
          <span
            class="font-body text-label-sm text-light-secondary dark:text-dark-secondary"
            >Mentions &amp; replies</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Featured / Hidden</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.socialStats().featuredCount }} /
            {{ store.socialStats().hiddenCount }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Storefront visibility</span
          >
        </article>
      </section>

      <!-- Filters Bar -->
      <section
        class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
      >
        <div class="flex flex-wrap items-center gap-gutter-xs">
          @for (ch of channelFilters; track ch.key) {
            <button
              type="button"
              (click)="selectedChannel.set(ch.key)"
              [class]="
                selectedChannel() === ch.key
                  ? 'rounded-full px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-body text-label-sm whitespace-nowrap transition-colors'
                  : 'rounded-full px-gutter-md py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-sm hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high whitespace-nowrap transition-colors'
              "
            >
              {{ ch.label }}
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <select
            [value]="selectedRegion()"
            (change)="onRegionFilter($event)"
            aria-label="Filter reviews by region"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
          >
            <option value="all">All Hubs</option>
            @for (region of regions; track region.key) {
              <option [value]="region.shortLabel">
                {{ region.shortLabel }}
              </option>
            }
          </select>

          <input
            type="search"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            placeholder="Search author, car, or quote..."
            aria-label="Search reviews"
            class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-md py-gutter-xs w-56"
          />
        </div>
      </section>

      <!-- Reviews List -->
      @if (filteredReviews().length === 0) {
        <div
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center"
        >
          <p
            class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
          >
            No reviews match the selected filters
          </p>
          <p
            class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
          >
            Clear filters to inspect all customer posts across channels.
          </p>
        </div>
      } @else {
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          @for (review of filteredReviews(); track review.id) {
            <article
              [class]="
                review.hidden
                  ? 'rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-dashed border-light-outline dark:border-dark-outline p-gutter-lg flex flex-col justify-between gap-gutter-md opacity-75'
                  : 'rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md'
              "
            >
              <div class="flex flex-col gap-gutter-sm">
                <div class="flex items-start justify-between gap-gutter-sm">
                  <div class="flex flex-col gap-0.5">
                    <span
                      class="font-body text-label-sm text-light-secondary dark:text-dark-secondary"
                    >
                      {{ review.postedOnAll ? 'All Platforms' : review.channel }} · {{ review.region }}
                      @if (review.featured) {
                        <span> · Featured</span>
                      }
                      @if (review.hidden) {
                        <span class="text-light-warning dark:text-dark-warning">
                          · Hidden</span
                        >
                      }
                    </span>
                    <h2
                      class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ review.author }}
                      <span
                        class="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal"
                        >{{ review.handle }}</span
                      >
                    </h2>
                  </div>
                  <span
                    class="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap"
                    >{{ review.rating }}</span
                  >
                </div>

                <p
                  class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {{ review.vehicleAndPart }}
                </p>

                <p
                  class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                >
                  "{{ review.quote }}"
                </p>

                @if (review.reply) {
                  <div
                    class="rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm"
                  >
                    <span
                      class="font-body text-label-sm text-light-secondary dark:text-dark-secondary block"
                      >Dealer Reply</span
                    >
                    <p
                      class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{ review.reply }}
                    </p>
                  </div>
                }

                @if (replyingId() === review.id) {
                  <div class="flex flex-col sm:flex-row gap-gutter-xs pt-1">
                    <input
                      type="text"
                      [formControl]="replyControl"
                      placeholder="Write a public response..."
                      aria-label="Reply text"
                      class="flex-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                    />
                    <div class="flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        (click)="saveReply(review.id)"
                        class="rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-body text-label-sm whitespace-nowrap"
                      >
                        Post Reply
                      </button>
                      <button
                        type="button"
                        (click)="cancelReply()"
                        class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-xs font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                }
              </div>

              <!-- Actions Footer -->
              <div
                class="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant"
              >
                <div class="flex flex-wrap items-center gap-gutter-xs">
                  <button
                    type="button"
                    (click)="store.toggleReviewFeatured(review.id)"
                    class="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
                  >
                    <mat-icon
                      class="text-[15px] w-[15px] h-[15px]"
                      aria-hidden="true"
                      >{{ review.featured ? 'star' : 'star_outline' }}</mat-icon
                    >
                    <span>{{ review.featured ? 'Unfeature' : 'Feature' }}</span>
                  </button>

                  <button
                    type="button"
                    (click)="startReply(review)"
                    class="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
                  >
                    <mat-icon
                      class="text-[15px] w-[15px] h-[15px]"
                      aria-hidden="true"
                      >reply</mat-icon
                    >
                    <span>{{ review.reply ? 'Edit Reply' : 'Reply' }}</span>
                  </button>

                  <button
                    type="button"
                    (click)="store.toggleReviewHidden(review.id)"
                    class="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
                  >
                    <mat-icon
                      class="text-[15px] w-[15px] h-[15px]"
                      aria-hidden="true"
                      >{{
                        review.hidden ? 'visibility' : 'visibility_off'
                      }}</mat-icon
                    >
                    <span>{{ review.hidden ? 'Show' : 'Hide' }}</span>
                  </button>
                </div>

                @if (store.canDeleteReviews()) {
                  <button
                    type="button"
                    (click)="store.deleteReview(review.id)"
                    [attr.aria-label]="'Delete review by ' + review.author"
                    class="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                  >
                    <mat-icon
                      class="text-[18px] w-[18px] h-[18px]"
                      aria-hidden="true"
                      >delete</mat-icon
                    >
                  </button>
                }
              </div>
            </article>
          }
        </section>
      }
      }
    </app-admin-shell>
  `,
})
export class AdminSocialReviews {
  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;

  protected readonly channelFilters: readonly {
    readonly key: 'all' | SocialChannel;
    readonly label: string;
  }[] = [
    {key: 'all', label: 'All Channels'},
    {key: 'Instagram', label: 'Instagram'},
    {key: 'X (Twitter)', label: 'X (Twitter)'},
    {key: 'WhatsApp', label: 'WhatsApp'},
    {key: 'Google Reviews', label: 'Google Reviews'},
  ];

  protected readonly selectedChannel = signal<'all' | SocialChannel>('all');
  protected readonly selectedRegion = signal<string>('all');
  protected readonly searchQuery = signal<string>('');
  protected readonly replyingId = signal<string | null>(null);
  protected readonly replyControl = new FormControl('', {nonNullable: true});

  protected readonly filteredReviews = computed(() => {
    const ch = this.selectedChannel();
    const reg = this.selectedRegion();
    const q = this.searchQuery().trim().toLowerCase();
    const scoped = this.store.isOutletScopedManager();
    const staffOutletId = this.store.currentStaffUser()?.outletId ?? '';
    const staffCity = this.store.currentStaffCityLabel().toLowerCase();

    return this.store.reviews().filter((r) => {
      if (scoped) {
        const outletMatch =
          r.outletId === staffOutletId ||
          (!r.outletId && r.region.toLowerCase() === staffCity);
        if (!outletMatch) return false;
      }
      const chMatch =
        ch === 'all' ||
        r.channel === ch ||
        r.postedChannels?.includes(ch) === true;
      const regMatch = reg === 'all' || r.region === reg;
      const qMatch =
        !q ||
        r.author.toLowerCase().includes(q) ||
        r.handle.toLowerCase().includes(q) ||
        r.quote.toLowerCase().includes(q) ||
        r.vehicleAndPart.toLowerCase().includes(q);
      return chMatch && regMatch && qMatch;
    });
  });

  protected onRegionFilter(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedRegion.set(select.value);
  }

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  protected startReply(review: SocialReview): void {
    this.replyingId.set(review.id);
    this.replyControl.setValue(review.reply ?? '');
  }

  protected cancelReply(): void {
    this.replyingId.set(null);
    this.replyControl.setValue('');
  }

  protected saveReply(reviewId: string): void {
    const text = this.replyControl.value.trim();
    if (!text) return;
    this.store.replyToReview(reviewId, text);
    this.cancelReply();
  }
}
