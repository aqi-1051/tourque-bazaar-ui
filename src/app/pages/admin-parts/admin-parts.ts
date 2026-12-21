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
import {AdminShell} from '../../components/admin-shell/admin-shell';
import {
  PART_IMAGE_PRESETS,
  PartCategory,
  SparePart,
  USER_PAGE_SIZE_OPTIONS,
} from '../../models/torque.models';
import {TorqueStore} from '../../services/torque-store';

@Component({
  selector: 'app-admin-parts',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink, AdminShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    <app-admin-shell
      pageTitle="Motor Parts"
      pageSubtitle="Manage OEM spare parts, car makes, models, pricing, and stock levels synced live to the storefront"
    >
      <div header-actions class="flex items-center gap-gutter-xs">
        @if (store.canAccessSection('parts')) {
          <button
            type="button"
            (click)="openAddMakeModal()"
            class="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-body text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >directions_car</mat-icon
            >
            <span class="hidden sm:inline">Add Car Make</span>
          </button>
          <button
            type="button"
            (click)="openAddModal()"
            class="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-body text-label-sm shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >add</mat-icon
            >
            <span class="hidden sm:inline">Add Motor Part</span>
            <span class="sm:hidden">Add</span>
          </button>
        }
      </div>

      @if (!store.canAccessSection('parts')) {
        <section
          class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3"
        >
          <mat-icon
            class="text-[28px] w-[28px] h-[28px] text-light-error dark:text-dark-error"
            aria-hidden="true"
            >lock</mat-icon
          >
          <h2 class="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
            Access Restricted
          </h2>
          <p class="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            Your role ({{ store.currentStaffRole() }}) only has access to your
            personal Sales Desk, attendance, and payroll view.
          </p>
        </section>
      } @else {
        @if (store.isOutletScopedManager()) {
          <div
            class="rounded-md bg-light-secondary-container/50 dark:bg-dark-secondary-container/30 border border-light-secondary/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span class="font-medium text-light-on-surface dark:text-dark-on-surface">
              Outlet Scope:
              <strong>{{ store.currentStaffOutlet()?.name || 'Assigned Outlet' }}</strong>
              ({{ store.currentStaffCityLabel() }})
            </span>
            <span class="text-light-secondary dark:text-dark-secondary font-semibold">
              @if (store.canDeleteParts()) {
                Add, Modify &amp; Delete enabled
              } @else {
                Add &amp; Modify enabled (Delete restricted to Outlet Manager / Admin)
              }
            </span>
          </div>
        }

      <!-- Summary KPI Strip -->
      <section
        class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-lg items-stretch"
      >
        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Total Catalog SKUs</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ store.parts().length }}</span
          >
          <a
            routerLink="/"
            class="font-body text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
            >View live storefront →</a
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Braking Parts</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ categoryCounts().braking }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Pads, rotors &amp; kits</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Engine &amp; Filters</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
            >{{ categoryCounts().engine }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Oil, air &amp; ignition</span
          >
        </article>

        <article
          class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-xs"
        >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Total Units Stocked</span
          >
          <span
            class="font-headline text-title-lg lg:text-headline-md text-light-success dark:text-dark-success tabular-nums"
            >{{ totalStockUnits() }}</span
          >
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >Clutch &amp; Drive: {{ categoryCounts().transmission }}</span
          >
        </article>
      </section>

      @if (savedBanner()) {
        <div
          role="status"
          class="rounded-md bg-light-secondary-container/70 dark:bg-dark-secondary-container/40 border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm tb-animate-pop"
        >
          <span
            class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
            >{{ savedBanner() }}</span
          >
          <button
            type="button"
            (click)="savedBanner.set('')"
            aria-label="Dismiss notification"
            class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >close</mat-icon
            >
          </button>
        </div>
      }

      <!-- Filter & Sort Toolbar -->
      <section
        class="flex flex-col gap-gutter-sm"
      >
        <div class="flex flex-wrap items-center gap-gutter-xs">
          @for (cat of categoryFilters; track cat.key) {
            <button
              type="button"
              (click)="setCategoryFilter(cat.key)"
              [class]="
                categoryFilter() === cat.key
                  ? 'rounded-full px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-body text-label-sm whitespace-nowrap transition-colors'
                  : 'rounded-full px-gutter-md py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-sm whitespace-nowrap transition-colors'
              "
            >
              {{ cat.label }}
            </button>
          }
        </div>

        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-sm">
          <div class="flex flex-wrap items-center gap-gutter-sm">
            <select
              [value]="makeFilter()"
              (change)="onMakeFilter($event)"
              aria-label="Filter parts by car make"
              class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
            >
              <option value="all">All Car Makes</option>
              @for (make of store.carMakes(); track make) {
                <option [value]="make">{{ make }}</option>
              }
            </select>

            <select
              [value]="stockFilter()"
              (change)="onStockFilter($event)"
              aria-label="Filter parts by stock status"
              class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
            >
              <option value="all">All Stock Levels</option>
              <option value="in-stock">In Stock (10+)</option>
              <option value="low-stock">Low Stock (1–9)</option>
              <option value="out-of-stock">Out of Stock (0)</option>
            </select>

            <select
              [value]="sortBy()"
              (change)="onSortChange($event)"
              aria-label="Sort motor parts"
              class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-md py-gutter-xs"
            >
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="name-desc">Sort: Name (Z–A)</option>
              <option value="price-asc">Sort: Price (Low–High)</option>
              <option value="price-desc">Sort: Price (High–Low)</option>
              <option value="stock-desc">Sort: Stock (High–Low)</option>
              <option value="stock-asc">Sort: Stock (Low–High)</option>
              <option value="oem-asc">Sort: OEM Code (A–Z)</option>
            </select>

            <input
              type="search"
              [value]="searchQuery()"
              (input)="onSearchInput($event)"
              placeholder="Search OEM code or part..."
              aria-label="Search motor parts"
              class="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-md py-gutter-xs w-56"
            />

            @if (hasActiveFilters()) {
              <button
                type="button"
                (click)="resetFilters()"
                class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs text-label-sm font-medium text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                Reset
              </button>
            }
          </div>

          <span
            class="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
          >
            {{ filteredParts().length }} parts
          </span>
        </div>
      </section>

      <!-- Mobile Parts Cards -->
      <section class="flex flex-col gap-gutter-sm md:hidden">
        @for (part of paginatedParts(); track part.id) {
          <article
            class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex gap-gutter-sm items-start"
          >
            <img
              [src]="part.imageUrl"
              [alt]="part.imageAlt"
              referrerpolicy="no-referrer"
              class="w-16 h-16 rounded object-cover shrink-0 bg-light-surface-container dark:bg-dark-surface-container-high"
            />
            <div class="flex-1 min-w-0 flex flex-col gap-1">
              <div class="flex items-center justify-between gap-2">
                <span
                  class="font-mono text-label-sm text-light-secondary dark:text-dark-secondary"
                  >{{ part.oemCode }}</span
                >
                <span
                  class="font-mono text-mono-md tabular-nums font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >₹{{ store.formatInr(part.price) }}</span
                >
              </div>
              <h2
                class="font-body text-title-md text-light-on-surface dark:text-dark-on-surface"
              >
                {{ part.name }}
              </h2>
              <p
                class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Makes: {{ part.compatibleMakes.join(', ') }}
              </p>
              <div class="flex items-center justify-between pt-1">
                <span
                  class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                  >{{ part.category }} · Stock: {{ part.stockCount }}</span
                >
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    (click)="openEditModal(part)"
                    [attr.aria-label]="'Edit ' + part.name"
                    class="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
                  >
                    <mat-icon
                      class="text-[18px] w-[18px] h-[18px]"
                      aria-hidden="true"
                      >edit</mat-icon
                    >
                  </button>
                  @if (store.canDeleteParts()) {
                    <button
                      type="button"
                      (click)="store.deletePart(part.id)"
                      [attr.aria-label]="'Delete ' + part.name"
                      class="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                    >
                      <mat-icon
                        class="text-[18px] w-[18px] h-[18px]"
                        aria-hidden="true"
                        >delete</mat-icon
                      >
                    </button>
                  }
                </div>
              </div>
            </div>
          </article>
        }
      </section>

      <!-- Desktop Parts Table -->
      <section
        class="hidden md:block rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
      >
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead
              class="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant"
            >
              <tr>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Motor Part &amp; OEM Code
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Category
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Compatible Car Makes &amp; Models
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Stock
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Price
                </th>
                <th
                  scope="col"
                  class="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
            >
              @if (filteredParts().length === 0) {
                <tr>
                  <td
                    colspan="6"
                    class="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No motor parts match the current filter. Click "Add Motor
                    Part" to create one.
                  </td>
                </tr>
              } @else {
                @for (part of paginatedParts(); track part.id) {
                  <tr
                    class="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
                  >
                    <td class="px-gutter-md py-gutter-md">
                      <div class="flex items-center gap-gutter-sm">
                        <img
                          [src]="part.imageUrl"
                          [alt]="part.imageAlt"
                          referrerpolicy="no-referrer"
                          class="w-12 h-12 rounded object-cover shrink-0 bg-light-surface-container dark:bg-dark-surface-container-high"
                        />
                        <div class="min-w-0">
                          <span
                            class="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface block"
                            >{{ part.name }}</span
                          >
                          <span
                            class="font-mono text-label-sm text-light-secondary dark:text-dark-secondary block"
                            >{{ part.oemCode }} · {{ part.warranty }}</span
                          >
                        </div>
                      </div>
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                    >
                      {{ part.category }}
                    </td>
                    <td class="px-gutter-md py-gutter-md">
                      <span
                        class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface block"
                        >{{ part.compatibleMakes.join(', ') }}</span
                      >
                      <span
                        class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block"
                        >{{ part.fitmentLabel }}</span
                      >
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-mono text-mono-md tabular-nums text-right text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                    >
                      {{ part.stockCount }}
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md font-mono text-mono-md font-semibold tabular-nums text-right text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                    >
                      ₹{{ store.formatInr(part.price) }}
                    </td>
                    <td
                      class="px-gutter-md py-gutter-md text-right whitespace-nowrap"
                    >
                      <button
                        type="button"
                        (click)="openEditModal(part)"
                        [attr.aria-label]="'Edit ' + part.name"
                        class="p-gutter-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
                      >
                        <mat-icon
                          class="text-[18px] w-[18px] h-[18px]"
                          aria-hidden="true"
                          >edit</mat-icon
                        >
                      </button>
                      @if (store.canDeleteParts()) {
                        <button
                          type="button"
                          (click)="store.deletePart(part.id)"
                          [attr.aria-label]="'Delete ' + part.name"
                          class="p-gutter-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                        >
                          <mat-icon
                            class="text-[18px] w-[18px] h-[18px]"
                            aria-hidden="true"
                            >delete</mat-icon
                          >
                        </button>
                      }
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- Pagination Controls -->
      <section
        class="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
      >
        <div class="flex flex-wrap items-center gap-gutter-sm">
          <span
            class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
          >
            Showing {{ pageRangeStart() }}–{{ pageRangeEnd() }} of
            {{ filteredParts().length }}
          </span>
          <label class="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Rows</span>
            <select
              [value]="pageSize()"
              (change)="onPageSizeChange($event)"
              aria-label="Motor parts per page"
              class="rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm px-2 py-1"
            >
              @for (size of pageSizeOptions; track size) {
                <option [value]="size">{{ size }}</option>
              }
            </select>
          </label>
        </div>

        <div class="flex items-center gap-gutter-xs">
          <button
            type="button"
            [disabled]="currentPage() <= 1"
            (click)="goToPage(currentPage() - 1)"
            class="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-1 text-label-sm text-light-on-surface dark:text-dark-on-surface disabled:opacity-40"
          >
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >chevron_left</mat-icon
            >
            <span>Prev</span>
          </button>
          <span
            class="font-mono text-label-sm tabular-nums text-light-on-surface dark:text-dark-on-surface px-2"
          >
            Page {{ currentPage() }} / {{ totalPages() }}
          </span>
          <button
            type="button"
            [disabled]="currentPage() >= totalPages()"
            (click)="goToPage(currentPage() + 1)"
            class="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-1 text-label-sm text-light-on-surface dark:text-dark-on-surface disabled:opacity-40"
          >
            <span>Next</span>
            <mat-icon class="text-[16px] w-[16px] h-[16px]" aria-hidden="true"
              >chevron_right</mat-icon
            >
          </button>
        </div>
      </section>
      }
    </app-admin-shell>

    <!-- Add / Edit Motor Part Modal -->
    @if (modalOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add or edit motor part"
        class="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/70 flex items-center justify-center p-gutter-md tb-animate-fade"
      >
        <div
          class="fixed inset-0"
          (click)="closeModal()"
          aria-hidden="true"
        ></div>

        <div
          class="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md tb-animate-pop"
        >
          <div class="flex items-center justify-between">
            <h3
              class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              {{ editingId() ? 'Edit Motor Part' : 'Add Motor Part' }}
            </h3>
            <button
              type="button"
              (click)="closeModal()"
              aria-label="Close modal"
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <mat-icon
                class="text-[20px] w-[20px] h-[20px]"
                aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>

          <form
            [formGroup]="partForm"
            (ngSubmit)="savePart()"
            class="flex flex-col gap-gutter-sm"
          >
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >OEM Part Code</span
                >
                <input
                  type="text"
                  formControlName="oemCode"
                  placeholder="e.g. OEM-TT-71040"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-body-md px-gutter-sm py-gutter-xs"
                />
              </label>

              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Category</span
                >
                <select
                  formControlName="category"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                >
                  <option value="Braking">Braking</option>
                  <option value="Engine">Engine &amp; Filters</option>
                  <option value="Transmission">Clutch &amp; Drive</option>
                  <option value="Interior">Interior</option>
                  <option value="Exterior">Exterior</option>
                </select>
              </label>
            </div>

            <label class="flex flex-col gap-gutter-xs">
              <span
                class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >Motor Part Name</span
              >
              <input
                type="text"
                formControlName="name"
                placeholder="e.g. Brembo Ventilated Front Brake Disc Pair"
                class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
              />
            </label>

            <!-- Compatible Car Makes Multi-Select -->
            <div class="flex flex-col gap-gutter-xs">
              <span
                class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >Compatible Car Makes (select one or more)</span
              >
              <div class="flex flex-wrap gap-gutter-xs">
                @for (make of store.carMakes(); track make) {
                  <button
                    type="button"
                    (click)="toggleCarMake(make)"
                    [class]="
                      isMakeSelected(make)
                        ? 'rounded-full px-gutter-md py-1 bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary font-body text-label-sm transition-colors whitespace-nowrap'
                        : 'rounded-full px-gutter-md py-1 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-sm transition-colors whitespace-nowrap'
                    "
                  >
                    {{ make }}
                  </button>
                }
              </div>

              <!-- Quick Add New Car Make -->
              <div class="flex items-center gap-gutter-xs pt-1">
                <input
                  type="text"
                  [formControl]="inlineMakeControl"
                  placeholder="Add new car make (e.g. Citroen, Volvo)"
                  aria-label="New car make name"
                  class="flex-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-label-sm px-gutter-sm py-1.5"
                />
                <button
                  type="button"
                  (click)="addInlineCarMake()"
                  class="inline-flex items-center gap-1 rounded-full bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container px-gutter-md py-1.5 font-body text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <mat-icon class="text-[14px] w-[14px] h-[14px]" aria-hidden="true"
                    >add</mat-icon
                  >
                  <span>Add Make</span>
                </button>
              </div>
              @if (makeFeedback(); as feedback) {
                <p
                  [class]="
                    feedback.ok
                      ? 'font-body text-label-sm text-light-success dark:text-dark-success'
                      : 'font-body text-label-sm text-light-error dark:text-dark-error'
                  "
                >
                  {{ feedback.message }}
                </p>
              }
            </div>

            <label class="flex flex-col gap-gutter-xs">
              <span
                class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >Compatible Models / Fitment Details</span
              >
              <input
                type="text"
                formControlName="fitmentLabel"
                placeholder="e.g. Tata Nexon EV/Petrol, Mahindra XUV3XO (2020–2026)"
                class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
              />
            </label>

            <div class="grid grid-cols-2 gap-gutter-sm">
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Price (₹)</span
                >
                <input
                  type="number"
                  formControlName="price"
                  placeholder="3250"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs tabular-nums"
                />
              </label>

              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Stock Quantity</span
                >
                <input
                  type="number"
                  formControlName="stockCount"
                  placeholder="25"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs tabular-nums"
                />
              </label>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Warranty Note</span
                >
                <input
                  type="text"
                  formControlName="warranty"
                  placeholder="18-month OEM warranty"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                />
              </label>

              <label class="flex flex-col gap-gutter-xs">
                <span
                  class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >Catalog Photo</span
                >
                <select
                  formControlName="imageUrl"
                  class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
                >
                  @for (preset of imagePresets; track preset.url) {
                    <option [value]="preset.url">{{ preset.label }}</option>
                  }
                </select>
              </label>
            </div>

            @if (formError()) {
              <p
                class="font-body text-label-sm text-light-error dark:text-dark-error"
              >
                Please enter OEM code, part name, valid price, and select at
                least one compatible car make.
              </p>
            }

            <div class="flex justify-end gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                (click)="closeModal()"
                class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg py-gutter-xs font-body text-label-lg hover:opacity-90 transition-opacity"
              >
                {{ editingId() ? 'Save Part Changes' : 'Add to Catalog' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
    <!-- Add New Car Make Modal -->
    @if (makeModalOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add new car make"
        class="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/70 flex items-center justify-center p-gutter-md tb-animate-fade"
      >
        <div
          class="fixed inset-0"
          (click)="closeAddMakeModal()"
          aria-hidden="true"
        ></div>

        <div
          class="relative z-10 w-full max-w-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md tb-animate-pop"
        >
          <div class="flex items-center justify-between">
            <h3
              class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Add New Car Make
            </h3>
            <button
              type="button"
              (click)="closeAddMakeModal()"
              aria-label="Close modal"
              class="text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <mat-icon class="text-[20px] w-[20px] h-[20px]" aria-hidden="true"
                >close</mat-icon
              >
            </button>
          </div>

          <form
            [formGroup]="makeForm"
            (ngSubmit)="submitNewCarMake()"
            class="flex flex-col gap-gutter-sm"
          >
            <label class="flex flex-col gap-gutter-xs">
              <span
                class="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >Car Make Name</span
              >
              <input
                type="text"
                formControlName="name"
                placeholder="e.g. Citroen, Nissan, Volvo"
                class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface text-body-md px-gutter-sm py-gutter-xs"
              />
            </label>

            @if (makeFeedback(); as feedback) {
              <p
                [class]="
                  feedback.ok
                    ? 'font-body text-label-sm text-light-success dark:text-dark-success'
                    : 'font-body text-label-sm text-light-error dark:text-dark-error'
                "
              >
                {{ feedback.message }}
              </p>
            }

            <div class="flex flex-col gap-1 pt-1">
              <span class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Available car makes ({{ store.carMakes().length }})
              </span>
              <div class="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                @for (make of store.carMakes(); track make) {
                  <span
                    class="rounded-full bg-light-surface-container dark:bg-dark-surface-container px-2.5 py-0.5 text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    {{ make }}
                  </span>
                }
              </div>
            </div>

            <div class="flex justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                (click)="closeAddMakeModal()"
                class="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Close
              </button>
              <button
                type="submit"
                class="rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg py-gutter-xs font-body text-label-lg hover:opacity-90 transition-opacity"
              >
                Add Car Make
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class AdminParts {
  protected readonly store = inject(TorqueStore);
  protected readonly imagePresets = PART_IMAGE_PRESETS;
  protected readonly pageSizeOptions = USER_PAGE_SIZE_OPTIONS;

  protected readonly categoryFilters: readonly {
    readonly key: PartCategory;
    readonly label: string;
  }[] = [
    {key: 'all', label: 'All Parts'},
    {key: 'Braking', label: 'Braking'},
    {key: 'Engine', label: 'Engine & Filters'},
    {key: 'Transmission', label: 'Clutch & Drive'},
    {key: 'Interior', label: 'Interior'},
    {key: 'Exterior', label: 'Exterior'},
  ];

  protected readonly categoryFilter = signal<PartCategory>('all');
  protected readonly makeFilter = signal<string>('all');
  protected readonly stockFilter = signal<
    'all' | 'in-stock' | 'low-stock' | 'out-of-stock'
  >('all');
  protected readonly sortBy = signal<
    | 'name-asc'
    | 'name-desc'
    | 'price-asc'
    | 'price-desc'
    | 'stock-desc'
    | 'stock-asc'
    | 'oem-asc'
  >('name-asc');
  protected readonly searchQuery = signal<string>('');
  protected readonly pageSize = signal<number>(10);
  protected readonly currentPage = signal<number>(1);
  protected readonly modalOpen = signal(false);
  protected readonly makeModalOpen = signal(false);
  protected readonly makeFeedback = signal<{ok: boolean; message: string} | null>(
    null,
  );
  protected readonly editingId = signal<string | null>(null);
  protected readonly selectedMakes = signal<string[]>(['Maruti Suzuki']);
  protected readonly formError = signal(false);
  protected readonly savedBanner = signal('');

  protected readonly inlineMakeControl = new FormControl('', {
    nonNullable: true,
  });

  protected readonly makeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly categoryCounts = computed(() => {
    const list = this.store.parts();
    return {
      braking: list.filter((p) => p.category === 'Braking').length,
      engine: list.filter((p) => p.category === 'Engine').length,
      transmission: list.filter((p) => p.category === 'Transmission').length,
    };
  });

  protected readonly totalStockUnits = computed(() =>
    this.store.parts().reduce((sum, p) => sum + p.stockCount, 0),
  );

  protected readonly hasActiveFilters = computed(
    () =>
      this.categoryFilter() !== 'all' ||
      this.makeFilter() !== 'all' ||
      this.stockFilter() !== 'all' ||
      this.sortBy() !== 'name-asc' ||
      this.searchQuery().trim().length > 0,
  );

  protected readonly filteredParts = computed(() => {
    const cat = this.categoryFilter();
    const make = this.makeFilter();
    const stock = this.stockFilter();
    const sort = this.sortBy();
    const q = this.searchQuery().trim().toLowerCase();

    const filtered = this.store.parts().filter((p) => {
      const catMatch = cat === 'all' || p.category === cat;
      const makeMatch = make === 'all' || p.compatibleMakes.includes(make);
      const stockMatch =
        stock === 'all' ||
        (stock === 'in-stock' && p.stockCount >= 10) ||
        (stock === 'low-stock' && p.stockCount > 0 && p.stockCount < 10) ||
        (stock === 'out-of-stock' && p.stockCount === 0);
      const qMatch =
        !q ||
        p.oemCode.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.fitmentLabel.toLowerCase().includes(q);
      return catMatch && makeMatch && stockMatch && qMatch;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'stock-desc':
          return b.stockCount - a.stockCount;
        case 'stock-asc':
          return a.stockCount - b.stockCount;
        case 'oem-asc':
          return a.oemCode.localeCompare(b.oemCode);
        default:
          return a.name.localeCompare(b.name);
      }
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredParts().length / this.pageSize())),
  );

  protected readonly paginatedParts = computed(() => {
    const safePage = Math.min(this.currentPage(), this.totalPages());
    const start = (safePage - 1) * this.pageSize();
    return this.filteredParts().slice(start, start + this.pageSize());
  });

  protected readonly pageRangeStart = computed(() => {
    if (this.filteredParts().length === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return (safePage - 1) * this.pageSize() + 1;
  });

  protected readonly pageRangeEnd = computed(() => {
    const total = this.filteredParts().length;
    if (total === 0) return 0;
    const safePage = Math.min(this.currentPage(), this.totalPages());
    return Math.min(safePage * this.pageSize(), total);
  });

  protected readonly partForm = new FormGroup({
    oemCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    category: new FormControl<Exclude<PartCategory, 'all'>>('Braking', {
      nonNullable: true,
    }),
    fitmentLabel: new FormControl('', {nonNullable: true}),
    price: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
    ]),
    stockCount: new FormControl<number>(20, {
      nonNullable: true,
      validators: [Validators.min(0)],
    }),
    warranty: new FormControl('12-month OEM fitment warranty', {
      nonNullable: true,
    }),
    imageUrl: new FormControl(PART_IMAGE_PRESETS[0].url, {nonNullable: true}),
  });

  protected setCategoryFilter(category: PartCategory): void {
    this.categoryFilter.set(category);
    this.currentPage.set(1);
  }

  protected onMakeFilter(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.makeFilter.set(select.value);
    this.currentPage.set(1);
  }

  protected onStockFilter(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.stockFilter.set(
      select.value as 'all' | 'in-stock' | 'low-stock' | 'out-of-stock',
    );
    this.currentPage.set(1);
  }

  protected onSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sortBy.set(
      select.value as
        | 'name-asc'
        | 'name-desc'
        | 'price-asc'
        | 'price-desc'
        | 'stock-desc'
        | 'stock-asc'
        | 'oem-asc',
    );
    this.currentPage.set(1);
  }

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
    this.currentPage.set(1);
  }

  protected onPageSizeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.pageSize.set(Number(select.value) || 10);
    this.currentPage.set(1);
  }

  protected goToPage(page: number): void {
    const clamped = Math.max(1, Math.min(page, this.totalPages()));
    this.currentPage.set(clamped);
  }

  protected resetFilters(): void {
    this.categoryFilter.set('all');
    this.makeFilter.set('all');
    this.stockFilter.set('all');
    this.sortBy.set('name-asc');
    this.searchQuery.set('');
    this.currentPage.set(1);
  }

  protected openAddMakeModal(): void {
    this.makeFeedback.set(null);
    this.makeForm.reset({name: ''});
    this.makeModalOpen.set(true);
  }

  protected closeAddMakeModal(): void {
    this.makeModalOpen.set(false);
    this.makeFeedback.set(null);
  }

  protected submitNewCarMake(): void {
    const result = this.store.addCarMake(this.makeForm.controls.name.value);
    if (!result.ok) {
      this.makeFeedback.set({ok: false, message: result.message});
      return;
    }
    this.makeFeedback.set({
      ok: true,
      message: `Added "${result.make}" — now available in Motor Parts and Storefront.`,
    });
    this.savedBanner.set(`Added new car make: ${result.make}.`);
    this.makeForm.reset({name: ''});
  }

  protected addInlineCarMake(): void {
    const result = this.store.addCarMake(this.inlineMakeControl.value);
    if (!result.ok) {
      this.makeFeedback.set({ok: false, message: result.message});
      return;
    }
    this.selectedMakes.update((list) => [...list, result.make]);
    this.inlineMakeControl.setValue('');
    this.makeFeedback.set({
      ok: true,
      message: `Added and selected "${result.make}".`,
    });
  }

  protected isMakeSelected(make: string): boolean {
    return this.selectedMakes().includes(make);
  }

  protected toggleCarMake(make: string): void {
    this.selectedMakes.update((list) =>
      list.includes(make) ? list.filter((m) => m !== make) : [...list, make],
    );
  }

  protected openAddModal(): void {
    this.editingId.set(null);
    this.formError.set(false);
    this.selectedMakes.set(['Maruti Suzuki', 'Hyundai']);
    this.partForm.reset({
      oemCode: '',
      name: '',
      category: 'Braking',
      fitmentLabel: '',
      price: null,
      stockCount: 20,
      warranty: '18-month OEM fitment warranty',
      imageUrl: PART_IMAGE_PRESETS[0].url,
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(part: SparePart): void {
    this.editingId.set(part.id);
    this.formError.set(false);
    this.selectedMakes.set([...part.compatibleMakes]);
    this.partForm.reset({
      oemCode: part.oemCode,
      name: part.name,
      category: part.category,
      fitmentLabel: part.fitmentLabel,
      price: part.price,
      stockCount: part.stockCount,
      warranty: part.warranty,
      imageUrl: part.imageUrl,
    });
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
    this.formError.set(false);
  }

  protected onEscape(): void {
    if (this.makeModalOpen()) {
      this.closeAddMakeModal();
      return;
    }
    if (this.modalOpen()) {
      this.closeModal();
    }
  }

  protected savePart(): void {
    if (this.partForm.invalid || this.selectedMakes().length === 0) {
      this.formError.set(true);
      return;
    }
    this.formError.set(false);
    const val = this.partForm.getRawValue();
    const makes = [...this.selectedMakes()];
    const fitment =
      val.fitmentLabel.trim() || `${makes.join(', ')} (All Standard Variants)`;

    const payload: Omit<SparePart, 'id'> = {
      oemCode: val.oemCode.trim().toUpperCase(),
      name: val.name.trim(),
      category: val.category,
      fitmentLabel: fitment,
      compatibleMakes: makes,
      price: Math.max(1, Number(val.price) || 0),
      stockCount: Math.max(0, Number(val.stockCount) || 0),
      warranty: val.warranty.trim() || '12-month OEM fitment warranty',
      imageUrl: val.imageUrl,
      imageAlt: val.name.trim(),
    };

    const currentId = this.editingId();
    if (currentId) {
      this.store.updatePart(currentId, payload);
      this.savedBanner.set(`Updated ${payload.name} (${payload.oemCode}).`);
    } else {
      this.store.addPart(payload);
      this.savedBanner.set(
        `Added ${payload.name} (${payload.oemCode}) for ${makes.join(', ')} — now live on the storefront.`,
      );
    }
    this.modalOpen.set(false);
  }
}
