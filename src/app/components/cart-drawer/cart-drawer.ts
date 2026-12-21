import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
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
  FulfillmentOption,
  PaymentMethod,
  WORKSHOP_FITMENT_FEE,
  WORKSHOP_TIME_SLOTS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-cart-drawer',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  templateUrl: './cart-drawer.html',
})
export class CartDrawer {
  readonly open = input.required<boolean>();
  readonly closed = output<void>();
  readonly authRequested = output<'register' | 'login'>();

  protected readonly store = inject(TorqueStore);
  protected readonly workshopFee = WORKSHOP_FITMENT_FEE;
  protected readonly workshopSlots = WORKSHOP_TIME_SLOTS;
  protected readonly paymentOptions: readonly {
    readonly key: PaymentMethod;
    readonly label: string;
    readonly icon: string;
  }[] = [
    {key: 'UPI', label: 'UPI', icon: 'qr_code_2'},
    {key: 'Card', label: 'Card Pay', icon: 'credit_card'},
    {key: 'COD', label: 'COD', icon: 'payments'},
  ];

  protected readonly fulfillmentOption = signal<FulfillmentOption>('ship');
  protected readonly paymentMethod = signal<PaymentMethod>('UPI');
  protected readonly showError = signal(false);
  protected readonly validationMessage = signal(
    'Please enter your name and delivery address to confirm.',
  );
  protected readonly pinCodeValue = signal('');
  protected readonly copiedKey = signal<string | null>(null);

  protected readonly pinSuggestion = computed(() =>
    this.store.matchPinWithLocation(this.pinCodeValue()),
  );

  protected readonly payableTotal = computed(
    () =>
      this.store.cartSubtotal() +
      (this.fulfillmentOption() === 'workshop' ? WORKSHOP_FITMENT_FEE : 0),
  );

  protected readonly checkoutForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    phone: new FormControl('', {nonNullable: true}),
    pinCode: new FormControl('', {nonNullable: true}),
    address: new FormControl('', {nonNullable: true}),
    workshopSlot: new FormControl(WORKSHOP_TIME_SLOTS[0], {nonNullable: true}),
    upiId: new FormControl('', {nonNullable: true}),
    cardHolder: new FormControl('', {nonNullable: true}),
    cardLast4: new FormControl('', {nonNullable: true}),
  });

  constructor() {
    effect(() => {
      const user = this.store.customerUser();
      if (user) {
        if (!this.checkoutForm.controls.name.value) {
          this.checkoutForm.controls.name.setValue(user.name);
        }
        if (!this.checkoutForm.controls.phone.value && user.phone) {
          this.checkoutForm.controls.phone.setValue(user.phone);
        }
      }
    });
  }

  protected setFulfillment(mode: FulfillmentOption): void {
    this.fulfillmentOption.set(mode);
    this.showError.set(false);
  }

  protected setPaymentMethod(method: PaymentMethod): void {
    this.paymentMethod.set(method);
    this.showError.set(false);
  }

  protected onEscape(): void {
    if (this.open()) {
      this.closeDrawer();
    }
  }

  protected onOutletChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setOutlet(select.value);
  }

  protected onPinInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.pinCodeValue.set(input.value);
  }

  protected copyHandle(key: string, value: string): void {
    this.copiedKey.set(key);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {
        // Ignore restricted clipboard errors
      });
    }
    setTimeout(() => {
      if (this.copiedKey() === key) {
        this.copiedKey.set(null);
      }
    }, 1500);
  }

  protected requestAuth(mode: 'register' | 'login'): void {
    this.authRequested.emit(mode);
  }

  protected closeDrawer(): void {
    this.showError.set(false);
    this.closed.emit();
  }

  protected continueShopping(): void {
    this.store.clearLastOrder();
    this.closeDrawer();
  }

  protected submitOrder(): void {
    if (!this.store.isCustomerLoggedIn()) {
      this.authRequested.emit('register');
      return;
    }
    const raw = this.checkoutForm.getRawValue();
    if (!raw.name.trim()) {
      this.validationMessage.set('Please enter your full name to continue.');
      this.showError.set(true);
      return;
    }
    if (this.fulfillmentOption() === 'ship' && !raw.address.trim()) {
      this.validationMessage.set(
        'Please enter your delivery address or choose Workshop Fitment.',
      );
      this.showError.set(true);
      return;
    }
    const method = this.paymentMethod();
    if (method === 'UPI' && raw.upiId.trim() && !raw.upiId.includes('@')) {
      this.validationMessage.set('Enter a valid UPI ID (e.g. name@okicici).');
      this.showError.set(true);
      return;
    }

    let paymentSummary = 'Cash on Delivery';
    if (method === 'UPI') {
      paymentSummary = raw.upiId.trim()
        ? `UPI · ${raw.upiId.trim()}`
        : 'UPI Instant Pay';
    } else if (method === 'Card') {
      const digits = raw.cardLast4.replace(/\D/g, '').slice(-4);
      paymentSummary = digits ? `Card · ending ${digits}` : 'Card Payment';
    }

    this.showError.set(false);
    this.store.placeOrder(raw.name, raw.pinCode, {
      address: raw.address,
      paymentMethod: method,
      paymentSummary,
      fulfillmentOption: this.fulfillmentOption(),
      workshopSlot:
        this.fulfillmentOption() === 'workshop' ? raw.workshopSlot : undefined,
    });
    this.pinCodeValue.set('');
    this.fulfillmentOption.set('ship');
    this.paymentMethod.set('UPI');
    this.checkoutForm.reset({
      name: this.store.customerUser()?.name ?? '',
      phone: this.store.customerUser()?.phone ?? '',
      pinCode: '',
      address: '',
      workshopSlot: WORKSHOP_TIME_SLOTS[0],
      upiId: '',
      cardHolder: '',
      cardLast4: '',
    });
  }
}
