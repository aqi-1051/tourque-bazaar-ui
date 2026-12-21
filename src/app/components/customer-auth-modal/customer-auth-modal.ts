import {
  ChangeDetectionStrategy,
  Component,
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
import {SocialAuthProvider} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

export type CustomerAuthMode = 'login' | 'register';

@Component({
  selector: 'app-customer-auth-modal',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-[60] flex items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-label="Customer sign in and registration"
      >
        <div
          class="fixed inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-[2px] tb-animate-fade"
          (click)="close()"
          aria-hidden="true"
        ></div>

        <div
          class="relative z-10 w-full max-w-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl overflow-hidden tb-animate-pop"
        >
          <!-- Header -->
          <div
            class="px-gutter-lg pt-gutter-lg pb-gutter-md flex items-start justify-between gap-gutter-md"
          >
            <div>
              <h2
                class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                @if (orderGateNotice()) {
                  Create an account to complete your order
                } @else if (mode() === 'register') {
                  Join TorqueBazaar
                } @else {
                  Welcome back
                }
              </h2>
              <p
                class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
              >
                @if (orderGateNotice()) {
                  Register once with a social account or email to track orders
                  and connect with your local outlet.
                } @else if (mode() === 'register') {
                  Save your car details, order faster, and unlock local outlet
                  perks.
                } @else {
                  Sign in to access your saved vehicle and order history.
                }
              </p>
            </div>
            <button
              type="button"
              (click)="close()"
              aria-label="Close sign in dialog"
              class="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              <mat-icon class="text-[20px] w-[20px] h-[20px]" aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>

          <div class="px-gutter-lg pb-gutter-lg flex flex-col gap-gutter-md">
            <!-- Mode Switcher -->
            <div
              class="grid grid-cols-2 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container gap-1"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="mode() === 'register'"
                (click)="setMode('register')"
                [class]="
                  mode() === 'register'
                    ? 'rounded px-gutter-sm py-2 font-body text-label-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm transition-colors whitespace-nowrap'
                    : 'rounded px-gutter-sm py-2 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap'
                "
              >
                New Customer
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="mode() === 'login'"
                (click)="setMode('login')"
                [class]="
                  mode() === 'login'
                    ? 'rounded px-gutter-sm py-2 font-body text-label-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm transition-colors whitespace-nowrap'
                    : 'rounded px-gutter-sm py-2 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap'
                "
              >
                Existing Customer
              </button>
            </div>

            <!-- Social Login Platforms -->
            <div class="flex flex-col gap-gutter-xs">
              <button
                type="button"
                (click)="continueWithSocial('Google')"
                class="w-full h-11 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high px-gutter-md flex items-center justify-center gap-gutter-sm font-body text-label-lg text-light-on-surface dark:text-dark-on-surface transition-colors"
              >
                <svg
                  class="w-[18px] h-[18px] shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29a7.18 7.18 0 0 1 0-4.58V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div class="grid grid-cols-2 gap-gutter-xs">
                <button
                  type="button"
                  (click)="continueWithSocial('Facebook')"
                  class="h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-[#1877F2] hover:bg-[#166FE5] text-white px-gutter-sm flex items-center justify-center gap-gutter-xs font-body text-label-sm transition-colors whitespace-nowrap"
                >
                  <svg
                    class="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.12 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.45h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99C18.34 21.12 22 16.99 22 12Z"
                    />
                  </svg>
                  <span>Facebook</span>
                </button>

                <button
                  type="button"
                  (click)="continueWithSocial('Apple')"
                  class="h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-[#17181C] dark:bg-white text-white dark:text-[#17181C] hover:opacity-90 px-gutter-sm flex items-center justify-center gap-gutter-xs font-body text-label-sm transition-opacity whitespace-nowrap"
                >
                  <svg
                    class="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      d="M16.37 12.68c-.02-2.22 1.81-3.29 1.89-3.34-1.03-1.51-2.64-1.71-3.21-1.73-1.36-.14-2.67.81-3.36.81-.7 0-1.77-.79-2.91-.77-1.49.02-2.88.88-3.65 2.21-1.56 2.71-.4 6.72 1.12 8.92.75 1.08 1.63 2.29 2.79 2.24 1.12-.05 1.55-.72 2.9-.72 1.35 0 1.74.72 2.92.7 1.21-.02 1.97-1.09 2.71-2.18.86-1.25 1.21-2.46 1.23-2.52-.03-.01-2.41-.93-2.43-3.62ZM14.17 6.17c.62-.75 1.04-1.8.92-2.84-.89.04-1.97.59-2.61 1.34-.57.66-1.07 1.73-.94 2.75.99.08 2.01-.51 2.63-1.25Z"
                    />
                  </svg>
                  <span>Apple</span>
                </button>
              </div>
              <p
                class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center pt-0.5"
              >
                One-tap demo social sign-in · no external redirect needed
              </p>
            </div>

            <!-- Divider -->
            <div class="flex items-center gap-gutter-sm">
              <span
                class="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant"
              ></span>
              <span
                class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >or with email</span
              >
              <span
                class="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant"
              ></span>
            </div>

            <!-- Register Form -->
            @if (mode() === 'register') {
              <form
                [formGroup]="registerForm"
                (ngSubmit)="submitRegister()"
                class="flex flex-col gap-gutter-sm"
              >
                <label class="flex flex-col gap-1">
                  <span
                    class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Full Name</span
                  >
                  <input
                    type="text"
                    formControlName="name"
                    placeholder="e.g. Rohan Sharma"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm"
                  />
                </label>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <label class="flex flex-col gap-1">
                    <span
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Email</span
                    >
                    <input
                      type="email"
                      formControlName="email"
                      placeholder="you@example.com"
                      class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm"
                    />
                  </label>
                  <label class="flex flex-col gap-1">
                    <span
                      class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >Mobile (Optional)</span
                    >
                    <input
                      type="tel"
                      formControlName="phone"
                      placeholder="+91 98450 00000"
                      class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm"
                    />
                  </label>
                </div>

                <label class="flex flex-col gap-1">
                  <span
                    class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Password (Optional)</span
                  >
                  <input
                    type="password"
                    formControlName="password"
                    placeholder="At least 6 characters"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm"
                  />
                </label>

                @if (errorMsg()) {
                  <p
                    class="font-body text-label-sm text-light-error dark:text-dark-error"
                  >
                    {{ errorMsg() }}
                  </p>
                }

                <button
                  type="submit"
                  class="w-full h-11 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-90 transition-opacity mt-1"
                >
                  Create Account &amp; Continue
                </button>
              </form>
            } @else {
              <!-- Existing Customer Login Form -->
              <form
                [formGroup]="loginForm"
                (ngSubmit)="submitLogin()"
                class="flex flex-col gap-gutter-sm"
              >
                <label class="flex flex-col gap-1">
                  <span
                    class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Registered Email</span
                  >
                  <input
                    type="email"
                    formControlName="email"
                    placeholder="arjun.mehta@example.com"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm"
                  />
                </label>

                <label class="flex flex-col gap-1">
                  <span
                    class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Password (Optional for demo)</span
                  >
                  <input
                    type="password"
                    formControlName="password"
                    placeholder="Enter account password"
                    class="h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm"
                  />
                </label>

                <button
                  type="button"
                  (click)="fillDemoCustomer()"
                  class="self-start font-body text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
                >
                  Use demo account (arjun.mehta&#64;example.com)
                </button>

                @if (errorMsg()) {
                  <p
                    class="font-body text-label-sm text-light-error dark:text-dark-error"
                  >
                    {{ errorMsg() }}
                  </p>
                }

                <button
                  type="submit"
                  class="w-full h-11 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-90 transition-opacity mt-1"
                >
                  Sign In
                </button>
              </form>
            }

            @if (!orderGateNotice()) {
              <div
                class="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                <span>Dealer staff or administrator?</span>
                <a
                  routerLink="/admin"
                  (click)="close()"
                  class="inline-flex items-center gap-1 font-semibold text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
                >
                  <mat-icon
                    class="text-[15px] w-[15px] h-[15px]"
                    aria-hidden="true"
                    >admin_panel_settings</mat-icon
                  >
                  <span>Login as Admin</span>
                </a>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class CustomerAuthModal {
  readonly open = input.required<boolean>();
  readonly initialMode = input<CustomerAuthMode>('register');
  readonly orderGateNotice = input<boolean>(false);

  readonly closed = output<void>();
  readonly authenticated = output<void>();

  private readonly store = inject(TorqueStore);

  protected readonly mode = signal<CustomerAuthMode>('register');
  protected readonly errorMsg = signal<string | null>(null);

  protected readonly registerForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', {nonNullable: true}),
    password: new FormControl('', {nonNullable: true}),
  });

  protected readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {nonNullable: true}),
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.mode.set(this.initialMode());
        this.errorMsg.set(null);
      }
    });
  }

  protected onEscape(): void {
    if (this.open()) {
      this.close();
    }
  }

  protected setMode(next: CustomerAuthMode): void {
    this.mode.set(next);
    this.errorMsg.set(null);
  }

  protected continueWithSocial(
    provider: Exclude<SocialAuthProvider, 'Email'>,
  ): void {
    this.errorMsg.set(null);
    this.store.loginCustomerWithSocial(provider);
    this.authenticated.emit();
  }

  protected submitRegister(): void {
    if (this.registerForm.invalid) {
      this.errorMsg.set('Please enter a valid full name and email address.');
      return;
    }
    const {name, email, phone, password} = this.registerForm.getRawValue();
    const res = this.store.registerCustomer({
      name,
      email,
      phone,
      password,
      provider: 'Email',
    });
    if (!res.ok) {
      this.errorMsg.set(res.message);
      return;
    }
    this.registerForm.reset();
    this.authenticated.emit();
  }

  protected fillDemoCustomer(): void {
    this.loginForm.controls.email.setValue('arjun.mehta@example.com');
    this.loginForm.controls.password.setValue('');
    this.errorMsg.set(null);
  }

  protected submitLogin(): void {
    if (this.loginForm.invalid) {
      this.errorMsg.set('Please enter a valid registered email address.');
      return;
    }
    const res = this.store.loginExistingCustomer(
      this.loginForm.controls.email.value,
      this.loginForm.controls.password.value,
    );
    if (!res.ok) {
      this.errorMsg.set(res.message);
      return;
    }
    this.loginForm.reset();
    this.authenticated.emit();
  }

  protected close(): void {
    this.errorMsg.set(null);
    this.closed.emit();
  }
}
