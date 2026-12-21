import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {
  CityOutlet,
  REGION_OPTIONS,
  RegionKey,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-outlet-selector-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  templateUrl: './outlet-selector-modal.html',
})
export class OutletSelectorModal {
  readonly open = input.required<boolean>();
  readonly closed = output<void>();

  protected readonly store = inject(TorqueStore);
  protected readonly regions = REGION_OPTIONS;
  protected readonly copiedId = signal<string | null>(null);

  protected onEscape(): void {
    if (this.open()) {
      this.close();
    }
  }

  protected selectCity(key: RegionKey): void {
    this.store.setRegion(key);
  }

  protected pickOutlet(outlet: CityOutlet): void {
    this.store.setOutlet(outlet.id);
    this.closed.emit();
  }

  protected copyHandle(outlet: CityOutlet): void {
    this.copiedId.set(outlet.id);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(outlet.instagramHandle).catch(() => {
        // Ignore clipboard errors in restricted frames
      });
    }
    setTimeout(() => {
      if (this.copiedId() === outlet.id) {
        this.copiedId.set(null);
      }
    }, 1500);
  }

  protected close(): void {
    this.closed.emit();
  }
}
