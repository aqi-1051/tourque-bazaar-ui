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
import {
  CustomerAuthModal,
  CustomerAuthMode,
} from '../../components/customer-auth-modal/customer-auth-modal';
import {
  CustomerOrder,
  SHIPMENT_STEPS,
  SocialChannel,
  WORKSHOP_STEPS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

type ProfileTab = 'orders' | 'support' | 'security';
type OrderWindow = '30d' | 'all';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink, CustomerAuthModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile.html',
})
export class Profile {
  protected readonly store = inject(TorqueStore);

  protected readonly activeTab = signal<ProfileTab>('orders');
  protected readonly orderWindow = signal<OrderWindow>('30d');
  protected readonly selectedTrackedId = signal<string | null>(null);
  protected readonly feedbackOrderId = signal<string | null>(null);
  protected readonly feedbackRating = signal(5);
  protected readonly feedbackError = signal(false);
  protected readonly issueOrderId = signal<string | null>(null);
  protected readonly issueError = signal(false);
  protected readonly copiedKey = signal<string | null>(null);

  protected readonly authModalOpen = signal(false);
  protected readonly authModalMode = signal<CustomerAuthMode>('login');

  protected readonly showPasswords = signal(false);
  protected readonly passwordError = signal('');
  protected readonly passwordSuccess = signal(false);

  protected readonly starOptions = [1, 2, 3, 4, 5] as const;
  protected readonly issueCategories = [
    'Delayed delivery',
    'Damaged box or part',
    'Wrong item received',
    'Workshop slot reschedule',
    'Billing or GST question',
  ] as const;

  private readonly nowRef = signal(Date.now());

  protected readonly last30DaysOrders = computed(() => {
    const cutoff = this.nowRef() - THIRTY_DAYS_MS;
    return this.store
      .currentCustomerOrders()
      .filter((o) => o.placedAt >= cutoff);
  });

  protected readonly displayedOrders = computed(() =>
    this.orderWindow() === '30d'
      ? this.last30DaysOrders()
      : this.store.currentCustomerOrders(),
  );

  protected readonly activeShipmentCount = computed(
    () =>
      this.store
        .currentCustomerOrders()
        .filter((o) => o.status !== 'Delivered').length,
  );

  protected readonly last30DaysSpend = computed(() =>
    this.last30DaysOrders().reduce((sum, o) => sum + o.total, 0),
  );

  protected readonly trackedOrder = computed<CustomerOrder | null>(() => {
    const all = this.store.currentCustomerOrders();
    if (all.length === 0) return null;
    const chosenId = this.selectedTrackedId();
    if (chosenId) {
      const found = all.find((o) => o.id === chosenId);
      if (found) return found;
    }
    return all.find((o) => o.status !== 'Delivered') ?? all[0];
  });

  protected readonly reportedIssues = computed(() =>
    this.store
      .currentCustomerOrders()
      .filter((o) => o.issueTicket !== undefined)
      .map((o) => ({orderId: o.id, ticket: o.issueTicket!})),
  );

  protected readonly feedbackForm = new FormGroup({
    comment: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5)],
    }),
    channel: new FormControl<SocialChannel>('Instagram', {nonNullable: true}),
  });

  protected readonly issueForm = new FormGroup({
    category: new FormControl<string>('Delayed delivery', {nonNullable: true}),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5)],
    }),
    requestCallback: new FormControl(true, {nonNullable: true}),
  });

  protected readonly passwordForm = new FormGroup({
    currentPassword: new FormControl('', {nonNullable: true}),
    newPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected tabClass(active: boolean): string {
    return active
      ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap transition-colors'
      : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap transition-colors';
  }

  protected getStepsForOrder(order: CustomerOrder): readonly string[] {
    return order.fulfillmentOption === 'workshop'
      ? WORKSHOP_STEPS
      : SHIPMENT_STEPS;
  }

  protected getStatusIndex(status: CustomerOrder['status']): number {
    return SHIPMENT_STEPS.indexOf(status);
  }

  protected formatOrderDate(timestamp: number): string {
    const diffDays = Math.floor(
      (this.nowRef() - timestamp) / (24 * 60 * 60 * 1000),
    );
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays} days ago`;
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  protected openAuth(mode: CustomerAuthMode): void {
    this.authModalMode.set(mode);
    this.authModalOpen.set(true);
  }

  protected signOut(): void {
    this.store.logoutCustomer();
  }

  protected selectTrackedOrder(orderId: string): void {
    this.selectedTrackedId.set(orderId);
    if (typeof window !== 'undefined') {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }

  protected toggleFeedbackComposer(orderId: string): void {
    this.issueOrderId.set(null);
    this.feedbackError.set(false);
    this.feedbackRating.set(5);
    this.feedbackForm.reset({comment: '', channel: 'Instagram'});
    this.feedbackOrderId.update((curr) => (curr === orderId ? null : orderId));
  }

  protected submitOrderFeedback(orderId: string): void {
    if (this.feedbackForm.invalid) {
      this.feedbackError.set(true);
      return;
    }
    this.feedbackError.set(false);
    const {comment, channel} = this.feedbackForm.getRawValue();
    this.store.postOrderFeedback(orderId, this.feedbackRating(), channel, comment);
    this.feedbackOrderId.set(null);
    this.feedbackForm.reset({comment: '', channel: 'Instagram'});
  }

  protected toggleIssuePanel(orderId: string): void {
    this.feedbackOrderId.set(null);
    this.issueError.set(false);
    this.issueForm.reset({
      category: 'Delayed delivery',
      message: '',
      requestCallback: true,
    });
    this.issueOrderId.update((curr) => (curr === orderId ? null : orderId));
  }

  protected openIssueForOrder(orderId: string): void {
    this.activeTab.set('orders');
    this.issueOrderId.set(orderId);
    this.issueError.set(false);
  }

  protected submitDeliveryIssue(orderId: string): void {
    if (this.issueForm.invalid) {
      this.issueError.set(true);
      return;
    }
    this.issueError.set(false);
    const {category, message, requestCallback} = this.issueForm.getRawValue();
    this.store.reportDeliveryIssue(orderId, category, message, requestCallback);
    this.issueOrderId.set(null);
    this.issueForm.reset({
      category: 'Delayed delivery',
      message: '',
      requestCallback: true,
    });
  }

  protected copyText(key: string, value: string): void {
    this.copiedKey.set(key);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {
        // Ignore clipboard errors in restricted frames
      });
    }
    setTimeout(() => {
      if (this.copiedKey() === key) {
        this.copiedKey.set(null);
      }
    }, 1500);
  }

  protected toggleShowPasswords(): void {
    this.showPasswords.update((v) => !v);
  }

  protected submitPasswordReset(): void {
    this.passwordSuccess.set(false);
    this.passwordError.set('');
    const {currentPassword, newPassword, confirmPassword} =
      this.passwordForm.getRawValue();
    if (newPassword.trim().length < 6) {
      this.passwordError.set('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      this.passwordError.set('New password and confirmation do not match.');
      return;
    }
    const res = this.store.resetCustomerPassword(currentPassword, newPassword);
    if (!res.ok) {
      this.passwordError.set(res.message);
      return;
    }
    this.passwordSuccess.set(true);
    this.passwordForm.reset();
  }
}
