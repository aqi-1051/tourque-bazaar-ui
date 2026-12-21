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
  templateUrl: './admin-social-reviews.html',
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
