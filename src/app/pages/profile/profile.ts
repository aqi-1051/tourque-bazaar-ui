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
  template: `
    <div
      class="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface"
    >
      <!-- Header -->
      <header
        class="sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div
          class="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-4"
        >
          <a
            routerLink="/"
            class="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap"
          >
            <span
              class="w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0"
            >
              <mat-icon class="text-[18px] w-[18px] h-[18px]" aria-hidden="true"
                >settings_suggest</mat-icon
              >
            </span>
            <span
              class="font-headline text-[19px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface"
              >TorqueBazaar</span
            >
          </a>

          <div class="flex items-center gap-2 shrink-0">
            <a
              routerLink="/"
              class="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-sm font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
            >
              <mat-icon class="text-[17px] w-[17px] h-[17px]" aria-hidden="true"
                >storefront</mat-icon
              >
              <span class="hidden sm:inline">Storefront</span>
            </a>

            <button
              type="button"
              (click)="store.toggleTheme()"
              aria-label="Toggle light or dark theme"
              class="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
            >
              <mat-icon class="text-[18px] w-[18px] h-[18px]" aria-hidden="true">{{
                store.isDark() ? 'light_mode' : 'dark_mode'
              }}</mat-icon>
            </button>

            @if (store.isCustomerLoggedIn()) {
              <button
                type="button"
                (click)="signOut()"
                class="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-sm font-medium text-light-error dark:text-dark-error hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
              >
                <mat-icon class="text-[17px] w-[17px] h-[17px]" aria-hidden="true"
                  >logout</mat-icon
                >
                <span class="hidden sm:inline">Sign Out</span>
              </button>
            }
          </div>
        </div>
      </header>

      <main
        class="flex-1 w-full max-w-6xl mx-auto px-gutter-md md:px-gutter-lg py-8 md:py-10"
      >
        @if (!store.customerUser()) {
          <!-- Signed-out prompt -->
          <section
            class="max-w-md mx-auto my-8 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-4 shadow-sm"
          >
            <span
              class="w-14 h-14 rounded-full bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 text-light-secondary dark:text-dark-secondary flex items-center justify-center"
            >
              <mat-icon class="text-[28px] w-[28px] h-[28px]" aria-hidden="true"
                >account_circle</mat-icon
              >
            </span>
            <h1 class="font-headline text-2xl font-bold">
              Sign in to view your profile
            </h1>
            <p
              class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed"
            >
              Track your shipments, review your order history, reset your
              password, post feedback, or connect directly with your local
              dealer.
            </p>
            <div class="flex flex-wrap justify-center gap-2 pt-2 w-full">
              <button
                type="button"
                (click)="openAuth('login')"
                class="flex-1 min-w-[140px] h-10 inline-flex items-center justify-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                <mat-icon class="text-[17px] w-[17px] h-[17px]" aria-hidden="true"
                  >login</mat-icon
                >
                <span>Sign In</span>
              </button>
              <button
                type="button"
                (click)="openAuth('register')"
                class="flex-1 min-w-[140px] h-10 inline-flex items-center justify-center gap-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-4 text-sm font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
              >
                <mat-icon class="text-[17px] w-[17px] h-[17px]" aria-hidden="true"
                  >person_add</mat-icon
                >
                <span>Create Account</span>
              </button>
            </div>
          </section>
        } @else {
          @let user = store.customerUser()!;

          <!-- Customer Hero Card -->
          <section
            class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6"
          >
            <div class="flex items-center gap-4 min-w-0">
              <span
                class="w-14 h-14 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary font-headline text-xl font-bold flex items-center justify-center shrink-0"
              >
                {{ user.avatarInitials }}
              </span>
              <div class="min-w-0">
                <h1
                  class="font-headline text-2xl font-bold tracking-tight truncate"
                >
                  {{ user.name }}
                </h1>
                <p
                  class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                >
                  {{ user.email }}
                  @if (user.phone) {
                    · {{ user.phone }}
                  }
                </p>
                <p
                  class="text-xs text-light-secondary dark:text-dark-secondary font-medium mt-0.5"
                >
                  Signed in via {{ user.provider }}
                </p>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4 md:gap-6 shrink-0">
              <div>
                <p
                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Active
                </p>
                <p class="font-mono text-xl font-semibold tabular-nums">
                  {{ activeShipmentCount() }}
                </p>
              </div>
              <div>
                <p
                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Last 30 Days
                </p>
                <p class="font-mono text-xl font-semibold tabular-nums">
                  {{ last30DaysOrders().length }}
                </p>
              </div>
              <div>
                <p
                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  30-Day Spend
                </p>
                <p class="font-mono text-xl font-semibold tabular-nums">
                  ₹{{ store.formatInr(last30DaysSpend()) }}
                </p>
              </div>
            </div>
          </section>

          <!-- Navigation Tabs -->
          <div
            class="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container w-full sm:w-fit mb-6 overflow-x-auto"
            role="tablist"
            aria-label="Profile sections"
          >
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'orders'"
              (click)="activeTab.set('orders')"
              [class]="tabClass(activeTab() === 'orders')"
            >
              <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
                >local_shipping</mat-icon
              >
              <span>Orders &amp; Tracking</span>
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'support'"
              (click)="activeTab.set('support')"
              [class]="tabClass(activeTab() === 'support')"
            >
              <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
                >support_agent</mat-icon
              >
              <span>Dealer Support</span>
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'security'"
              (click)="activeTab.set('security')"
              [class]="tabClass(activeTab() === 'security')"
            >
              <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
                >lock_reset</mat-icon
              >
              <span>Reset Password</span>
            </button>
          </div>

          <!-- TAB 1: ORDERS & TRACKING -->
          @if (activeTab() === 'orders') {
            <div class="flex flex-col gap-6">
              <!-- Live Shipment Tracker Card -->
              @if (trackedOrder(); as current) {
                <section
                  class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-secondary/35 dark:border-dark-secondary/40 p-6 flex flex-col gap-5"
                >
                  <div
                    class="flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div>
                      <p
                        class="inline-flex items-center gap-1.5 text-xs font-semibold text-light-secondary dark:text-dark-secondary"
                      >
                        <mat-icon
                          class="text-[16px] w-[16px] h-[16px]"
                          aria-hidden="true"
                          >{{
                            current.fulfillmentOption === 'workshop'
                              ? 'car_repair'
                              : 'local_shipping'
                          }}</mat-icon
                        >
                        <span>
                          {{
                            current.fulfillmentOption === 'workshop'
                              ? 'Workshop Fitment Tracker'
                              : 'Current Shipment Tracker'
                          }}
                        </span>
                      </p>
                      <h2 class="font-headline text-xl font-bold mt-1">
                        Order {{ current.id }} · {{ current.status }}
                      </h2>
                      <p
                        class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
                      >
                        {{ current.etaLabel }} · {{ current.carrierLabel }}
                      </p>
                    </div>

                    <div
                      class="flex flex-col sm:items-end gap-1 text-xs shrink-0"
                    >
                      <span
                        class="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface"
                        >{{ current.trackingId }}</span
                      >
                      <span
                        class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >{{ current.outletName }} ({{
                          current.outletPinCode
                        }})</span
                      >
                      <button
                        type="button"
                        (click)="openIssueForOrder(current.id)"
                        class="mt-1 inline-flex items-center gap-1 font-semibold text-light-primary dark:text-dark-primary hover:underline"
                      >
                        <mat-icon
                          class="text-[15px] w-[15px] h-[15px]"
                          aria-hidden="true"
                          >support_agent</mat-icon
                        >
                        <span>Delivery issue? Connect to dealer</span>
                      </button>
                    </div>
                  </div>

                  <!-- 5-Step Tracker -->
                  <div class="grid grid-cols-5 gap-2">
                    @for (
                      step of getStepsForOrder(current);
                      track step;
                      let idx = $index
                    ) {
                      <div class="flex flex-col gap-2">
                        <div
                          [class]="
                            idx <= getStatusIndex(current.status)
                              ? 'h-2 rounded-full bg-light-secondary dark:bg-dark-secondary transition-colors'
                              : 'h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high transition-colors'
                          "
                        ></div>
                        <span
                          [class]="
                            idx <= getStatusIndex(current.status)
                              ? 'text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface leading-tight'
                              : 'text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight'
                          "
                        >
                          {{ step }}
                        </span>
                      </div>
                    }
                  </div>
                </section>
              }

              <!-- Order History Header & Filter -->
              <section class="flex flex-col gap-4">
                <div
                  class="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h2 class="font-headline text-xl font-bold">
                      Order History
                    </h2>
                    <p
                      class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      @if (orderWindow() === '30d') {
                        Showing orders from the last 30 days by default.
                      } @else {
                        Showing all orders on this account.
                      }
                    </p>
                  </div>

                  <div
                    class="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container w-fit"
                  >
                    <button
                      type="button"
                      (click)="orderWindow.set('30d')"
                      [class]="
                        orderWindow() === '30d'
                          ? 'px-3 py-1.5 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap'
                          : 'px-3 py-1.5 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap'
                      "
                    >
                      Last 30 Days ({{ last30DaysOrders().length }})
                    </button>
                    <button
                      type="button"
                      (click)="orderWindow.set('all')"
                      [class]="
                        orderWindow() === 'all'
                          ? 'px-3 py-1.5 rounded text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm whitespace-nowrap'
                          : 'px-3 py-1.5 rounded text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap'
                      "
                    >
                      All Orders ({{ store.currentCustomerOrders().length }})
                    </button>
                  </div>
                </div>

                @if (displayedOrders().length === 0) {
                  <div
                    class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-10 text-center flex flex-col items-center gap-3"
                  >
                    <mat-icon
                      class="text-[32px] w-[32px] h-[32px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      aria-hidden="true"
                      >inventory_2</mat-icon
                    >
                    <p class="font-headline text-lg font-semibold">
                      No orders in this window
                    </p>
                    <p
                      class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm"
                    >
                      Switch to All Orders or browse OEM spare parts to place
                      your next order.
                    </p>
                    <a
                      routerLink="/"
                      class="mt-1 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-5 py-2 text-sm font-semibold"
                    >
                      Browse Parts
                    </a>
                  </div>
                } @else {
                  <div class="flex flex-col gap-4">
                    @for (order of displayedOrders(); track order.id) {
                      <article
                        class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
                      >
                        <!-- Order Top Bar -->
                        <div
                          class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant"
                        >
                          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span class="font-mono text-sm font-semibold">{{
                              order.id
                            }}</span>
                            <span
                              class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                              >{{ formatOrderDate(order.placedAt) }}</span
                            >
                            <span
                              [class]="
                                order.status === 'Delivered'
                                  ? 'px-2 py-0.5 rounded bg-light-success/15 dark:bg-dark-success/20 text-light-success dark:text-dark-success text-xs font-semibold'
                                  : 'px-2 py-0.5 rounded bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 text-light-secondary dark:text-dark-secondary text-xs font-semibold'
                              "
                            >
                              {{ order.status }}
                            </span>
                            <span
                              class="px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            >
                              {{
                                order.fulfillmentOption === 'workshop'
                                  ? 'Workshop Fitment'
                                  : 'Ship Parts Only'
                              }}
                            </span>
                          </div>
                          <span
                            class="font-mono text-base font-semibold tabular-nums"
                            >₹{{ store.formatInr(order.total) }}</span
                          >
                        </div>

                        <!-- Line Items -->
                        <div class="flex flex-col gap-2">
                          @for (item of order.items; track item.partId) {
                            <div class="flex items-center gap-3">
                              <img
                                [src]="item.imageUrl"
                                [alt]="item.name"
                                referrerpolicy="no-referrer"
                                class="w-12 h-12 rounded object-cover bg-light-surface-container dark:bg-dark-surface-container shrink-0"
                              />
                              <div class="flex-1 min-w-0">
                                <p class="text-sm font-medium truncate">
                                  {{ item.name }}
                                </p>
                                <p
                                  class="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                                >
                                  {{ item.oemCode }} · Qty {{ item.quantity }} ·
                                  ₹{{ store.formatInr(item.price) }}
                                </p>
                              </div>
                            </div>
                          }
                        </div>

                        <!-- Meta Row -->
                        <div
                          class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
                        >
                          <div>
                            <span class="font-medium text-light-on-surface dark:text-dark-on-surface"
                              >Payment:</span
                            >
                            {{ order.paymentSummary }}
                          </div>
                          <div>
                            <span class="font-medium text-light-on-surface dark:text-dark-on-surface"
                              >Outlet:</span
                            >
                            {{ order.outletName }} ({{ order.outletPinCode }})
                          </div>
                          <div>
                            <span class="font-medium text-light-on-surface dark:text-dark-on-surface"
                              >Tracking:</span
                            >
                            <span class="font-mono">{{ order.trackingId }}</span>
                          </div>
                        </div>

                        <!-- Posted Feedback Preview -->
                        @if (order.feedback; as fb) {
                          <div
                            class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container px-4 py-3 text-xs flex flex-col gap-1"
                          >
                            <div class="flex items-center justify-between gap-2">
                              <span
                                class="font-semibold text-light-secondary dark:text-dark-secondary"
                              >
                                Your Shipment Review · {{ fb.rating }}.0 ★ via
                                {{ fb.channel }}
                              </span>
                            </div>
                            <p
                              class="text-light-on-surface dark:text-dark-on-surface"
                            >
                              "{{ fb.comment }}"
                            </p>
                          </div>
                        }

                        <!-- Existing Issue Ticket Preview -->
                        @if (order.issueTicket; as ticket) {
                          <div
                            class="rounded-md bg-light-error-container/40 dark:bg-dark-error-container/30 px-4 py-3 text-xs flex flex-col gap-1"
                          >
                            <div class="flex items-center justify-between gap-2">
                              <span
                                class="font-semibold text-light-error dark:text-dark-error"
                              >
                                Dealer Ticket {{ ticket.id }} ·
                                {{ ticket.category }}
                              </span>
                              <span class="font-medium">{{
                                ticket.status
                              }}</span>
                            </div>
                            <p>{{ ticket.message }}</p>
                          </div>
                        }

                        <!-- Order Actions -->
                        <div class="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            (click)="selectTrackedOrder(order.id)"
                            class="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
                          >
                            <mat-icon
                              class="text-[15px] w-[15px] h-[15px]"
                              aria-hidden="true"
                              >track_changes</mat-icon
                            >
                            <span>Track Shipment</span>
                          </button>

                          @if (!order.feedback) {
                            <button
                              type="button"
                              (click)="toggleFeedbackComposer(order.id)"
                              class="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 text-light-secondary dark:text-dark-secondary text-xs font-semibold hover:opacity-90 transition-opacity"
                            >
                              <mat-icon
                                class="text-[15px] w-[15px] h-[15px]"
                                aria-hidden="true"
                                >rate_review</mat-icon
                              >
                              <span>Post Feedback &amp; Review</span>
                            </button>
                          }

                          <button
                            type="button"
                            (click)="toggleIssuePanel(order.id)"
                            class="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-light-primary/35 dark:border-dark-primary/40 text-light-primary dark:text-dark-primary text-xs font-semibold hover:bg-light-primary/5 transition-colors"
                          >
                            <mat-icon
                              class="text-[15px] w-[15px] h-[15px]"
                              aria-hidden="true"
                              >support_agent</mat-icon
                            >
                            <span>Connect to Dealer</span>
                          </button>
                        </div>

                        <!-- Inline Feedback Composer -->
                        @if (feedbackOrderId() === order.id) {
                          <form
                            [formGroup]="feedbackForm"
                            (ngSubmit)="submitOrderFeedback(order.id)"
                            class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3 tb-animate-pop"
                          >
                            <div class="flex items-center justify-between gap-2">
                              <p class="text-sm font-semibold">
                                Rate &amp; review shipment {{ order.id }}
                              </p>
                              <button
                                type="button"
                                (click)="feedbackOrderId.set(null)"
                                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                              >
                                Cancel
                              </button>
                            </div>

                            <div class="flex flex-wrap items-center gap-2">
                              <span
                                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                                >Rating:</span
                              >
                              @for (star of starOptions; track star) {
                                <button
                                  type="button"
                                  (click)="feedbackRating.set(star)"
                                  [class]="
                                    star <= feedbackRating()
                                      ? 'px-2 py-1 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-xs font-semibold'
                                      : 'px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-xs'
                                  "
                                >
                                  {{ star }} ★
                                </button>
                              }
                            </div>

                            <textarea
                              rows="3"
                              formControlName="comment"
                              placeholder="Share how packaging, delivery speed, or workshop fitment went..."
                              class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm p-3"
                            ></textarea>

                            <div
                              class="flex flex-wrap items-center justify-between gap-2"
                            >
                              <select
                                formControlName="channel"
                                aria-label="Choose social channel"
                                class="h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium px-3"
                              >
                                <option value="Instagram">Instagram</option>
                                <option value="X (Twitter)">X (Twitter)</option>
                                <option value="WhatsApp">WhatsApp</option>
                                <option value="Google Reviews">Google Reviews</option>
                              </select>
                              <button
                                type="submit"
                                class="h-9 inline-flex items-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 text-xs font-semibold hover:opacity-90 transition-opacity"
                              >
                                <mat-icon
                                  class="text-[15px] w-[15px] h-[15px]"
                                  aria-hidden="true"
                                  >send</mat-icon
                                >
                                <span>Publish Review</span>
                              </button>
                            </div>
                            @if (feedbackError()) {
                              <p
                                class="text-xs text-light-error dark:text-dark-error"
                              >
                                Please write at least 5 characters for your
                                review.
                              </p>
                            }
                          </form>
                        }

                        <!-- Inline Connect to Dealer / Report Delivery Issue -->
                        @if (issueOrderId() === order.id) {
                          @let outlet = store.getOutletById(order.outletId);
                          <div
                            class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-primary/30 dark:border-dark-primary/30 p-4 flex flex-col gap-4 tb-animate-pop"
                          >
                            <div class="flex items-start justify-between gap-2">
                              <div>
                                <p class="text-sm font-semibold">
                                  Connect with {{ outlet.name }}
                                </p>
                                <p
                                  class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5"
                                >
                                  {{ outlet.address }} · {{ outlet.hours }}
                                </p>
                              </div>
                              <button
                                type="button"
                                (click)="issueOrderId.set(null)"
                                class="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                              >
                                Close
                              </button>
                            </div>

                            <!-- Direct Contact Chips -->
                            <div class="flex flex-wrap gap-2">
                              <button
                                type="button"
                                (click)="
                                  copyText(order.id + '-ph', outlet.phone)
                                "
                                class="inline-flex items-center gap-1.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 font-mono text-xs hover:opacity-85 transition-opacity"
                              >
                                <mat-icon
                                  class="text-[14px] w-[14px] h-[14px]"
                                  aria-hidden="true"
                                  >call</mat-icon
                                >
                                <span>{{
                                  copiedKey() === order.id + '-ph'
                                    ? 'Copied Phone!'
                                    : outlet.phone
                                }}</span>
                              </button>
                              <button
                                type="button"
                                (click)="
                                  copyText(
                                    order.id + '-ig',
                                    outlet.instagramHandle
                                  )
                                "
                                class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 font-mono text-xs hover:opacity-85 transition-opacity"
                              >
                                {{
                                  copiedKey() === order.id + '-ig'
                                    ? 'Copied IG!'
                                    : 'IG · ' + outlet.instagramHandle
                                }}
                              </button>
                              <button
                                type="button"
                                (click)="
                                  copyText(order.id + '-x', outlet.xHandle)
                                "
                                class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 font-mono text-xs hover:opacity-85 transition-opacity"
                              >
                                {{
                                  copiedKey() === order.id + '-x'
                                    ? 'Copied X!'
                                    : 'X · ' + outlet.xHandle
                                }}
                              </button>
                              <button
                                type="button"
                                (click)="
                                  copyText(
                                    order.id + '-wa',
                                    outlet.whatsappGroup
                                  )
                                "
                                class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 text-xs hover:opacity-85 transition-opacity"
                              >
                                {{
                                  copiedKey() === order.id + '-wa'
                                    ? 'Copied WhatsApp!'
                                    : 'WhatsApp · ' + outlet.whatsappGroup
                                }}
                              </button>
                            </div>

                            <!-- Report Delivery Issue Form -->
                            <form
                              [formGroup]="issueForm"
                              (ngSubmit)="submitDeliveryIssue(order.id)"
                              class="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant"
                            >
                              <p class="text-xs font-semibold">
                                Report a delivery or fitment issue
                              </p>
                              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <select
                                  formControlName="category"
                                  aria-label="Issue category"
                                  class="h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs px-3"
                                >
                                  @for (cat of issueCategories; track cat) {
                                    <option [value]="cat">{{ cat }}</option>
                                  }
                                </select>
                                <label
                                  class="inline-flex items-center gap-2 text-xs px-1 cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    formControlName="requestCallback"
                                  />
                                  <span>Request priority phone callback</span>
                                </label>
                              </div>
                              <textarea
                                rows="2"
                                formControlName="message"
                                placeholder="Describe the delay, damaged box, or slot reschedule request..."
                                class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs p-2.5"
                              ></textarea>
                              @if (issueError()) {
                                <p
                                  class="text-xs text-light-error dark:text-dark-error"
                                >
                                  Please describe the issue briefly (at least 5
                                  characters).
                                </p>
                              }
                              <div class="flex justify-end">
                                <button
                                  type="submit"
                                  class="h-9 inline-flex items-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 text-xs font-semibold hover:opacity-90 transition-opacity"
                                >
                                  <mat-icon
                                    class="text-[15px] w-[15px] h-[15px]"
                                    aria-hidden="true"
                                    >send</mat-icon
                                  >
                                  <span>Send to Dealer</span>
                                </button>
                              </div>
                            </form>
                          </div>
                        }
                      </article>
                    }
                  </div>
                }
              </section>
            </div>
          }

          <!-- TAB 2: DEALER SUPPORT -->
          @if (activeTab() === 'support') {
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section
                class="lg:col-span-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
              >
                <div>
                  <h2 class="font-headline text-xl font-bold">
                    Your Local Dealer Desk
                  </h2>
                  <p
                    class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
                  >
                    {{ store.currentOutlet().name }} · PIN
                    {{ store.currentOutlet().pinCode }}
                  </p>
                </div>
                <div class="flex flex-col gap-2 text-sm">
                  <p>{{ store.currentOutlet().address }}</p>
                  <p
                    class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {{ store.currentOutlet().hours }}
                  </p>
                  <p class="font-mono font-semibold">
                    {{ store.currentOutlet().phone }}
                  </p>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    (click)="
                      copyText('sup-ig', store.currentOutlet().instagramHandle)
                    "
                    class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-3 text-left text-xs hover:opacity-85 transition-opacity"
                  >
                    <span
                      class="block text-light-secondary dark:text-dark-secondary font-medium"
                      >{{
                        copiedKey() === 'sup-ig'
                          ? 'Instagram · Copied'
                          : 'Instagram'
                      }}</span
                    >
                    <span class="font-mono block truncate">{{
                      store.currentOutlet().instagramHandle
                    }}</span>
                  </button>
                  <button
                    type="button"
                    (click)="copyText('sup-x', store.currentOutlet().xHandle)"
                    class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-3 text-left text-xs hover:opacity-85 transition-opacity"
                  >
                    <span
                      class="block text-light-secondary dark:text-dark-secondary font-medium"
                      >{{
                        copiedKey() === 'sup-x' ? 'X · Copied' : 'X (Twitter)'
                      }}</span
                    >
                    <span class="font-mono block truncate">{{
                      store.currentOutlet().xHandle
                    }}</span>
                  </button>
                  <button
                    type="button"
                    (click)="
                      copyText('sup-wa', store.currentOutlet().whatsappGroup)
                    "
                    class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-3 text-left text-xs hover:opacity-85 transition-opacity sm:col-span-2"
                  >
                    <span
                      class="block text-light-secondary dark:text-dark-secondary font-medium"
                      >{{
                        copiedKey() === 'sup-wa'
                          ? 'WhatsApp · Copied'
                          : 'WhatsApp Desk'
                      }}</span
                    >
                    <span class="block truncate">{{
                      store.currentOutlet().whatsappGroup
                    }}</span>
                  </button>
                </div>
              </section>

              <section
                class="lg:col-span-7 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
              >
                <h2 class="font-headline text-xl font-bold">
                  Reported Delivery Issues
                </h2>
                @if (reportedIssues().length === 0) {
                  <p
                    class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No delivery issues reported. If a shipment is delayed or
                    damaged, open any order under Orders &amp; Tracking and
                    click <strong>Connect to Dealer</strong>.
                  </p>
                } @else {
                  <div class="flex flex-col gap-3">
                    @for (entry of reportedIssues(); track entry.ticket.id) {
                      <div
                        class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1.5 text-xs"
                      >
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-mono font-semibold"
                            >{{ entry.ticket.id }} · Order
                            {{ entry.orderId }}</span
                          >
                          <span
                            class="font-semibold text-light-secondary dark:text-dark-secondary"
                            >{{ entry.ticket.status }}</span
                          >
                        </div>
                        <p class="font-medium">
                          {{ entry.ticket.category }} ·
                          {{ entry.ticket.outletName }}
                        </p>
                        <p
                          class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          {{ entry.ticket.message }}
                        </p>
                      </div>
                    }
                  </div>
                }
              </section>
            </div>
          }

          <!-- TAB 3: RESET PASSWORD -->
          @if (activeTab() === 'security') {
            <section
              class="max-w-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5"
            >
              <div>
                <h2 class="font-headline text-xl font-bold">Reset Password</h2>
                <p
                  class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
                >
                  @if (user.provider === 'Email') {
                    Enter your current password and choose a new password of at
                    least 6 characters.
                  } @else {
                    Signed in via {{ user.provider }}. You can set or update a
                    backup email password here (current password optional).
                  }
                </p>
              </div>

              <form
                [formGroup]="passwordForm"
                (ngSubmit)="submitPasswordReset()"
                class="flex flex-col gap-4"
              >
                <label class="flex flex-col gap-1.5">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Current Password
                    @if (user.provider !== 'Email') {
                      (Optional)
                    }
                  </span>
                  <input
                    [type]="showPasswords() ? 'text' : 'password'"
                    formControlName="currentPassword"
                    placeholder="Enter current password"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3"
                  />
                </label>

                <label class="flex flex-col gap-1.5">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >New Password</span
                  >
                  <input
                    [type]="showPasswords() ? 'text' : 'password'"
                    formControlName="newPassword"
                    placeholder="Minimum 6 characters"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3"
                  />
                </label>

                <label class="flex flex-col gap-1.5">
                  <span
                    class="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Confirm New Password</span
                  >
                  <input
                    [type]="showPasswords() ? 'text' : 'password'"
                    formControlName="confirmPassword"
                    placeholder="Re-enter new password"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm px-3"
                  />
                </label>

                <label class="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    [checked]="showPasswords()"
                    (change)="toggleShowPasswords()"
                  />
                  <span>Show passwords</span>
                </label>

                @if (passwordError()) {
                  <p
                    role="alert"
                    class="text-xs text-light-error dark:text-dark-error"
                  >
                    {{ passwordError() }}
                  </p>
                }
                @if (passwordSuccess()) {
                  <p
                    class="text-xs text-light-success dark:text-dark-success font-medium"
                  >
                    Password updated successfully. Use it next time you sign in
                    with email.
                  </p>
                }

                <button
                  type="submit"
                  class="h-10 inline-flex items-center justify-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-5 text-sm font-semibold hover:opacity-90 transition-opacity w-fit"
                >
                  <mat-icon
                    class="text-[17px] w-[17px] h-[17px]"
                    aria-hidden="true"
                    >lock_reset</mat-icon
                  >
                  <span>Update Password</span>
                </button>
              </form>
            </section>
          }
        }
      </main>
    </div>

    <app-customer-auth-modal
      [open]="authModalOpen()"
      [initialMode]="authModalMode()"
      [orderGateNotice]="false"
      (closed)="authModalOpen.set(false)"
      (authenticated)="authModalOpen.set(false)"
    />
  `,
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
