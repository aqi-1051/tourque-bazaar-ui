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
  templateUrl: './admin-login.html',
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
