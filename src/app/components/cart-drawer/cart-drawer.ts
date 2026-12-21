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
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-label="Order cart and checkout"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-black/45 dark:bg-black/70 backdrop-blur-[1px] tb-animate-fade"
          (click)="closeDrawer()"
          aria-hidden="true"
        ></div>

        <!-- Drawer panel -->
        <aside
          class="relative z-10 w-full max-w-md h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-l border-light-outline-variant dark:border-dark-outline-variant shadow-xl flex flex-col tb-animate-drawer"
        >
          <!-- Header -->
          <div
            class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm shrink-0"
          >
            <div class="min-w-0">
              <h2
                class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Your Order ({{ store.cartCount() }})
              </h2>
              <p
                class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
              >
                {{ store.currentRegionOption().shortLabel }} ·
                {{ store.currentOutlet().name }}
              </p>
            </div>
            <button
              type="button"
              (click)="closeDrawer()"
              aria-label="Close order drawer"
              class="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              <mat-icon class="text-[20px] w-[20px] h-[20px]" aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>

          <!-- Body -->
          <div class="flex-1 overflow-y-auto px-gutter-lg py-gutter-md">
            @if (store.lastOrder(); as order) {
              <!-- Order Confirmed Receipt -->
              <div
                class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md tb-animate-pop"
              >
                <div class="flex items-center gap-gutter-sm">
                  <span
                    class="w-10 h-10 rounded-full bg-light-success/15 dark:bg-dark-success/20 text-light-success dark:text-dark-success flex items-center justify-center shrink-0"
                  >
                    <mat-icon
                      class="text-[22px] w-[22px] h-[22px]"
                      aria-hidden="true"
                      >check_circle</mat-icon
                    >
                  </span>
                  <div>
                    <h3
                      class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      Order {{ order.orderId }} Confirmed
                    </h3>
                    <p
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      Preparing at {{ order.outletName }}
                    </p>
                  </div>
                </div>

                <div
                  class="flex flex-col gap-gutter-xs border-t border-b border-light-outline-variant dark:border-dark-outline-variant py-gutter-sm text-body-md"
                >
                  <div class="flex justify-between gap-2">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Customer</span
                    >
                    <span
                      class="font-semibold text-light-on-surface dark:text-dark-on-surface truncate"
                      >{{ order.customerName }}</span
                    >
                  </div>
                  <div class="flex justify-between gap-2">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Outlet</span
                    >
                    <span
                      class="text-right text-light-on-surface dark:text-dark-on-surface"
                      >{{ order.outletName }} ({{ order.outletPinCode }})</span
                    >
                  </div>
                  <div class="flex justify-between gap-2">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Fulfillment</span
                    >
                    <span
                      class="text-right font-medium text-light-on-surface dark:text-dark-on-surface"
                    >
                      {{
                        order.fulfillmentOption === 'workshop'
                          ? 'Workshop Fitment'
                          : 'Ship Parts Only'
                      }}
                    </span>
                  </div>
                  @if (order.workshopSlot) {
                    <div class="flex justify-between gap-2">
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Service Slot</span
                      >
                      <span
                        class="text-right text-light-on-surface dark:text-dark-on-surface"
                        >{{ order.workshopSlot }}</span
                      >
                    </div>
                  }
                  <div class="flex justify-between gap-2">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Payment</span
                    >
                    <span
                      class="text-right text-light-on-surface dark:text-dark-on-surface"
                      >{{ order.paymentSummary }}</span
                    >
                  </div>
                  <div class="flex justify-between gap-2">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Tracking ID</span
                    >
                    <span
                      class="font-mono tabular-nums text-light-secondary dark:text-dark-secondary"
                      >{{ order.trackingId }}</span
                    >
                  </div>
                  <div class="flex justify-between">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Items</span
                    >
                    <span
                      class="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface"
                      >{{ order.itemCount }}</span
                    >
                  </div>
                  @if (order.workshopFee > 0) {
                    <div class="flex justify-between">
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Workshop Fitment</span
                      >
                      <span
                        class="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface"
                        >₹{{ store.formatInr(order.workshopFee) }}</span
                      >
                    </div>
                  }
                  <div class="flex justify-between">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Total (incl. GST)</span
                    >
                    <span
                      class="font-mono tabular-nums font-semibold text-light-on-surface dark:text-dark-on-surface"
                      >₹{{ store.formatInr(order.total) }}</span
                    >
                  </div>
                  @if (order.freebieApplied) {
                    <div class="flex justify-between gap-2">
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Bonus Included</span
                      >
                      <span
                        class="font-semibold text-light-secondary dark:text-dark-secondary text-right"
                        >{{ order.freebieApplied }}</span
                      >
                    </div>
                  }
                </div>

                @if (order.sameLocationMatched) {
                  <div
                    class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/50 p-gutter-md flex flex-col gap-gutter-xs"
                  >
                    <span
                      class="font-body text-label-sm text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold"
                    >
                      You're right near this outlet! Connect with your dealer
                    </span>
                    <p
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      Message {{ order.outletName }} directly on social for fast
                      pickup updates or bay fitment photos.
                    </p>
                    <div class="flex flex-wrap gap-gutter-xs pt-1">
                      <button
                        type="button"
                        (click)="
                          copyHandle('IG', order.dealerInstagramHandle)
                        "
                        class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-sm py-1.5 font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface hover:opacity-85 transition-opacity"
                      >
                        {{
                          copiedKey() === 'IG'
                            ? 'Copied!'
                            : 'Instagram · ' + order.dealerInstagramHandle
                        }}
                      </button>
                      <button
                        type="button"
                        (click)="copyHandle('X', order.dealerXHandle)"
                        class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-sm py-1.5 font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface hover:opacity-85 transition-opacity"
                      >
                        {{
                          copiedKey() === 'X'
                            ? 'Copied!'
                            : 'X · ' + order.dealerXHandle
                        }}
                      </button>
                    </div>
                  </div>
                }

                <div class="flex flex-col gap-gutter-xs">
                  <a
                    routerLink="/profile"
                    (click)="continueShopping()"
                    class="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg py-2.5 font-body text-label-lg hover:opacity-90 transition-opacity"
                  >
                    <mat-icon
                      class="text-[18px] w-[18px] h-[18px]"
                      aria-hidden="true"
                      >local_shipping</mat-icon
                    >
                    <span>Track Order in Profile</span>
                  </a>
                  <button
                    type="button"
                    (click)="continueShopping()"
                    class="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-2 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            } @else if (store.cart().length === 0) {
              <!-- Empty Cart -->
              <div
                class="h-full flex flex-col items-center justify-center text-center gap-gutter-md py-gutter-xl"
              >
                <span
                  class="w-14 h-14 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center"
                >
                  <mat-icon
                    class="text-[28px] w-[28px] h-[28px]"
                    aria-hidden="true"
                    >shopping_bag</mat-icon
                  >
                </span>
                <div>
                  <h3
                    class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    Your parts bag is empty
                  </h3>
                  <p
                    class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
                  >
                    Add OEM brake pads, filters, spark plugs, or clutch kits to
                    start an order.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="closeDrawer()"
                  class="rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg py-2.5 font-body text-label-lg hover:opacity-90 transition-opacity"
                >
                  Browse Spare Parts
                </button>
              </div>
            } @else {
              <!-- Cart Items + Outlet Selector + Checkout -->
              <div class="flex flex-col gap-gutter-md">
                <!-- Freebie Status -->
                <div
                  class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 px-gutter-md py-gutter-sm flex items-center gap-gutter-sm"
                >
                  <mat-icon
                    class="text-light-secondary dark:text-dark-secondary text-[19px] w-[19px] h-[19px]"
                    aria-hidden="true"
                    >local_offer</mat-icon
                  >
                  @if (store.qualifiesForFreebie()) {
                    <p
                      class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                    >
                      Unlocked:
                      <strong>{{ store.currentOffer().freebieItem }}</strong>
                    </p>
                  } @else {
                    <p
                      class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    >
                      Add ₹{{ store.formatInr(store.cartRemainingForFreebie()) }}
                      more for free {{ store.currentRegionOption().shortLabel }}
                      bonus.
                    </p>
                  }
                </div>

                <!-- Itemized List -->
                <div class="flex flex-col gap-gutter-sm">
                  @for (item of store.cart(); track item.part.id) {
                    <article
                      class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-sm flex gap-gutter-sm items-center"
                    >
                      <img
                        [src]="item.part.imageUrl"
                        [alt]="item.part.imageAlt"
                        referrerpolicy="no-referrer"
                        class="w-16 h-16 rounded object-cover shrink-0 bg-light-surface-container dark:bg-dark-surface-container-high"
                      />
                      <div class="flex-1 min-w-0">
                        <p
                          class="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                        >
                          {{ item.part.oemCode }}
                        </p>
                        <h3
                          class="font-body text-body-md font-semibold text-light-on-surface dark:text-dark-on-surface truncate"
                        >
                          {{ item.part.name }}
                        </h3>
                        <div
                          class="flex items-center justify-between gap-gutter-xs mt-1"
                        >
                          <span
                            class="font-mono text-label-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                            >₹{{
                              store.formatInr(item.part.price * item.quantity)
                            }}</span
                          >
                          <div class="flex items-center gap-gutter-xs">
                            <button
                              type="button"
                              (click)="
                                store.updateCartQuantity(item.part.id, -1)
                              "
                              [attr.aria-label]="
                                'Decrease quantity of ' + item.part.name
                              "
                              class="w-7 h-7 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                            >
                              <mat-icon
                                class="text-[16px] w-[16px] h-[16px]"
                                aria-hidden="true"
                                >remove</mat-icon
                              >
                            </button>
                            <span
                              class="font-mono text-mono-md tabular-nums w-5 text-center text-light-on-surface dark:text-dark-on-surface"
                              >{{ item.quantity }}</span
                            >
                            <button
                              type="button"
                              (click)="
                                store.updateCartQuantity(item.part.id, 1)
                              "
                              [attr.aria-label]="
                                'Increase quantity of ' + item.part.name
                              "
                              class="w-7 h-7 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                            >
                              <mat-icon
                                class="text-[16px] w-[16px] h-[16px]"
                                aria-hidden="true"
                                >add</mat-icon
                              >
                            </button>
                            <button
                              type="button"
                              (click)="store.removeFromCart(item.part.id)"
                              [attr.aria-label]="'Remove ' + item.part.name"
                              class="w-7 h-7 rounded-md inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                            >
                              <mat-icon
                                class="text-[16px] w-[16px] h-[16px]"
                                aria-hidden="true"
                                >delete</mat-icon
                              >
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  }
                </div>

                <!-- Summary -->
                <div
                  class="border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-md flex flex-col gap-gutter-xs text-body-md"
                >
                  <div class="flex justify-between">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Subtotal</span
                    >
                    <span
                      class="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface"
                      >₹{{ store.formatInr(store.cartSubtotal()) }}</span
                    >
                  </div>
                  <div class="flex justify-between text-label-sm">
                    <span
                      class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Included GST (18%)</span
                    >
                    <span
                      class="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >₹{{ store.formatInr(store.cartGstAmount()) }}</span
                    >
                  </div>
                  @if (fulfillmentOption() === 'workshop') {
                    <div class="flex justify-between text-label-sm">
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Workshop Fitment Service</span
                      >
                      <span
                        class="font-mono tabular-nums text-light-secondary dark:text-dark-secondary"
                        >+₹{{ store.formatInr(workshopFee) }}</span
                      >
                    </div>
                  } @else {
                    <div class="flex justify-between text-label-sm">
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Parts Shipping</span
                      >
                      <span
                        class="font-mono text-light-success dark:text-dark-success"
                        >Free</span
                      >
                    </div>
                  }
                  <div
                    class="flex justify-between items-baseline pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <span
                      class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                      >Total Payable</span
                    >
                    <span
                      class="font-headline text-title-lg tabular-nums text-light-on-surface dark:text-dark-on-surface"
                      >₹{{ store.formatInr(payableTotal()) }}</span
                    >
                  </div>
                </div>

                <!-- Dispatch Outlet Picker -->
                <div
                  class="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs"
                >
                  <label class="flex flex-col gap-1">
                    <span
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Dispatch Outlet ({{
                        store.currentRegionOption().shortLabel
                      }})</span
                    >
                    <select
                      [value]="store.currentOutlet().id"
                      (change)="onOutletChange($event)"
                      class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm"
                    >
                      @for (outlet of store.cityOutlets(); track outlet.id) {
                        <option [value]="outlet.id">
                          {{ outlet.name }} · {{ outlet.pinCode }}
                        </option>
                      }
                    </select>
                  </label>
                </div>

                <!-- Checkout Account Gate -->
                @if (!store.isCustomerLoggedIn()) {
                  <div
                    class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                  >
                    <div class="flex items-start gap-gutter-sm">
                      <mat-icon
                        class="text-light-primary dark:text-dark-primary text-[20px] w-[20px] h-[20px] mt-0.5"
                        aria-hidden="true"
                        >person_add</mat-icon
                      >
                      <div>
                        <p
                          class="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
                        >
                          Quick sign-in required to place your order
                        </p>
                        <p
                          class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
                        >
                          Register once with Google, Facebook, Apple, or email —
                          existing customers can sign right in.
                        </p>
                      </div>
                    </div>
                    <div class="grid grid-cols-2 gap-gutter-xs">
                      <button
                        type="button"
                        (click)="requestAuth('register')"
                        class="rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-sm py-2 font-body text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        Register to Order
                      </button>
                      <button
                        type="button"
                        (click)="requestAuth('login')"
                        class="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-2 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
                      >
                        Existing Login
                      </button>
                    </div>
                  </div>
                } @else {
                  <div
                    class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm"
                  >
                    <div class="flex items-center gap-gutter-sm min-w-0">
                      <span
                        class="w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary font-body text-label-sm font-semibold inline-flex items-center justify-center shrink-0"
                      >
                        {{ store.customerUser()?.avatarInitials }}
                      </span>
                      <div class="min-w-0">
                        <p
                          class="font-body text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate"
                        >
                          {{ store.customerUser()?.name }}
                        </p>
                        <p
                          class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                        >
                          Signed in via {{ store.customerUser()?.provider }}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      (click)="store.logoutCustomer()"
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary whitespace-nowrap"
                    >
                      Switch
                    </button>
                  </div>
                }

                <!-- Checkout Form -->
                <form
                  [formGroup]="checkoutForm"
                  (ngSubmit)="submitOrder()"
                  class="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <!-- Fulfillment Choice: Ship Parts Only vs Workshop Fitment -->
                  <div class="flex flex-col gap-1.5">
                    <p
                      class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      How would you like your order?
                    </p>
                    <div class="grid grid-cols-2 gap-gutter-xs">
                      <button
                        type="button"
                        (click)="setFulfillment('ship')"
                        [class]="
                          fulfillmentOption() === 'ship'
                            ? 'rounded-md border-2 border-light-primary dark:border-dark-primary bg-light-primary/5 dark:bg-dark-primary/10 p-2.5 text-left flex flex-col gap-0.5 transition-colors'
                            : 'rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-2.5 text-left flex flex-col gap-0.5 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors'
                        "
                      >
                        <span
                          class="inline-flex items-center gap-1 text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
                        >
                          <mat-icon
                            class="text-[16px] w-[16px] h-[16px]"
                            aria-hidden="true"
                            >local_shipping</mat-icon
                          >
                          <span>Ship Parts Only</span>
                        </span>
                        <span
                          class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          >Doorstep delivery · Free</span
                        >
                      </button>
                      <button
                        type="button"
                        (click)="setFulfillment('workshop')"
                        [class]="
                          fulfillmentOption() === 'workshop'
                            ? 'rounded-md border-2 border-light-primary dark:border-dark-primary bg-light-primary/5 dark:bg-dark-primary/10 p-2.5 text-left flex flex-col gap-0.5 transition-colors'
                            : 'rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-2.5 text-left flex flex-col gap-0.5 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors'
                        "
                      >
                        <span
                          class="inline-flex items-center gap-1 text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
                        >
                          <mat-icon
                            class="text-[16px] w-[16px] h-[16px]"
                            aria-hidden="true"
                            >car_repair</mat-icon
                          >
                          <span>Workshop Fitment</span>
                        </span>
                        <span
                          class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                          >At outlet bay · +₹{{ workshopFee }}</span
                        >
                      </button>
                    </div>
                  </div>

                  @if (fulfillmentOption() === 'workshop') {
                    <label class="flex flex-col gap-1">
                      <span
                        class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Preferred Workshop Slot at
                        {{ store.currentOutlet().area }}</span
                      >
                      <select
                        formControlName="workshopSlot"
                        class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm"
                      >
                        @for (slot of workshopSlots; track slot) {
                          <option [value]="slot">{{ slot }}</option>
                        }
                      </select>
                    </label>
                  }

                  <p
                    class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface pt-1"
                  >
                    {{
                      fulfillmentOption() === 'workshop'
                        ? 'Booking &amp; Payment Details'
                        : 'Delivery &amp; Payment Details'
                    }}
                  </p>
                  <label class="flex flex-col gap-1">
                    <span
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Full Name</span
                    >
                    <input
                      type="text"
                      formControlName="name"
                      placeholder="e.g. Vikram Rao"
                      class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm"
                    />
                  </label>
                  <div class="grid grid-cols-2 gap-gutter-sm">
                    <label class="flex flex-col gap-1">
                      <span
                        class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Phone</span
                      >
                      <input
                        type="tel"
                        formControlName="phone"
                        placeholder="9876543210"
                        class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm"
                      />
                    </label>
                    <label class="flex flex-col gap-1">
                      <span
                        class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >Delivery PIN Code</span
                      >
                      <input
                        type="text"
                        maxlength="6"
                        formControlName="pinCode"
                        [placeholder]="store.currentOutlet().pinCode"
                        (input)="onPinInput($event)"
                        class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-body-md px-gutter-sm"
                      />
                    </label>
                  </div>

                  <!-- Live PIN & Outlet Social Handle Suggestion -->
                  @if (pinSuggestion(); as match) {
                    @if (
                      match.kind === 'exact-outlet' ||
                      match.kind === 'same-city-prefix'
                    ) {
                      @if (match.matchedOutlet; as outlet) {
                        <div
                          class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/45 border border-light-secondary/25 dark:border-dark-secondary/30 p-gutter-md flex flex-col gap-gutter-xs tb-animate-pop"
                        >
                          <div class="flex items-start gap-gutter-xs">
                            <mat-icon
                              class="text-light-secondary dark:text-dark-secondary text-[18px] w-[18px] h-[18px] mt-0.5"
                              aria-hidden="true"
                              >forum</mat-icon
                            >
                            <div>
                              <p
                                class="font-body text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
                              >
                                Same area detected — connect with your local
                                dealer
                              </p>
                              <p
                                class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
                              >
                                {{ outlet.name }} ({{ outlet.pinCode }}) is
                                right in your PIN zone. Follow or DM their
                                social handle for express pickup &amp; fitment
                                updates.
                              </p>
                            </div>
                          </div>
                          <div class="flex flex-wrap gap-gutter-xs pt-1">
                            <button
                              type="button"
                              (click)="
                                copyHandle('checkout-ig', outlet.instagramHandle)
                              "
                              class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-sm py-1 font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface hover:opacity-85 transition-opacity"
                            >
                              {{
                                copiedKey() === 'checkout-ig'
                                  ? 'Copied!'
                                  : 'IG · ' + outlet.instagramHandle
                              }}
                            </button>
                            <button
                              type="button"
                              (click)="copyHandle('checkout-x', outlet.xHandle)"
                              class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-sm py-1 font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface hover:opacity-85 transition-opacity"
                            >
                              {{
                                copiedKey() === 'checkout-x'
                                  ? 'Copied!'
                                  : 'X · ' + outlet.xHandle
                              }}
                            </button>
                          </div>
                        </div>
                      }
                    } @else if (
                      match.kind === 'other-outlet-same-city' &&
                      match.matchedOutlet
                    ) {
                      <div
                        class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-secondary/40 p-gutter-md flex flex-col gap-gutter-xs tb-animate-pop"
                      >
                        <p
                          class="font-body text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
                        >
                          Closer outlet found: {{ match.matchedOutlet.name }}
                        </p>
                        <p
                          class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          Your PIN matches {{ match.matchedOutlet.area }} ({{
                            match.matchedOutlet.pinCode
                          }}). Switch for faster delivery &amp; connect on
                          {{ match.matchedOutlet.instagramHandle }}.
                        </p>
                        <div class="flex flex-wrap gap-gutter-xs pt-1">
                          <button
                            type="button"
                            (click)="store.setOutlet(match.matchedOutlet.id)"
                            class="rounded-md bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary px-gutter-sm py-1 font-body text-label-sm hover:opacity-90 transition-opacity"
                          >
                            Switch to {{ match.matchedOutlet.area }}
                          </button>
                          <button
                            type="button"
                            (click)="
                              copyHandle(
                                'closer-ig',
                                match.matchedOutlet.instagramHandle
                              )
                            "
                            class="rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1 font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface"
                          >
                            {{
                              copiedKey() === 'closer-ig'
                                ? 'Copied!'
                                : match.matchedOutlet.instagramHandle
                            }}
                          </button>
                        </div>
                      </div>
                    } @else if (
                      match.kind === 'other-city' && match.matchedOutlet
                    ) {
                      <div
                        class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-sm"
                      >
                        <span
                          class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          That PIN is closer to
                          {{ match.matchedOutlet.name }}.
                        </span>
                        <button
                          type="button"
                          (click)="store.setOutlet(match.matchedOutlet.id)"
                          class="font-body text-label-sm font-semibold text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
                        >
                          Switch
                        </button>
                      </div>
                    }
                  }

                  <label class="flex flex-col gap-1">
                    <span
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >{{
                        fulfillmentOption() === 'workshop'
                          ? 'Vehicle Number / Fitment Notes (Optional)'
                          : 'Delivery Address'
                      }}</span
                    >
                    <input
                      type="text"
                      formControlName="address"
                      [placeholder]="
                        fulfillmentOption() === 'workshop'
                          ? 'e.g. KA-01-MJ-4821 · Check brake rotors too'
                          : '12th Main, near metro station'
                      "
                      class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm"
                    />
                  </label>

                  <!-- Payment Method Options: UPI, Card Payment, COD -->
                  <div class="flex flex-col gap-2 pt-1">
                    <span
                      class="font-body text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
                      >Payment Method</span
                    >
                    <div class="grid grid-cols-3 gap-gutter-xs">
                      @for (method of paymentOptions; track method.key) {
                        <button
                          type="button"
                          (click)="setPaymentMethod(method.key)"
                          [class]="
                            paymentMethod() === method.key
                              ? 'rounded-md border-2 border-light-primary dark:border-dark-primary bg-light-primary/5 dark:bg-dark-primary/10 px-2 py-2 flex flex-col items-center gap-1 text-center transition-colors'
                              : 'rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2 py-2 flex flex-col items-center gap-1 text-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors'
                          "
                        >
                          <mat-icon
                            class="text-[18px] w-[18px] h-[18px] text-light-on-surface dark:text-dark-on-surface"
                            aria-hidden="true"
                            >{{ method.icon }}</mat-icon
                          >
                          <span
                            class="text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                            >{{ method.label }}</span
                          >
                        </button>
                      }
                    </div>

                    @if (paymentMethod() === 'UPI') {
                      <label class="flex flex-col gap-1">
                        <span
                          class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          >UPI ID</span
                        >
                        <input
                          type="text"
                          formControlName="upiId"
                          placeholder="yourname@okicici"
                          class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-body-md px-gutter-sm"
                        />
                      </label>
                    } @else if (paymentMethod() === 'Card') {
                      <div class="grid grid-cols-3 gap-gutter-xs">
                        <label class="col-span-2 flex flex-col gap-1">
                          <span
                            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            >Cardholder Name</span
                          >
                          <input
                            type="text"
                            formControlName="cardHolder"
                            placeholder="Arjun Mehta"
                            class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm"
                          />
                        </label>
                        <label class="flex flex-col gap-1">
                          <span
                            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            >Last 4</span
                          >
                          <input
                            type="text"
                            maxlength="4"
                            formControlName="cardLast4"
                            placeholder="4242"
                            class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-body-md px-gutter-sm"
                          />
                        </label>
                      </div>
                      <p
                        class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        Demo checkout — enter only the last 4 digits, no real
                        card number needed.
                      </p>
                    } @else {
                      <p
                        class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        Pay by cash or QR scan when your
                        {{
                          fulfillmentOption() === 'workshop'
                            ? 'fitment completes at the workshop'
                            : 'parts are delivered'
                        }}.
                      </p>
                    }
                  </div>

                  @if (showError()) {
                    <p
                      class="font-body text-label-sm text-light-error dark:text-dark-error"
                    >
                      {{ validationMessage() }}
                    </p>
                  }
                  <button
                    type="submit"
                    class="w-full h-11 inline-flex items-center justify-center gap-gutter-sm rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg hover:opacity-90 transition-opacity font-body text-label-lg mt-1"
                  >
                    <mat-icon
                      class="text-[18px] w-[18px] h-[18px]"
                      aria-hidden="true"
                      >{{
                        store.isCustomerLoggedIn()
                          ? 'check_circle'
                          : 'login'
                      }}</mat-icon
                    >
                    <span class="tabular-nums">
                      @if (store.isCustomerLoggedIn()) {
                        Place Order · ₹{{ store.formatInr(payableTotal()) }}
                      } @else {
                        Sign In &amp; Place Order · ₹{{
                          store.formatInr(payableTotal())
                        }}
                      }
                    </span>
                  </button>
                </form>
              </div>
            }
          </div>
        </aside>
      </div>
    }
  `,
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
