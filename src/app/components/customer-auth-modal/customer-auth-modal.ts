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
  templateUrl: './customer-auth-modal.html',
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
