import {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/storefront/storefront').then((m) => m.Storefront),
    title: 'TorqueBazaar — Genuine OEM Spare Parts Storefront',
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile/profile').then((m) => m.Profile),
    title: 'TorqueBazaar — My Profile, Orders & Shipment Tracking',
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
    title: 'TorqueBazaar — Dealer Operations & Sales Console',
  },
  {
    path: 'admin/analytics',
    loadComponent: () =>
      import('./pages/admin-analytics/admin-analytics').then(
        (m) => m.AdminAnalytics,
      ),
    title: 'TorqueBazaar — Admin Analytics',
  },
  {
    path: 'admin/parts',
    loadComponent: () =>
      import('./pages/admin-parts/admin-parts').then((m) => m.AdminParts),
    title: 'TorqueBazaar — Motor Parts',
  },
  {
    path: 'admin/outlets',
    loadComponent: () =>
      import('./pages/admin-outlets/admin-outlets').then(
        (m) => m.AdminOutlets,
      ),
    title: 'TorqueBazaar — City Outlets',
  },
  {
    path: 'admin/social-reviews',
    loadComponent: () =>
      import('./pages/admin-social-reviews/admin-social-reviews').then(
        (m) => m.AdminSocialReviews,
      ),
    title: 'TorqueBazaar — Social Reviews Moderation',
  },
  {
    path: 'admin/payroll',
    loadComponent: () =>
      import('./pages/admin-payroll/admin-payroll').then(
        (m) => m.AdminPayroll,
      ),
    title: 'TorqueBazaar — Employee Payroll',
  },
  {
    path: 'admin/employees',
    loadComponent: () =>
      import('./pages/admin-employees/admin-employees').then(
        (m) => m.AdminEmployees,
      ),
    title: 'TorqueBazaar — Manage Employees',
  },
  {
    path: 'admin/attendance',
    loadComponent: () =>
      import('./pages/admin-attendance/admin-attendance').then(
        (m) => m.AdminAttendance,
      ),
    title: 'TorqueBazaar — Staff Attendance',
  },
  {
    path: 'admin/users',
    loadComponent: () =>
      import('./pages/admin-users/admin-users').then((m) => m.AdminUsers),
    title: 'TorqueBazaar — Users & Roles',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
