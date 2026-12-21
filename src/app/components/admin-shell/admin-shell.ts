import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {TorqueStore} from '../../services/torque-store';
import {AdminLogin} from '../admin-login/admin-login';

@Component({
  selector: 'app-admin-shell',
  imports: [MatIconModule, RouterLink, RouterLinkActive, AdminLogin],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-shell.html',
})
export class AdminShell {
  readonly pageTitle = input.required<string>();
  readonly pageSubtitle = input.required<string>();
  readonly signedOut = output<void>();

  protected readonly store = inject(TorqueStore);
  protected readonly hubThumbnail =
    '/assets/images/part_oil_filter_1797787700786.jpg';

  protected onSignOut(): void {
    this.signedOut.emit();
    this.store.logoutAdmin();
  }
}
