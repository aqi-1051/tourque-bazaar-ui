import {
  ChangeDetectionStrategy,
  Component,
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
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  TorqueStore,
} from '../../services/torque-store';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface"
    >
      <!-- Top Bar -->
      <header
        class="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
      >
        <div
          class="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex items-center justify-between gap-gutter-md"
        >
          <a routerLink="/" class="flex items-center gap-gutter-sm shrink-0">
            <span
              class="w-9 h-9 md:w-10 md:h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0"
            >
              <mat-icon
                class="text-[20px] w-[20px] h-[20px]"
                aria-hidden="true"
                >build</mat-icon
              >
            </span>
            <div>
              <span
                class="font-headline text-title-md md:text-title-lg text-light-on-surface dark:text-dark-on-surface block leading-tight"
                >TorqueBazaar</span
              >
              <span
                class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block leading-tight"
                >Dealer Ops Console</span
              >
            </div>
          </a>

          <div class="flex items-center gap-gutter-sm shrink-0">
            <a
              routerLink="/"
              class="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
            >
              <mat-icon
                class="text-[16px] w-[16px] h-[16px]"
                aria-hidden="true"
                >storefront</mat-icon
              >
              <span>Storefront</span>
            </a>

            <button
              type="button"
              (click)="store.toggleTheme()"
              aria-label="Toggle light or dark theme"
              class="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <mat-icon
                class="text-[18px] w-[18px] h-[18px]"
                aria-hidden="true"
                >{{ store.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon
              >
            </button>
          </div>
        </div>
      </header>

      <!-- Login or Customer Restricted Panel -->
      <main
        class="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl"
      >
        @if (store.isCustomerLoggedIn() && !store.isAdminAuthenticated()) {
          <section
            class="w-full max-w-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-5 text-center tb-animate-pop"
          >
            <span
              class="mx-auto w-12 h-12 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center"
            >
              <mat-icon class="text-[24px] w-[24px] h-[24px]" aria-hidden="true"
                >block</mat-icon
              >
            </span>
            <div class="flex flex-col gap-2">
              <h1
                class="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                Staff access required
              </h1>
              <p
                class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                You are currently signed in as a customer
                ({{ store.customerUser()?.email }}). Customer accounts cannot
                access the Dealer Ops Admin Console.
              </p>
            </div>
            <div class="flex flex-col gap-2">
              <a
                routerLink="/"
                class="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                <mat-icon
                  class="text-[17px] w-[17px] h-[17px]"
                  aria-hidden="true"
                  >storefront</mat-icon
                >
                <span>Return to Storefront</span>
              </a>
              <button
                type="button"
                (click)="store.logoutCustomer()"
                class="w-full h-10 inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
              >
                Sign out customer &amp; use staff login
              </button>
            </div>
          </section>
        } @else {
          <section
            class="w-full max-w-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg tb-animate-pop"
          >
            <div class="flex flex-col gap-gutter-xs">
              <span
                class="inline-flex items-center gap-gutter-xs font-body text-label-sm text-light-secondary dark:text-dark-secondary"
              >
                <mat-icon
                  class="text-[16px] w-[16px] h-[16px]"
                  aria-hidden="true"
                  >lock</mat-icon
                >
                <span>Authorized Staff Only</span>
              </span>
              <h1
                class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Sign in to Dealer Ops
              </h1>
              <p
                class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Sign in with your Admin, Outlet Manager, Store Sales-Manager, or
                Sales Boy account.
              </p>
            </div>

            <form
              [formGroup]="loginForm"
              (ngSubmit)="onSubmit()"
              class="flex flex-col gap-gutter-md"
            >
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Staff Email</span
                >
                <input
                  type="email"
                  formControlName="email"
                  autocomplete="username"
                  placeholder="admin@torquebazaar.in"
                  class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-md py-gutter-sm"
                />
              </label>

              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Password</span
                >
                <div class="relative flex items-center">
                  <input
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="password"
                    autocomplete="current-password"
                    placeholder="Enter staff password"
                    class="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md pl-gutter-md pr-11 py-gutter-sm"
                  />
                  <button
                    type="button"
                    (click)="togglePasswordVisibility()"
                    [attr.aria-label]="
                      showPassword() ? 'Hide password' : 'Show password'
                    "
                    class="absolute right-2 p-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  >
                    <mat-icon
                      class="text-[18px] w-[18px] h-[18px]"
                      aria-hidden="true"
                      >{{
                        showPassword() ? 'visibility_off' : 'visibility'
                      }}</mat-icon
                    >
                  </button>
                </div>
              </label>

              @if (errorMessage()) {
                <p
                  role="alert"
                  class="font-body text-label-sm text-light-error dark:text-dark-error"
                >
                  {{ errorMessage() }}
                </p>
              }

              <button
                type="submit"
                class="w-full inline-flex items-center justify-center gap-gutter-xs rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg py-gutter-sm shadow-sm hover:opacity-90 transition-opacity font-body text-label-lg"
              >
                <mat-icon
                  class="text-[18px] w-[18px] h-[18px]"
                  aria-hidden="true"
                  >login</mat-icon
                >
                <span>Sign In</span>
              </button>
            </form>

            <!-- Temporary Demo Credentials Box -->
            <div
              class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div class="flex items-center justify-between gap-gutter-sm">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Temporary Demo Admin Credentials</span
                >
                <button
                  type="button"
                  (click)="fillDemoCredentials()"
                  class="font-body text-label-sm text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
                >
                  Fill credentials
                </button>
              </div>
              <div class="flex flex-col gap-1 font-mono text-mono-md">
                <div class="flex items-center justify-between gap-gutter-sm">
                  <span
                    class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Email</span
                  >
                  <span
                    class="text-light-on-surface dark:text-dark-on-surface select-all"
                    >{{ demoEmail }}</span
                  >
                </div>
                <div class="flex items-center justify-between gap-gutter-sm">
                  <span
                    class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >Password</span
                  >
                  <span
                    class="text-light-on-surface dark:text-dark-on-surface select-all"
                    >{{ demoPassword }}</span
                  >
                </div>
              </div>
              <button
                type="button"
                (click)="signInAsDemoAdmin()"
                class="mt-1 w-full inline-flex items-center justify-center gap-gutter-xs rounded-md border border-light-secondary/40 dark:border-dark-secondary/40 bg-light-secondary-container/40 dark:bg-dark-secondary-container/25 px-gutter-md py-2 font-body text-label-sm text-light-secondary dark:text-dark-secondary hover:opacity-90 transition-opacity"
              >
                <mat-icon
                  class="text-[16px] w-[16px] h-[16px]"
                  aria-hidden="true"
                  >admin_panel_settings</mat-icon
                >
                <span>Login as Demo Admin</span>
              </button>
            </div>
          </section>
        }
      </main>
    </div>
  `,
})
export class AdminLogin {
  protected readonly store = inject(TorqueStore);

  protected readonly demoEmail = DEMO_ADMIN_EMAIL;
  protected readonly demoPassword = DEMO_ADMIN_PASSWORD;

  protected readonly showPassword = signal(false);
  protected readonly errorMessage = signal('');

  protected readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  protected fillDemoCredentials(): void {
    this.errorMessage.set('');
    this.loginForm.setValue({
      email: this.demoEmail,
      password: this.demoPassword,
    });
  }

  protected signInAsDemoAdmin(): void {
    this.fillDemoCredentials();
    this.onSubmit();
  }

  protected onSubmit(): void {
    if (this.loginForm.invalid) {
      this.errorMessage.set('Enter a valid email address and password.');
      return;
    }

    const {email, password} = this.loginForm.getRawValue();
    const ok = this.store.loginAdmin(email, password);
    if (!ok) {
      this.errorMessage.set(
        'Invalid credentials. Use the temporary demo login shown below.',
      );
      return;
    }
    this.errorMessage.set('');
  }
}
