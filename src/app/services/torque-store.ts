import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {computed, effect, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {
  ALL_SOCIAL_CHANNELS,
  AttendanceRecord,
  buildOutletFreebies,
  CAR_MAKES,
  CartItem,
  CityOutlet,
  CustomerAccount,
  CustomerOrder,
  DeliveryIssueTicket,
  EmployeePayroll,
  EmployeeStatus,
  FulfillmentOption,
  INITIAL_OUTLETS,
  MODELS_BY_MAKE,
  OrderConfirmation,
  OrderLineItem,
  PartCategory,
  PartSortOption,
  PaymentMethod,
  REGION_OPTIONS,
  RegionalOffer,
  RegionKey,
  SalesPeriod,
  SalesRecord,
  ShipmentFeedback,
  SocialAuthProvider,
  SocialChannel,
  SocialPostTarget,
  SocialReview,
  SparePart,
  StaffRole,
  SystemUser,
  WORKSHOP_FITMENT_FEE,
} from '../models/torque.models';

export type AdminSectionKey =
  | 'overview'
  | 'analytics'
  | 'parts'
  | 'outlets'
  | 'social'
  | 'payroll'
  | 'employees'
  | 'attendance'
  | 'users'
  | 'my-desk';

const STORAGE_KEY_THEME = 'tb_theme';
const STORAGE_KEY_STATE = 'tb_app_state_v2';
const STORAGE_KEY_ADMIN_SESSION = 'tb_admin_session_v1';
const STORAGE_KEY_CUSTOMER_SESSION = 'tb_customer_session_v1';

export const DEMO_ADMIN_EMAIL = 'admin@torquebazaar.in';
export const DEMO_ADMIN_PASSWORD = 'TorqueDemo#2026';

export interface PinLocationMatch {
  readonly kind:
    | 'none'
    | 'exact-outlet'
    | 'other-outlet-same-city'
    | 'same-city-prefix'
    | 'other-city';
  readonly matchedOutlet: CityOutlet | null;
}

const INITIAL_SYSTEM_USERS: readonly SystemUser[] = [
  {
    id: 'usr-admin-1',
    employeeCode: 'TB-USR-001',
    name: 'Vikram Deshpande',
    email: DEMO_ADMIN_EMAIL,
    phone: '+91 98450 10001',
    password: DEMO_ADMIN_PASSWORD,
    role: 'Admin',
    cityKey: 'bengaluru',
    outletId: 'out-blr-koramangala',
    active: true,
    createdAt: 1731000000000,
    department: 'Executive Operations',
    joiningDate: '2022-04-10',
    shiftTiming: '09:00 AM – 06:30 PM',
    reportingManager: 'Board / Founding Team',
    address: '80 Feet Road, Koramangala 4th Block, Bengaluru',
    emergencyContact: '+91 98450 10099 (Meera Deshpande)',
    baseSalary: 95000,
    bonus: 12000,
    attendancePct: 98,
    lastActiveLabel: 'Active now',
  },
  {
    id: 'usr-mgr-1',
    employeeCode: 'TB-USR-002',
    name: 'Neha Kulkarni',
    email: 'manager.blr@torquebazaar.in',
    phone: '+91 98450 20014',
    password: 'OutletDemo#2026',
    role: 'Outlet Manager',
    cityKey: 'bengaluru',
    outletId: 'out-blr-indiranagar',
    active: true,
    createdAt: 1731500000000,
    department: 'Outlet Operations',
    joiningDate: '2023-02-18',
    shiftTiming: '08:30 AM – 05:30 PM',
    reportingManager: 'Vikram Deshpande',
    address: '100 Feet Road, Indiranagar HAL 2nd Stage, Bengaluru',
    emergencyContact: '+91 98450 20090 (Rohan Kulkarni)',
    baseSalary: 58000,
    bonus: 6000,
    attendancePct: 96,
    lastActiveLabel: '12 mins ago',
  },
  {
    id: 'usr-smgr-1',
    employeeCode: 'TB-USR-003',
    name: 'Deepak Khanna',
    email: 'salesmgr.del@torquebazaar.in',
    phone: '+91 98112 40088',
    password: 'SalesDemo#2026',
    role: 'Store Sales-Manager',
    cityKey: 'delhi',
    outletId: 'out-del-karolbagh',
    active: true,
    createdAt: 1732000000000,
    department: 'Counter Sales & Reviews',
    joiningDate: '2023-07-05',
    shiftTiming: '09:30 AM – 06:30 PM',
    reportingManager: 'Vikram Deshpande',
    address: '14/2 Arya Samaj Road, Karol Bagh, New Delhi',
    emergencyContact: '+91 98112 40010 (Sunita Khanna)',
    baseSalary: 46000,
    bonus: 4500,
    attendancePct: 94,
    lastActiveLabel: '28 mins ago',
  },
  {
    id: 'usr-sales-1',
    employeeCode: 'TB-USR-004',
    name: 'Sujit Mondal',
    email: 'sales.kol@torquebazaar.in',
    phone: '+91 98301 77412',
    password: 'StaffDemo#2026',
    role: 'Sales Boy',
    cityKey: 'kolkata',
    outletId: 'out-kol-saltlake',
    active: true,
    createdAt: 1732500000000,
    department: 'Front Counter Sales',
    joiningDate: '2024-01-12',
    shiftTiming: '09:00 AM – 06:00 PM',
    reportingManager: 'Rituparna Sen',
    address: 'EP Block, Sector V, Salt Lake, Kolkata',
    emergencyContact: '+91 98301 77400 (Prabir Mondal)',
    baseSalary: 22500,
    bonus: 2000,
    attendancePct: 95,
    lastActiveLabel: 'Today · 09:04 AM',
  },
  {
    id: 'usr-mgr-2',
    employeeCode: 'TB-USR-005',
    name: 'Rituparna Sen',
    email: 'manager.kol@torquebazaar.in',
    phone: '+91 98304 11220',
    password: 'OutletDemo#2026',
    role: 'Outlet Manager',
    cityKey: 'kolkata',
    outletId: 'out-kol-saltlake',
    active: true,
    createdAt: 1732600000000,
    department: 'Outlet Operations',
    joiningDate: '2023-05-01',
    shiftTiming: '09:00 AM – 06:00 PM',
    reportingManager: 'Vikram Deshpande',
    address: 'Salt Lake Sector V, Kolkata 700091',
    emergencyContact: '+91 98304 11299 (Arijit Sen)',
    baseSalary: 56000,
    bonus: 5500,
    attendancePct: 97,
    lastActiveLabel: 'Today · 08:52 AM',
  },
  {
    id: 'usr-smgr-2',
    employeeCode: 'TB-USR-006',
    name: 'Arvind Chatterjee',
    email: 'salesmgr.kolpark@torquebazaar.in',
    phone: '+91 98302 66410',
    password: 'SalesDemo#2026',
    role: 'Store Sales-Manager',
    cityKey: 'kolkata',
    outletId: 'out-kol-parkstreet',
    active: true,
    createdAt: 1732700000000,
    department: 'Counter Sales & Reviews',
    joiningDate: '2024-03-22',
    shiftTiming: '09:30 AM – 06:30 PM',
    reportingManager: 'Rituparna Sen',
    address: '48 Camac Street Crossing, Park Street, Kolkata',
    emergencyContact: '+91 98302 66419 (Anindita Chatterjee)',
    baseSalary: 44000,
    bonus: 3200,
    attendancePct: 92,
    lastActiveLabel: '1 hr ago',
  },
  {
    id: 'usr-mgr-3',
    employeeCode: 'TB-USR-007',
    name: 'Sameer Joshi',
    email: 'manager.pune@torquebazaar.in',
    phone: '+91 98220 55110',
    password: 'OutletDemo#2026',
    role: 'Outlet Manager',
    cityKey: 'pune',
    outletId: 'out-pun-baner',
    active: true,
    createdAt: 1732800000000,
    department: 'Outlet Operations',
    joiningDate: '2023-08-14',
    shiftTiming: '09:00 AM – 06:00 PM',
    reportingManager: 'Vikram Deshpande',
    address: 'Baner High Street, Pune 411045',
    emergencyContact: '+91 98220 55198 (Aditi Joshi)',
    baseSalary: 54000,
    bonus: 4000,
    attendancePct: 95,
    lastActiveLabel: '35 mins ago',
  },
  {
    id: 'usr-sales-2',
    employeeCode: 'TB-USR-008',
    name: 'Manoj Pawar',
    email: 'sales.kothrud@torquebazaar.in',
    phone: '+91 98223 78901',
    password: 'StaffDemo#2026',
    role: 'Sales Boy',
    cityKey: 'pune',
    outletId: 'out-pun-kothrud',
    active: true,
    createdAt: 1732900000000,
    department: 'Front Counter Sales',
    joiningDate: '2024-06-03',
    shiftTiming: '09:00 AM – 06:00 PM',
    reportingManager: 'Sameer Joshi',
    address: 'Paud Road, Kothrud, Pune 411038',
    emergencyContact: '+91 98223 78999 (Sunil Pawar)',
    baseSalary: 21500,
    bonus: 1500,
    attendancePct: 93,
    lastActiveLabel: 'Today · 09:15 AM',
  },
  {
    id: 'usr-mgr-4',
    employeeCode: 'TB-USR-009',
    name: 'Farhan Siddiqui',
    email: 'manager.mumbai@torquebazaar.in',
    phone: '+91 98201 33400',
    password: 'OutletDemo#2026',
    role: 'Outlet Manager',
    cityKey: 'mumbai',
    outletId: 'out-mum-andheri',
    active: true,
    createdAt: 1733000000000,
    department: 'Outlet Operations',
    joiningDate: '2022-11-20',
    shiftTiming: '08:30 AM – 05:30 PM',
    reportingManager: 'Vikram Deshpande',
    address: 'MIDC Cross Road B, Andheri East, Mumbai 400093',
    emergencyContact: '+91 98201 33411 (Amina Siddiqui)',
    baseSalary: 61000,
    bonus: 7000,
    attendancePct: 98,
    lastActiveLabel: '5 mins ago',
  },
  {
    id: 'usr-smgr-3',
    employeeCode: 'TB-USR-010',
    name: 'Pooja Sawant',
    email: 'salesmgr.thane@torquebazaar.in',
    phone: '+91 98209 44812',
    password: 'SalesDemo#2026',
    role: 'Store Sales-Manager',
    cityKey: 'mumbai',
    outletId: 'out-mum-thane',
    active: true,
    createdAt: 1733100000000,
    department: 'Counter Sales & Reviews',
    joiningDate: '2024-02-09',
    shiftTiming: '09:30 AM – 06:30 PM',
    reportingManager: 'Farhan Siddiqui',
    address: 'Majiwada, Thane West 400601',
    emergencyContact: '+91 98209 44890 (Vikas Sawant)',
    baseSalary: 45500,
    bonus: 3500,
    attendancePct: 91,
    lastActiveLabel: '2 hrs ago',
  },
  {
    id: 'usr-sales-3',
    employeeCode: 'TB-USR-011',
    name: 'Rakesh Gowda',
    email: 'sales.blr@torquebazaar.in',
    phone: '+91 98451 67234',
    password: 'StaffDemo#2026',
    role: 'Sales Boy',
    cityKey: 'bengaluru',
    outletId: 'out-blr-koramangala',
    active: true,
    createdAt: 1733200000000,
    department: 'Front Counter Sales',
    joiningDate: '2024-04-16',
    shiftTiming: '08:30 AM – 05:30 PM',
    reportingManager: 'Neha Kulkarni',
    address: 'Koramangala 4th Block, Bengaluru 560034',
    emergencyContact: '+91 98451 67200 (Mahesh Gowda)',
    baseSalary: 23000,
    bonus: 1800,
    attendancePct: 96,
    lastActiveLabel: 'Today · 08:40 AM',
  },
  {
    id: 'usr-sales-4',
    employeeCode: 'TB-USR-012',
    name: 'Naveen Reddy',
    email: 'sales.ecity@torquebazaar.in',
    phone: '+91 98452 88210',
    password: 'StaffDemo#2026',
    role: 'Sales Boy',
    cityKey: 'bengaluru',
    outletId: 'out-blr-ecity',
    active: false,
    createdAt: 1733300000000,
    department: 'Front Counter Sales',
    joiningDate: '2024-09-01',
    shiftTiming: '09:00 AM – 06:00 PM',
    reportingManager: 'Neha Kulkarni',
    address: 'Neeladri Nagar, Electronic City, Bengaluru 560100',
    emergencyContact: '+91 98452 88299 (Srinivas Reddy)',
    baseSalary: 21000,
    bonus: 0,
    attendancePct: 84,
    lastActiveLabel: '3 days ago',
  },
  {
    id: 'usr-smgr-4',
    employeeCode: 'TB-USR-013',
    name: 'Anjali Mehra',
    email: 'salesmgr.gurugram@torquebazaar.in',
    phone: '+91 98114 90231',
    password: 'SalesDemo#2026',
    role: 'Store Sales-Manager',
    cityKey: 'delhi',
    outletId: 'out-del-gurugram',
    active: true,
    createdAt: 1733400000000,
    department: 'Counter Sales & Reviews',
    joiningDate: '2023-10-12',
    shiftTiming: '09:00 AM – 06:00 PM',
    reportingManager: 'Deepak Khanna',
    address: 'MG Road Service Lane, Gurugram 122002',
    emergencyContact: '+91 98114 90200 (Rajesh Mehra)',
    baseSalary: 47000,
    bonus: 4200,
    attendancePct: 95,
    lastActiveLabel: '45 mins ago',
  },
  {
    id: 'usr-sales-5',
    employeeCode: 'TB-USR-014',
    name: 'Pankaj Sharma',
    email: 'sales.noida@torquebazaar.in',
    phone: '+91 98116 30912',
    password: 'StaffDemo#2026',
    role: 'Sales Boy',
    cityKey: 'delhi',
    outletId: 'out-del-noida',
    active: true,
    createdAt: 1733500000000,
    department: 'Front Counter Sales',
    joiningDate: '2025-01-06',
    shiftTiming: '09:30 AM – 06:30 PM',
    reportingManager: 'Deepak Khanna',
    address: 'Atta Market Road, Sector 18, Noida 201301',
    emergencyContact: '+91 98116 30988 (Harish Sharma)',
    baseSalary: 22000,
    bonus: 1200,
    attendancePct: 90,
    lastActiveLabel: 'Today · 09:29 AM',
  },
];

const INITIAL_ATTENDANCE_RECORDS: readonly AttendanceRecord[] = [
  {
    id: 'att-1',
    userId: 'usr-sales-1',
    dateLabel: '20 Dec 2026',
    checkIn: '08:58 AM',
    checkOut: '06:05 PM',
    status: 'Present',
  },
  {
    id: 'att-2',
    userId: 'usr-sales-1',
    dateLabel: '19 Dec 2026',
    checkIn: '09:04 AM',
    checkOut: '06:01 PM',
    status: 'Present',
  },
  {
    id: 'att-3',
    userId: 'usr-sales-1',
    dateLabel: '18 Dec 2026',
    checkIn: '09:00 AM',
    checkOut: '01:30 PM',
    status: 'Half Day',
  },
  {
    id: 'att-4',
    userId: 'usr-sales-1',
    dateLabel: '17 Dec 2026',
    checkIn: '—',
    status: 'On Leave',
  },
  {
    id: 'att-5',
    userId: 'usr-sales-2',
    dateLabel: '20 Dec 2026',
    checkIn: '09:02 AM',
    checkOut: '06:04 PM',
    status: 'Present',
  },
  {
    id: 'att-6',
    userId: 'usr-sales-3',
    dateLabel: '20 Dec 2026',
    checkIn: '08:31 AM',
    checkOut: '05:38 PM',
    status: 'Present',
  },
];

export const DEMO_CUSTOMER_EMAIL = 'arjun.mehta@example.com';
export const DEMO_CUSTOMER_PASSWORD = 'CustomerDemo#2026';

const DAY_MS = 24 * 60 * 60 * 1000;

const INITIAL_CUSTOMERS: readonly CustomerAccount[] = [
  {
    id: 'cust-demo-1',
    name: 'Arjun Mehta',
    email: DEMO_CUSTOMER_EMAIL,
    phone: '+91 98450 77812',
    password: DEMO_CUSTOMER_PASSWORD,
    provider: 'Google',
    avatarInitials: 'AM',
    cityKey: 'bengaluru',
    registeredAt: 1733000000000,
  },
];

function buildInitialCustomerOrders(): readonly CustomerOrder[] {
  const now = Date.now();
  return [
    {
      id: 'TB-9481',
      customerId: 'cust-demo-1',
      customerEmail: DEMO_CUSTOMER_EMAIL,
      customerName: 'Arjun Mehta',
      outletId: 'out-blr-koramangala',
      outletName: 'Koramangala Flagship Hub',
      outletPinCode: '560034',
      regionLabel: 'Bengaluru',
      items: [
        {
          partId: 'bosch-brake-pad',
          name: 'Bosch Ceramic Front Brake Pad Set',
          oemCode: 'OEM-MS-41120',
          quantity: 1,
          price: 2450,
          imageUrl: '/assets/images/part_brake_pad_1797787699752.jpg',
        },
        {
          partId: 'mahle-oil-filter',
          name: 'Mahle Spin-On Engine Oil Filter',
          oemCode: 'OEM-HY-26300',
          quantity: 1,
          price: 680,
          imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
        },
      ],
      itemCount: 2,
      subtotal: 3130,
      workshopFee: 0,
      total: 3130,
      paymentMethod: 'UPI',
      paymentSummary: 'UPI · arjun.mehta@okicici',
      fulfillmentOption: 'ship',
      deliveryAddress: '12th Main, 4th Block Koramangala, Bengaluru',
      deliveryPinCode: '560034',
      freebieApplied: null,
      trackingId: 'TRK-BLR-94810',
      carrierLabel: 'TorqueExpress Local Van',
      etaLabel: 'Expected today by 6:30 PM',
      status: 'Out for Delivery',
      placedAt: now - 2 * DAY_MS,
    },
    {
      id: 'TB-9452',
      customerId: 'cust-demo-1',
      customerEmail: DEMO_CUSTOMER_EMAIL,
      customerName: 'Arjun Mehta',
      outletId: 'out-blr-indiranagar',
      outletName: 'Indiranagar 100ft Bay',
      outletPinCode: '560038',
      regionLabel: 'Bengaluru',
      items: [
        {
          partId: 'ngk-spark-plug',
          name: 'NGK Laser Iridium Spark Plug (Set of 4)',
          oemCode: 'NGK-IR-9024',
          quantity: 1,
          price: 1890,
          imageUrl: '/assets/images/part_spark_plug_1797787700112.jpg',
        },
      ],
      itemCount: 1,
      subtotal: 1890,
      workshopFee: WORKSHOP_FITMENT_FEE,
      total: 1890 + WORKSHOP_FITMENT_FEE,
      paymentMethod: 'Card',
      paymentSummary: 'Card · ending 4242',
      fulfillmentOption: 'workshop',
      workshopSlot: 'Completed · Bay #2',
      deliveryAddress: 'Indiranagar 100ft Bay Service Counter',
      deliveryPinCode: '560038',
      freebieApplied: null,
      trackingId: 'BAY-IND-94520',
      carrierLabel: 'Indiranagar Workshop Bay #2',
      etaLabel: 'Completed 10 days ago',
      status: 'Delivered',
      placedAt: now - 11 * DAY_MS,
      feedback: {
        rating: 5,
        channel: 'Instagram',
        comment:
          'Smooth spark plug installation at Bay #2. Ready in 40 minutes.',
        createdAt: now - 10 * DAY_MS,
      },
    },
    {
      id: 'TB-9418',
      customerId: 'cust-demo-1',
      customerEmail: DEMO_CUSTOMER_EMAIL,
      customerName: 'Arjun Mehta',
      outletId: 'out-blr-koramangala',
      outletName: 'Koramangala Flagship Hub',
      outletPinCode: '560034',
      regionLabel: 'Bengaluru',
      items: [
        {
          partId: 'valeo-clutch-kit',
          name: 'Valeo Heavy-Duty Clutch Plate Assembly',
          oemCode: 'VAL-CL-8284',
          quantity: 1,
          price: 6950,
          imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
        },
      ],
      itemCount: 1,
      subtotal: 6950,
      workshopFee: 0,
      total: 6950,
      paymentMethod: 'COD',
      paymentSummary: 'Cash on Delivery',
      fulfillmentOption: 'ship',
      deliveryAddress: '12th Main, 4th Block Koramangala, Bengaluru',
      deliveryPinCode: '560034',
      freebieApplied: 'Cabin Air Filter (Free)',
      trackingId: 'TRK-BLR-94180',
      carrierLabel: 'BlueDart Surface Express',
      etaLabel: 'Delivered 21 days ago',
      status: 'Delivered',
      placedAt: now - 23 * DAY_MS,
    },
    {
      id: 'TB-9320',
      customerId: 'cust-demo-1',
      customerEmail: DEMO_CUSTOMER_EMAIL,
      customerName: 'Arjun Mehta',
      outletId: 'out-blr-koramangala',
      outletName: 'Koramangala Flagship Hub',
      outletPinCode: '560034',
      regionLabel: 'Bengaluru',
      items: [
        {
          partId: 'mahle-oil-filter',
          name: 'Mahle Spin-On Engine Oil Filter',
          oemCode: 'OEM-HY-26300',
          quantity: 2,
          price: 680,
          imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
        },
      ],
      itemCount: 2,
      subtotal: 1360,
      workshopFee: 0,
      total: 1360,
      paymentMethod: 'UPI',
      paymentSummary: 'UPI · arjun.mehta@okicici',
      fulfillmentOption: 'ship',
      deliveryAddress: '12th Main, 4th Block Koramangala, Bengaluru',
      deliveryPinCode: '560034',
      freebieApplied: null,
      trackingId: 'TRK-BLR-93200',
      carrierLabel: 'TorqueExpress Local Van',
      etaLabel: 'Delivered 44 days ago',
      status: 'Delivered',
      placedAt: now - 46 * DAY_MS,
    },
  ];
}

const INITIAL_PARTS: readonly SparePart[] = [
  {
    id: 'bosch-brake-pad',
    oemCode: 'OEM-MS-41120',
    name: 'Bosch Ceramic Front Brake Pad Set',
    category: 'Braking',
    fitmentLabel: 'Maruti Swift, Baleno, Hyundai i20',
    compatibleMakes: ['Maruti Suzuki', 'Hyundai', 'Tata', 'Kia'],
    price: 2450,
    imageUrl: '/assets/images/part_brake_pad_1797787699752.jpg',
    imageAlt: 'Ceramic front disc brake pad set',
    warranty: '18-month / 30,000 km warranty',
    stockCount: 42,
  },
  {
    id: 'mahle-oil-filter',
    oemCode: 'OEM-HY-26300',
    name: 'Mahle Spin-On Engine Oil Filter',
    category: 'Engine',
    fitmentLabel: 'Hyundai Creta, Kia Seltos, Tata Nexon',
    compatibleMakes: ['Hyundai', 'Kia', 'Tata', 'Maruti Suzuki', 'Mahindra'],
    price: 680,
    imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
    imageAlt: 'Spin-on synthetic engine oil filter',
    warranty: 'OEM sealing spec verified',
    stockCount: 96,
  },
  {
    id: 'ngk-spark-plug',
    oemCode: 'NGK-IR-9024',
    name: 'NGK Laser Iridium Spark Plug (Set of 4)',
    category: 'Engine',
    fitmentLabel: 'Maruti Swift, Honda City, Toyota Glanza',
    compatibleMakes: ['Maruti Suzuki', 'Honda', 'Toyota', 'Hyundai'],
    price: 1890,
    imageUrl: '/assets/images/part_spark_plug_1797787700112.jpg',
    imageAlt: 'Iridium spark plug set of four',
    warranty: '60,000 km service life rated',
    stockCount: 54,
  },
  {
    id: 'valeo-clutch-kit',
    oemCode: 'VAL-CL-8284',
    name: 'Valeo Heavy-Duty Clutch Plate Assembly',
    category: 'Transmission',
    fitmentLabel: 'Mahindra XUV700, Scorpio-N, Tata Harrier',
    compatibleMakes: ['Mahindra', 'Tata', 'Toyota', 'Kia'],
    price: 6950,
    imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
    imageAlt: 'Heavy-duty clutch plate and pressure plate assembly',
    warranty: '24-month OEM drivetrain warranty',
    stockCount: 19,
  },
  {
    id: 'brembo-front-rotor',
    oemCode: 'BRM-RT-5508',
    name: 'Brembo UV-Coated Ventilated Brake Rotor (Pair)',
    category: 'Braking',
    fitmentLabel: 'Hyundai Creta, Kia Seltos, Honda City',
    compatibleMakes: ['Hyundai', 'Kia', 'Honda'],
    price: 5490,
    imageUrl: '/assets/images/part_brake_pad_1797787699752.jpg',
    imageAlt: 'Ventilated front brake disc rotor pair',
    warranty: '24-month anti-corrosion guarantee',
    stockCount: 14,
  },
  {
    id: 'tvs-rear-shoe',
    oemCode: 'TVS-BS-2180',
    name: 'TVS Girling Rear Brake Shoe Kit',
    category: 'Braking',
    fitmentLabel: 'Maruti WagonR, Swift, Baleno',
    compatibleMakes: ['Maruti Suzuki'],
    price: 1120,
    imageUrl: '/assets/images/part_brake_pad_1797787699752.jpg',
    imageAlt: 'Rear drum brake shoe kit',
    warranty: '12-month OEM fitment warranty',
    stockCount: 61,
  },
  {
    id: 'trw-brake-fluid',
    oemCode: 'TRW-DOT4-1L',
    name: 'TRW DOT 4 Synthetic Brake Fluid (1L)',
    category: 'Braking',
    fitmentLabel: 'Universal ABS & ESP Braking Systems',
    compatibleMakes: [
      'Maruti Suzuki',
      'Hyundai',
      'Tata',
      'Mahindra',
      'Kia',
      'Toyota',
      'Honda',
    ],
    price: 540,
    imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
    imageAlt: 'DOT 4 synthetic brake fluid bottle',
    warranty: 'Factory sealed moisture-guard cap',
    stockCount: 120,
  },
  {
    id: 'bosch-rear-pads',
    oemCode: 'BOS-RP-7741',
    name: 'Bosch QuietCast Rear Disc Brake Pads',
    category: 'Braking',
    fitmentLabel: 'Mahindra XUV700, Toyota Fortuner, Safari',
    compatibleMakes: ['Mahindra', 'Toyota', 'Tata'],
    price: 2980,
    imageUrl: '/assets/images/part_brake_pad_1797787699752.jpg',
    imageAlt: 'Rear ceramic disc brake pads',
    warranty: '18-month / 30,000 km warranty',
    stockCount: 4,
  },
  {
    id: 'ate-caliper-pins',
    oemCode: 'ATE-CP-3029',
    name: 'ATE Front Caliper Slider Pin & Boot Kit',
    category: 'Braking',
    fitmentLabel: 'Tata Nexon, Altroz, Punch',
    compatibleMakes: ['Tata', 'Mahindra'],
    price: 890,
    imageUrl: '/assets/images/part_brake_pad_1797787699752.jpg',
    imageAlt: 'Brake caliper slider pin repair kit',
    warranty: '12-month OEM seal rating',
    stockCount: 0,
  },
  {
    id: 'mann-air-filter',
    oemCode: 'MAN-AF-4402',
    name: 'MANN-FILTER Engine Intake Air Filter',
    category: 'Engine',
    fitmentLabel: 'Maruti Brezza, Grand Vitara, Toyota Hyryder',
    compatibleMakes: ['Maruti Suzuki', 'Toyota'],
    price: 740,
    imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
    imageAlt: 'Pleated engine intake air filter',
    warranty: '15,000 km dust-capture spec',
    stockCount: 73,
  },
  {
    id: 'purolator-fuel-filter',
    oemCode: 'PUR-FF-8812',
    name: 'Purolator Common-Rail Diesel Fuel Filter',
    category: 'Engine',
    fitmentLabel: 'Mahindra Scorpio-N, Thar, XUV3XO Diesel',
    compatibleMakes: ['Mahindra', 'Tata'],
    price: 1450,
    imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
    imageAlt: 'Diesel fuel filter cartridge',
    warranty: 'OEM micron filtration certified',
    stockCount: 28,
  },
  {
    id: 'denso-glow-plugs',
    oemCode: 'DEN-GP-5104',
    name: 'Denso Ceramic Diesel Glow Plug (Set of 4)',
    category: 'Engine',
    fitmentLabel: 'Hyundai Creta Diesel, Kia Sonet, Seltos',
    compatibleMakes: ['Hyundai', 'Kia', 'Tata'],
    price: 2650,
    imageUrl: '/assets/images/part_spark_plug_1797787700112.jpg',
    imageAlt: 'Diesel glow plug set of four',
    warranty: '24-month cold-start warranty',
    stockCount: 6,
  },
  {
    id: 'shell-helix-oil',
    oemCode: 'SHL-5W30-4L',
    name: 'Shell Helix Ultra 5W-30 Full Synthetic Oil (4L)',
    category: 'Engine',
    fitmentLabel: 'Petrol & Diesel Turbo Engines',
    compatibleMakes: [
      'Maruti Suzuki',
      'Hyundai',
      'Tata',
      'Mahindra',
      'Kia',
      'Toyota',
      'Honda',
    ],
    price: 3290,
    imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
    imageAlt: 'Synthetic engine oil 4 liter pack',
    warranty: 'API SP / ILSAC GF-6A certified',
    stockCount: 84,
  },
  {
    id: 'gates-serpentine-belt',
    oemCode: 'GAT-6PK-1220',
    name: 'Gates Micro-V Alternator & AC Drive Belt',
    category: 'Engine',
    fitmentLabel: 'Honda City, Amaze, Elevate i-VTEC',
    compatibleMakes: ['Honda', 'Toyota'],
    price: 960,
    imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
    imageAlt: 'EPDM serpentine drive belt',
    warranty: '40,000 km crack-resistant EPDM',
    stockCount: 37,
  },
  {
    id: 'skf-timing-kit',
    oemCode: 'SKF-VKMA-09',
    name: 'SKF Timing Belt & Tensioner Pulley Kit',
    category: 'Engine',
    fitmentLabel: 'Tata Nexon, Harrier, Safari 1.5L/2.0L',
    compatibleMakes: ['Tata', 'Mahindra'],
    price: 4780,
    imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
    imageAlt: 'Timing belt and tensioner kit',
    warranty: '24-month / 60,000 km rating',
    stockCount: 0,
  },
  {
    id: 'lucas-starter-motor',
    oemCode: 'LUC-SM-4041',
    name: 'Lucas-TVS 12V High-Torque Starter Motor',
    category: 'Engine',
    fitmentLabel: 'Maruti Swift, Baleno, Brezza Petrol',
    compatibleMakes: ['Maruti Suzuki', 'Toyota'],
    price: 5890,
    imageUrl: '/assets/images/part_spark_plug_1797787700112.jpg',
    imageAlt: 'High-torque starter motor assembly',
    warranty: '18-month electrical warranty',
    stockCount: 9,
  },
  {
    id: 'luk-dual-mass',
    oemCode: 'LUK-DMF-9100',
    name: 'LuK Dual-Mass Flywheel & Clutch Kit',
    category: 'Transmission',
    fitmentLabel: 'Toyota Innova Hycross, Fortuner Diesel',
    compatibleMakes: ['Toyota'],
    price: 12400,
    imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
    imageAlt: 'Dual-mass flywheel clutch kit',
    warranty: '24-month OEM drivetrain warranty',
    stockCount: 5,
  },
  {
    id: 'exedy-swift-clutch',
    oemCode: 'EXD-MS-6021',
    name: 'Exedy Standard Clutch Kit with Release Bearing',
    category: 'Transmission',
    fitmentLabel: 'Maruti Swift, Dzire, Baleno 1.2L',
    compatibleMakes: ['Maruti Suzuki', 'Toyota'],
    price: 3890,
    imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
    imageAlt: 'Exedy clutch plate and release bearing kit',
    warranty: '18-month OE specification',
    stockCount: 31,
  },
  {
    id: 'aisin-atf-fluid',
    oemCode: 'ASN-ATF-4L',
    name: 'Aisin AFW+ Synthetic Automatic Gearbox Oil (4L)',
    category: 'Transmission',
    fitmentLabel: 'Hyundai, Kia, Honda & Toyota Torque Converters',
    compatibleMakes: ['Hyundai', 'Kia', 'Honda', 'Toyota'],
    price: 3450,
    imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
    imageAlt: 'Automatic transmission fluid pack',
    warranty: 'OEM thermal shear certified',
    stockCount: 44,
  },
  {
    id: 'spicer-cv-axle',
    oemCode: 'SPC-CV-3318',
    name: 'Dana Spicer Front Drive Shaft CV Axle (LH)',
    category: 'Transmission',
    fitmentLabel: 'Hyundai i20, Venue, Kia Sonet',
    compatibleMakes: ['Hyundai', 'Kia'],
    price: 4990,
    imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
    imageAlt: 'Front constant velocity drive axle',
    warranty: '18-month joint warranty',
    stockCount: 11,
  },
  {
    id: 'nsk-wheel-hub',
    oemCode: 'NSK-HB-7290',
    name: 'NSK Sealed Front Wheel Hub Bearing Assembly',
    category: 'Transmission',
    fitmentLabel: 'Honda City, Elevate, Amaze',
    compatibleMakes: ['Honda'],
    price: 2790,
    imageUrl: '/assets/images/part_clutch_kit_1797787701556.jpg',
    imageAlt: 'Front wheel hub bearing unit',
    warranty: '24-month low-friction bearing',
    stockCount: 23,
  },
  {
    id: 'int-3d-mats',
    oemCode: 'INT-MAT-7D01',
    name: 'All-Weather 3D TPE Floor Mat Set (5-Piece)',
    category: 'Interior',
    fitmentLabel: 'Custom-Fit for Creta, Seltos, Nexon, Swift',
    compatibleMakes: ['Hyundai', 'Kia', 'Tata', 'Maruti Suzuki'],
    price: 2890,
    imageUrl: '/assets/images/part_interior_kit_1797881330372.jpg',
    imageAlt: 'Tailored charcoal 3D floor mat and cabin accessories',
    warranty: '24-month odorless TPE warranty',
    stockCount: 48,
  },
  {
    id: 'int-leather-steering',
    oemCode: 'INT-STR-2204',
    name: 'Perforated Leather Stitch-On Steering Wrap',
    category: 'Interior',
    fitmentLabel: 'Universal 37–38 cm OEM Steering Wheels',
    compatibleMakes: [
      'Maruti Suzuki',
      'Hyundai',
      'Tata',
      'Mahindra',
      'Kia',
      'Toyota',
      'Honda',
    ],
    price: 1190,
    imageUrl: '/assets/images/part_interior_kit_1797881330372.jpg',
    imageAlt: 'Perforated black leather steering wheel wrap',
    warranty: '12-month stitch & grip warranty',
    stockCount: 66,
  },
  {
    id: 'int-aluminum-pedals',
    oemCode: 'INT-PDL-4012',
    name: 'Brushed Aluminum Sport Pedal Cover Set',
    category: 'Interior',
    fitmentLabel: 'Manual Transmission · Swift, i20, Altroz, City',
    compatibleMakes: ['Maruti Suzuki', 'Hyundai', 'Tata', 'Honda'],
    price: 990,
    imageUrl: '/assets/images/part_interior_kit_1797881330372.jpg',
    imageAlt: 'Brushed aluminum anti-slip car pedal set',
    warranty: 'No-drill clamp fitment',
    stockCount: 39,
  },
  {
    id: 'int-cabin-hepa',
    oemCode: 'INT-CAB-9902',
    name: 'Activated Carbon HEPA Cabin Air Filter',
    category: 'Interior',
    fitmentLabel: 'Hyundai Creta, Venue, Kia Carens, Seltos',
    compatibleMakes: ['Hyundai', 'Kia', 'Maruti Suzuki', 'Tata'],
    price: 780,
    imageUrl: '/assets/images/part_oil_filter_1797787700786.jpg',
    imageAlt: 'Activated carbon HEPA cabin air filter',
    warranty: 'PM2.5 & odor filtration verified',
    stockCount: 105,
  },
  {
    id: 'int-ambient-kit',
    oemCode: 'INT-AMB-6400',
    name: 'OEM-Style Recessed Ambient Light Strip Kit',
    category: 'Interior',
    fitmentLabel: '12V Plug-Play for XUV700, Harrier, Innova',
    compatibleMakes: ['Mahindra', 'Tata', 'Toyota', 'Kia'],
    price: 2290,
    imageUrl: '/assets/images/part_interior_kit_1797881330372.jpg',
    imageAlt: 'Car interior ambient LED lighting kit',
    warranty: '12-month controller warranty',
    stockCount: 16,
  },
  {
    id: 'int-armrest-cushion',
    oemCode: 'INT-ARM-1507',
    name: 'Memory Foam Center Console Armrest Pad',
    category: 'Interior',
    fitmentLabel: 'Universal Compact SUV & Hatchback Fit',
    compatibleMakes: ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Honda'],
    price: 690,
    imageUrl: '/assets/images/part_interior_kit_1797881330372.jpg',
    imageAlt: 'Charcoal leatherette armrest cushion',
    warranty: 'Easy elastic strap install',
    stockCount: 3,
  },
  {
    id: 'ext-led-headlight',
    oemCode: 'EXT-LED-8801',
    name: 'Crystal Projector LED Headlight Assembly (LH)',
    category: 'Exterior',
    fitmentLabel: 'Maruti Baleno, Hyundai i20, Honda City',
    compatibleMakes: ['Maruti Suzuki', 'Hyundai', 'Honda'],
    price: 7450,
    imageUrl: '/assets/images/part_exterior_clean_1797881343975.jpg',
    imageAlt: 'Projector LED car headlight assembly',
    warranty: '18-month DRL & beam warranty',
    stockCount: 12,
  },
  {
    id: 'ext-aero-wipers',
    oemCode: 'EXT-WPR-2416',
    name: 'Frameless Graphite-Coated Wiper Blade Pair',
    category: 'Exterior',
    fitmentLabel: 'Universal Hook-Arm · 24" + 16" Combo',
    compatibleMakes: [
      'Maruti Suzuki',
      'Hyundai',
      'Tata',
      'Mahindra',
      'Kia',
      'Toyota',
      'Honda',
    ],
    price: 790,
    imageUrl: '/assets/images/part_exterior_clean_1797881343975.jpg',
    imageAlt: 'Frameless black aerodynamic wiper blades',
    warranty: 'Streak-free monsoon rubber spec',
    stockCount: 112,
  },
  {
    id: 'ext-mirror-housing',
    oemCode: 'EXT-ORVM-312',
    name: 'Gloss Graphite Wing Mirror Cover Housing (Pair)',
    category: 'Exterior',
    fitmentLabel: 'Tata Nexon, Altroz, Mahindra XUV3XO',
    compatibleMakes: ['Tata', 'Mahindra'],
    price: 1590,
    imageUrl: '/assets/images/part_exterior_clean_1797881343975.jpg',
    imageAlt: 'Glossy graphite side wing mirror housing',
    warranty: 'UV-resistant automotive ABS',
    stockCount: 27,
  },
  {
    id: 'ext-mudguard-set',
    oemCode: 'EXT-MUD-5011',
    name: 'Molded Flexible Splash Guard Set (4-Piece)',
    category: 'Exterior',
    fitmentLabel: 'Toyota Fortuner, Hyryder, Kia Carens',
    compatibleMakes: ['Toyota', 'Kia', 'Mahindra'],
    price: 840,
    imageUrl: '/assets/images/part_exterior_clean_1797881343975.jpg',
    imageAlt: 'Exterior molded mudflap splash guards',
    warranty: 'OEM screw-mount clips included',
    stockCount: 52,
  },
  {
    id: 'ext-rain-visor',
    oemCode: 'EXT-VIS-4490',
    name: 'Smoked Acrylic Door Rain Visor Kit (4-Piece)',
    category: 'Exterior',
    fitmentLabel: 'Hyundai Creta, Kia Seltos, Maruti Brezza',
    compatibleMakes: ['Hyundai', 'Kia', 'Maruti Suzuki'],
    price: 1350,
    imageUrl: '/assets/images/part_exterior_clean_1797881343975.jpg',
    imageAlt: 'Smoked door window rain visor deflectors',
    warranty: '3M automotive tape pre-applied',
    stockCount: 0,
  },
];

const INITIAL_OFFERS: Record<RegionKey, RegionalOffer> = {
  bengaluru: {
    id: 'offer-blr',
    regionKey: 'bengaluru',
    regionLabel: 'Bengaluru',
    title:
      'Bengaluru Regional Freebie: Free Cabin Air Filter on Orders Above ₹3,499',
    sub: 'Valid at Koramangala Hub & doorstep delivery across 560xxx PIN codes until 31 Dec 2026.',
    threshold: 3499,
    freebieItem: 'Cabin Air Filter (Free)',
    items: [
      'Free Cabin Air Filter on ₹3,499+ orders (Koramangala)',
      '15% off Brake Pad + Rotor installation at Bengaluru bays',
    ],
  },
  delhi: {
    id: 'offer-del',
    regionKey: 'delhi',
    regionLabel: 'Delhi NCR',
    title:
      'Delhi NCR Offer: Free Wiper Blade Pair + 10% Off Winter Engine Oil Kit',
    sub: 'Valid at Karol Bagh & Gurugram hubs across 110xxx / 122xxx PIN codes.',
    threshold: 2999,
    freebieItem: 'Bosch Wiper Blade Pair (Free)',
    items: [
      'Free Bosch Wiper Blade Pair on ₹2,999+ orders',
      'Flat ₹500 off Clutch & Flywheel service in Delhi NCR',
    ],
  },
  pune: {
    id: 'offer-pun',
    regionKey: 'pune',
    regionLabel: 'Pune',
    title: 'Pune Hub Freebie: Complimentary Coolant Top-Up & Alignment Check',
    sub: 'Valid at Baner Hub & PCMC express delivery zones.',
    threshold: 1999,
    freebieItem: '1L Coolant Top-Up (Free)',
    items: [
      'Free 1L Coolant Top-Up with any Engine Filter kit',
      'Same-day express courier across Baner, Kothrud & Wakad',
    ],
  },
  mumbai: {
    id: 'offer-mum',
    regionKey: 'mumbai',
    regionLabel: 'Mumbai',
    title:
      'Mumbai Offer: Free Monsoon Brake Inspection + 12% Off Spark Plugs',
    sub: 'Valid at Andheri East hub & MMR delivery zones.',
    threshold: 2499,
    freebieItem: '12-Point Brake Inspection (Free)',
    items: [
      'Free 12-point Brake Pad thickness inspection at Andheri East',
      '12% instant discount on NGK Iridium Spark Plug sets',
    ],
  },
  kolkata: {
    id: 'offer-kol',
    regionKey: 'kolkata',
    regionLabel: 'Kolkata',
    title:
      'Kolkata Regional Freebie: Free Windshield Wash Kit on Orders Above ₹2,799',
    sub: 'Valid at Salt Lake Sector V hub & doorstep delivery across 700xxx PIN codes.',
    threshold: 2799,
    freebieItem: 'Windshield Wash & Microfiber Kit (Free)',
    items: [
      'Free Windshield Wash Kit on ₹2,799+ orders (Salt Lake)',
      'Flat ₹350 off Periodic Oil & Filter service across Kolkata',
    ],
  },
};

const INITIAL_SALES_RECORDS: readonly SalesRecord[] = [
  {
    id: 'TB-9482',
    car: 'Tata Nexon XZ+',
    service: 'Clutch Assembly & Synthetic Oil Service',
    region: 'Bengaluru',
    amount: 11850,
    dateLabel: 'Today · 10:15 AM',
  },
  {
    id: 'TB-9483',
    car: 'Maruti Suzuki Swift ZXi',
    service: 'Bosch Ceramic Front Brake Pads + Rotor',
    region: 'Delhi NCR',
    amount: 4920,
    dateLabel: 'Today · 09:40 AM',
  },
  {
    id: 'TB-9484',
    car: 'Mahindra XUV700 Diesel',
    service: 'Fuel Injector Cleaning & Air Filter',
    region: 'Pune',
    amount: 6400,
    dateLabel: 'Yesterday',
  },
  {
    id: 'TB-9485',
    car: 'Hyundai Creta SX(O)',
    service: 'NGK Iridium Spark Plugs + Coolant Flush',
    region: 'Mumbai',
    amount: 3890,
    dateLabel: 'Yesterday',
  },
];

const INITIAL_REVIEWS: readonly SocialReview[] = [
  {
    id: 'rev-1',
    channel: 'Instagram',
    region: 'Bengaluru',
    outletId: 'out-blr-koramangala',
    outletName: 'Koramangala Flagship Hub',
    rating: '5.0 ★',
    quote:
      'Ordered front brake pads for my 2022 Maruti Swift ZXi. Got the free cabin filter bonus and same-evening fitment right at Koramangala.',
    author: 'Rohan Kulkarni',
    handle: '@rohan_drives',
    vehicleAndPart: 'Maruti Swift ZXi — Bosch Ceramic Brake Pads',
    createdAt: 1734600000000,
    featured: true,
    hidden: false,
    reply: 'Glad the same-evening fitment went smoothly, Rohan!',
  },
  {
    id: 'rev-2',
    channel: 'X (Twitter)',
    region: 'Delhi NCR',
    outletId: 'out-del-karolbagh',
    outletName: 'Karol Bagh Main Depot',
    rating: '4.9 ★',
    quote:
      'Matched my Mahindra XUV700 Diesel clutch assembly by exact model. Zero guesswork, instant GST invoice, and fast counter pickup.',
    author: 'Ananya Verma',
    handle: '@ananya_v',
    vehicleAndPart: 'Mahindra XUV700 — Valeo Clutch Assembly',
    createdAt: 1734510000000,
    featured: true,
    hidden: false,
  },
  {
    id: 'rev-3',
    channel: 'WhatsApp',
    region: 'Kolkata',
    outletId: 'out-kol-saltlake',
    outletName: 'Salt Lake Sector V Hub',
    rating: '4.8 ★',
    quote:
      'Picked up Mahle oil filters and NGK plugs from Salt Lake Sector V hub within 45 minutes. Authentic factory-sealed boxes.',
    author: 'Sourav Chatterjee',
    handle: '@sourav_kol',
    vehicleAndPart: 'Hyundai Creta — Oil Filter & Spark Plugs',
    createdAt: 1734430000000,
    featured: false,
    hidden: false,
  },
  {
    id: 'rev-4',
    channel: 'Instagram',
    region: 'Pune',
    outletId: 'out-pun-baner',
    outletName: 'Baner High Street Hub',
    rating: '5.0 ★',
    quote:
      'Baner workshop team replaced my Tata Nexon brake pads and honored the free coolant top-up without any hassle.',
    author: 'Meera Joshi',
    handle: '@meera_punedrives',
    vehicleAndPart: 'Tata Nexon — Brake Pad Set',
    createdAt: 1734350000000,
    featured: false,
    hidden: false,
  },
  {
    id: 'rev-5',
    channel: 'Instagram',
    region: 'Mumbai',
    outletId: 'out-mum-andheri',
    outletName: 'Andheri East Central Hub',
    rating: '5.0 ★',
    quote:
      'The 3D TPE floor mats and LED headlight assembly arrived perfectly packed in Andheri East within 3 hours.',
    author: 'Kabir Malhotra',
    handle: '@kabir_mmr',
    vehicleAndPart: 'Honda City — 3D Floor Mats & LED Headlight',
    createdAt: 1734290000000,
    featured: true,
    hidden: false,
    reply: 'Thank you Kabir! Always here for your City.',
  },
  {
    id: 'rev-6',
    channel: 'WhatsApp',
    region: 'Bengaluru',
    outletId: 'out-blr-indiranagar',
    outletName: 'Indiranagar 100ft Bay',
    rating: '4.9 ★',
    quote:
      'Switched my pickup outlet to Indiranagar 100ft Bay and immediately got the complimentary brake check on my Creta order.',
    author: 'Divya Menon',
    handle: '@divya_blr',
    vehicleAndPart: 'Hyundai Creta — HEPA Cabin Filter & Wipers',
    createdAt: 1734210000000,
    featured: false,
    hidden: false,
  },
];

const INITIAL_PAYROLL: readonly EmployeePayroll[] = [
  {
    id: 'emp-1',
    employeeCode: 'TB-EMP-101',
    name: 'Suresh Nair',
    role: 'Lead Technician',
    region: 'Bengaluru',
    phone: '+91 98450 22110',
    email: 'suresh.nair@torquebazaar.in',
    joiningDate: '2024-03-15',
    amount: 48500,
    bonus: 2500,
    status: 'Active',
    paid: true,
  },
  {
    id: 'emp-2',
    employeeCode: 'TB-EMP-102',
    name: 'Kavita Deshmukh',
    role: 'Parts Advisor',
    region: 'Pune',
    phone: '+91 98221 44318',
    email: 'kavita.d@torquebazaar.in',
    joiningDate: '2024-06-01',
    amount: 36000,
    bonus: 1500,
    status: 'Active',
    paid: true,
  },
  {
    id: 'emp-3',
    employeeCode: 'TB-EMP-103',
    name: 'Imran Sheikh',
    role: 'Service Bay Specialist',
    region: 'Mumbai',
    phone: '+91 98204 77612',
    email: 'imran.s@torquebazaar.in',
    joiningDate: '2024-09-12',
    amount: 42000,
    bonus: 0,
    status: 'Active',
    paid: false,
  },
  {
    id: 'emp-4',
    employeeCode: 'TB-EMP-104',
    name: 'Anirban Ghosh',
    role: 'Hub Dispatch Lead',
    region: 'Kolkata',
    phone: '+91 98301 55429',
    email: 'anirban.g@torquebazaar.in',
    joiningDate: '2025-01-20',
    amount: 44000,
    bonus: 2000,
    status: 'Active',
    paid: true,
  },
  {
    id: 'emp-5',
    employeeCode: 'TB-EMP-105',
    name: 'Rajesh Yadav',
    role: 'Diagnostic Specialist',
    region: 'Delhi NCR',
    phone: '+91 98112 66845',
    email: 'rajesh.y@torquebazaar.in',
    joiningDate: '2025-04-08',
    amount: 46500,
    bonus: 0,
    status: 'On Leave',
    paid: false,
  },
  {
    id: 'emp-6',
    employeeCode: 'TB-EMP-106',
    name: 'Priya Menon',
    role: 'Inventory Coordinator',
    region: 'Bengaluru',
    phone: '+91 98455 31904',
    email: 'priya.m@torquebazaar.in',
    joiningDate: '2025-08-19',
    amount: 39000,
    bonus: 2500,
    status: 'Active',
    paid: true,
  },
];

const INITIAL_ADMIN_OFFER_NOTES: readonly {
  readonly id: string;
  readonly region: string;
  readonly regionKey: RegionKey;
  readonly title: string;
}[] = [
  {
    id: 'note-1',
    region: 'Bengaluru',
    regionKey: 'bengaluru',
    title: 'Free Cabin Air Filter (₹3,499+)',
  },
  {
    id: 'note-2',
    region: 'Delhi NCR',
    regionKey: 'delhi',
    title: '10% Off Winter Oil Kit',
  },
  {
    id: 'note-3',
    region: 'Kolkata',
    regionKey: 'kolkata',
    title: 'Free Windshield Wash Kit (₹2,799+)',
  },
];

interface PersistedState {
  selectedRegion: RegionKey;
  selectedOutletId?: string;
  outlets?: CityOutlet[];
  customers?: CustomerAccount[];
  customerOrders?: CustomerOrder[];
  systemUsers?: SystemUser[];
  attendanceRecords?: AttendanceRecord[];
  customCarMakes?: string[];
  parts?: SparePart[];
  cart: {partId: string; quantity: number}[];
  freebieApplied: boolean;
  salesRecords: SalesRecord[];
  reviews: SocialReview[];
  payroll: EmployeePayroll[];
  offers: Record<RegionKey, RegionalOffer>;
  adminOfferNotes: {
    id: string;
    region: string;
    regionKey: RegionKey;
    title: string;
  }[];
  orderCounter: number;
  employeeCounter?: number;
}

const BASE_SALES_TOTAL = INITIAL_SALES_RECORDS.reduce(
  (sum, r) => sum + r.amount,
  0,
);

@Injectable({
  providedIn: 'root',
})
export class TorqueStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  // Theme
  readonly isDark = signal(false);

  // Staff / Admin Role-Based Auth
  readonly systemUsers = signal<readonly SystemUser[]>(INITIAL_SYSTEM_USERS);
  readonly attendanceRecords = signal<readonly AttendanceRecord[]>(
    INITIAL_ATTENDANCE_RECORDS,
  );
  readonly customCarMakes = signal<readonly string[]>([]);
  readonly carMakes = computed<readonly string[]>(() => {
    const merged = [...CAR_MAKES];
    for (const make of this.customCarMakes()) {
      if (!merged.some((m) => m.toLowerCase() === make.toLowerCase())) {
        merged.push(make);
      }
    }
    return merged;
  });
  readonly currentStaffUser = signal<SystemUser | null>(null);
  readonly isAdminAuthenticated = computed(() => this.currentStaffUser() !== null);
  readonly adminEmail = computed(() => this.currentStaffUser()?.email ?? null);
  readonly currentStaffRole = computed<StaffRole | null>(
    () => this.currentStaffUser()?.role ?? null,
  );
  readonly currentStaffOutlet = computed<CityOutlet | null>(() => {
    const user = this.currentStaffUser();
    if (!user) return null;
    return this.outlets().find((o) => o.id === user.outletId) ?? null;
  });
  readonly currentStaffCityLabel = computed<string>(() => {
    const user = this.currentStaffUser();
    if (!user) return '';
    return (
      REGION_OPTIONS.find((r) => r.key === user.cityKey)?.shortLabel ??
      user.cityKey
    );
  });
  readonly isOutletScopedManager = computed(() => {
    const role = this.currentStaffRole();
    return role === 'Outlet Manager' || role === 'Store Sales-Manager';
  });

  // Customer Auth (Social Login + Register) & Order History
  readonly customerUser = signal<CustomerAccount | null>(null);
  readonly registeredCustomers = signal<readonly CustomerAccount[]>(INITIAL_CUSTOMERS);
  readonly customerOrders = signal<readonly CustomerOrder[]>(
    buildInitialCustomerOrders(),
  );
  readonly isCustomerLoggedIn = computed(() => this.customerUser() !== null);
  readonly currentCustomerOrders = computed(() => {
    const user = this.customerUser();
    if (!user) return [];
    const email = user.email.toLowerCase();
    return this.customerOrders()
      .filter(
        (o) =>
          o.customerId === user.id || o.customerEmail.toLowerCase() === email,
      )
      .sort((a, b) => b.placedAt - a.placedAt);
  });

  // Catalog
  readonly parts = signal<readonly SparePart[]>(INITIAL_PARTS);

  // Vehicle Finder & Catalog Controls
  readonly selectedMake = signal('Maruti Suzuki');
  readonly selectedModel = signal('Swift (2018–2026)');
  readonly selectedFuel = signal('1.2L Petrol');
  readonly filterByMakeEnabled = signal(false);
  readonly catalogMakeFilter = signal<string>('all');
  readonly selectedCategory = signal<PartCategory>('all');
  readonly catalogSort = signal<PartSortOption>('featured');
  readonly catalogPageSize = signal<number>(20);
  readonly catalogPage = signal<number>(1);

  // Region, Multi-Outlet & Offers
  readonly selectedRegion = signal<RegionKey>('bengaluru');
  readonly outlets = signal<readonly CityOutlet[]>(INITIAL_OUTLETS);
  readonly selectedOutletId = signal<string>(INITIAL_OUTLETS[0].id);
  readonly offersByRegion =
    signal<Record<RegionKey, RegionalOffer>>(INITIAL_OFFERS);
  readonly adminOfferNotes = signal<
    readonly {
      readonly id: string;
      readonly region: string;
      readonly regionKey: RegionKey;
      readonly title: string;
    }[]
  >(INITIAL_ADMIN_OFFER_NOTES);
  readonly freebieApplied = signal(false);
  readonly selectedFreebieId = signal<string | null>(null);

  // Cart & Checkout
  readonly cart = signal<readonly CartItem[]>([
    {part: INITIAL_PARTS[0], quantity: 1},
    {part: INITIAL_PARTS[1], quantity: 1},
  ]);
  readonly lastOrder = signal<OrderConfirmation | null>(null);

  // Reviews & Social Pulse
  readonly reviews = signal<readonly SocialReview[]>(INITIAL_REVIEWS);

  // Visible reviews for customer storefront (excludes hidden ones)
  readonly visibleReviews = computed(() =>
    this.reviews().filter((r) => !r.hidden),
  );

  // Admin Ops State
  readonly salesRecords = signal<readonly SalesRecord[]>(INITIAL_SALES_RECORDS);
  readonly payroll = signal<readonly EmployeePayroll[]>(INITIAL_PAYROLL);
  readonly selectedPeriod = signal<SalesPeriod>('monthly');
  private readonly orderCounter = signal(9486);
  private readonly employeeCounter = signal(107);

  // Derived selectors
  readonly availableModels = computed(
    () => MODELS_BY_MAKE[this.selectedMake()] ?? ['Standard'],
  );

  readonly activeFitmentSummary = computed(
    () =>
      `Showing verified parts for: ${this.selectedMake()} ${this.selectedModel()} • ${this.selectedFuel()}`,
  );

  readonly currentRegionOption = computed(
    () =>
      REGION_OPTIONS.find((r) => r.key === this.selectedRegion()) ??
      REGION_OPTIONS[0],
  );

  readonly cityOutlets = computed(() =>
    this.outlets().filter((o) => o.cityKey === this.selectedRegion()),
  );

  readonly currentOutlet = computed(() => {
    const inCity = this.cityOutlets();
    return (
      inCity.find((o) => o.id === this.selectedOutletId()) ??
      inCity[0] ??
      this.outlets()[0]
    );
  });

  readonly currentFreebies = computed<readonly RegionalOffer[]>(() => {
    const region = this.currentRegionOption();
    const outlet = this.currentOutlet();
    const regional = this.offersByRegion()[region.key];
    return buildOutletFreebies(outlet, regional);
  });

  readonly currentOffer = computed<RegionalOffer>(() => {
    const list = this.currentFreebies();
    const selectedId = this.selectedFreebieId();
    if (selectedId) {
      const found = list.find((item) => item.id === selectedId);
      if (found) return found;
    }
    return list[0];
  });

  readonly filteredParts = computed(() => {
    const category = this.selectedCategory();
    const makeFilter = this.catalogMakeFilter();
    const sort = this.catalogSort();

    const filtered = this.parts().filter((part) => {
      const catMatch = category === 'all' || part.category === category;
      const makeMatch =
        makeFilter === 'all' || part.compatibleMakes.includes(makeFilter);
      return catMatch && makeMatch;
    });

    if (sort === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sort === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sort === 'stock-desc') {
      return [...filtered].sort((a, b) => b.stockCount - a.stockCount);
    }
    if (sort === 'available-first') {
      return [...filtered].sort((a, b) => {
        const aAvail = a.stockCount > 0 ? 1 : 0;
        const bAvail = b.stockCount > 0 ? 1 : 0;
        if (bAvail !== aAvail) return bAvail - aAvail;
        return b.stockCount - a.stockCount;
      });
    }
    return filtered;
  });

  readonly totalCatalogPages = computed(() => {
    const total = this.filteredParts().length;
    const size = Math.max(1, this.catalogPageSize());
    return Math.max(1, Math.ceil(total / size));
  });

  readonly safeCatalogPage = computed(() =>
    Math.min(this.totalCatalogPages(), Math.max(1, this.catalogPage())),
  );

  readonly paginatedParts = computed(() => {
    const size = Math.max(1, this.catalogPageSize());
    const page = this.safeCatalogPage();
    const start = (page - 1) * size;
    return this.filteredParts().slice(start, start + size);
  });

  readonly catalogRangeLabel = computed(() => {
    const total = this.filteredParts().length;
    if (total === 0) return '0 of 0 parts';
    const size = Math.max(1, this.catalogPageSize());
    const page = this.safeCatalogPage();
    const start = (page - 1) * size + 1;
    const end = Math.min(total, page * size);
    return `Showing ${start}–${end} of ${total} parts`;
  });

  readonly interiorParts = computed(() =>
    this.parts().filter((p) => p.category === 'Interior'),
  );

  readonly exteriorParts = computed(() =>
    this.parts().filter((p) => p.category === 'Exterior'),
  );

  readonly cartCount = computed(() =>
    this.cart().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly cartSubtotal = computed(() =>
    this.cart().reduce((sum, item) => sum + item.part.price * item.quantity, 0),
  );

  readonly cartGstAmount = computed(() =>
    Math.round(this.cartSubtotal() * 0.18),
  );

  readonly qualifiesForFreebie = computed(
    () =>
      this.cartSubtotal() >= this.currentOffer().threshold ||
      this.freebieApplied(),
  );

  readonly cartRemainingForFreebie = computed(() =>
    Math.max(0, this.currentOffer().threshold - this.cartSubtotal()),
  );

  // Admin KPI calculations combining Stitch baseline + live record delta
  readonly salesDeltaAmount = computed(() => {
    const currentSum = this.salesRecords().reduce((sum, r) => sum + r.amount, 0);
    return currentSum - BASE_SALES_TOTAL;
  });

  readonly salesCountDelta = computed(
    () => this.salesRecords().length - INITIAL_SALES_RECORDS.length,
  );

  readonly kpiMetrics = computed(() => {
    const period = this.selectedPeriod();
    const amtDelta = this.salesDeltaAmount();
    const countDelta = this.salesCountDelta();
    const base =
      period === 'daily'
        ? {rev: 58400, delta: '+9.2% vs yesterday', srv: 7}
        : period === 'weekly'
          ? {rev: 374900, delta: '+14.1% vs last week', srv: 41}
          : {rev: 1482400, delta: '+18.4% vs previous period', srv: 164};

    const revenue = Math.max(0, base.rev + amtDelta);
    const services = Math.max(0, base.srv + countDelta);

    return {
      revenue,
      revenueFormatted: `₹${this.formatInr(revenue)}`,
      revenueCompact:
        revenue >= 100000
          ? `₹${(revenue / 100000).toFixed(2)}L`
          : `₹${this.formatInr(revenue)}`,
      deltaLabel: base.delta,
      services,
      servicesLabel: `${services} Cars`,
    };
  });

  readonly socialStats = computed(() => {
    const all = this.reviews();
    const extraCount = Math.max(0, all.length - INITIAL_REVIEWS.length);
    const igCount =
      all.filter(
        (r) =>
          r.channel === 'Instagram' ||
          r.postedChannels?.includes('Instagram') === true,
      ).length - 2;
    const xCount =
      all.filter(
        (r) =>
          r.channel === 'X (Twitter)' ||
          r.postedChannels?.includes('X (Twitter)') === true,
      ).length - 1;
    const waCount =
      all.filter(
        (r) =>
          r.channel === 'WhatsApp' ||
          r.postedChannels?.includes('WhatsApp') === true,
      ).length - 1;
    const googleCount = all.filter(
      (r) =>
        r.channel === 'Google Reviews' ||
        r.postedChannels?.includes('Google Reviews') === true,
    ).length;
    const totalShares = 312 + extraCount;
    const latest = all[0];
    return {
      totalShares,
      instagramShares: 148 + igCount,
      xMentions: 94 + xCount,
      whatsappReferrals: 70 + waCount,
      googleReviews: 46 + googleCount,
      sentimentPct: '94.2% Positive',
      featuredCount: all.filter((r) => r.featured).length,
      hiddenCount: all.filter((r) => r.hidden).length,
      latestSummary: latest
        ? `Latest: ${latest.handle} praised ${latest.vehicleAndPart} in ${latest.region}.`
        : 'Latest: @rohan_drives praised Swift brake fitment in Bengaluru.',
    };
  });

  readonly payrollSummary = computed(() => {
    const list = this.payroll();
    const total = list.reduce((sum, emp) => sum + emp.amount + emp.bonus, 0);
    const paidTotal = list
      .filter((emp) => emp.paid)
      .reduce((sum, emp) => sum + emp.amount + emp.bonus, 0);
    const pendingTotal = list
      .filter((emp) => !emp.paid)
      .reduce((sum, emp) => sum + emp.amount + emp.bonus, 0);
    const pendingCount = list.filter((emp) => !emp.paid).length;
    const activeCount = list.filter((emp) => emp.status === 'Active').length;
    const onLeaveCount = list.filter((emp) => emp.status === 'On Leave').length;
    const avgSalary =
      list.length > 0
        ? Math.round(list.reduce((s, e) => s + e.amount, 0) / list.length)
        : 0;
    return {
      total,
      paidTotal,
      pendingTotal,
      formatted: `₹${this.formatInr(total)}`,
      paidFormatted: `₹${this.formatInr(paidTotal)}`,
      pendingFormatted: `₹${this.formatInr(pendingTotal)}`,
      avgFormatted: `₹${this.formatInr(avgSalary)}`,
      compact: `₹${(total / 100000).toFixed(2)}L`,
      pendingCount,
      staffCount: list.length,
      activeCount,
      onLeaveCount,
    };
  });

  private initialized = false;

  constructor() {
    if (this.isBrowser) {
      this.hydrateFromStorage();
      this.initialized = true;

      effect(() => {
        const dark = this.isDark();
        this.document.documentElement.classList.toggle('dark', dark);
        try {
          localStorage.setItem(STORAGE_KEY_THEME, dark ? 'dark' : 'light');
        } catch {
          // Ignore storage quota errors
        }
      });

      effect(() => {
        const payload: PersistedState = {
          selectedRegion: this.selectedRegion(),
          selectedOutletId: this.selectedOutletId(),
          outlets: [...this.outlets()],
          customers: [...this.registeredCustomers()],
          customerOrders: [...this.customerOrders()],
          systemUsers: [...this.systemUsers()],
          attendanceRecords: [...this.attendanceRecords()],
          customCarMakes: [...this.customCarMakes()],
          parts: [...this.parts()],
          cart: this.cart().map((item) => ({
            partId: item.part.id,
            quantity: item.quantity,
          })),
          freebieApplied: this.freebieApplied(),
          salesRecords: [...this.salesRecords()],
          reviews: [...this.reviews()],
          payroll: [...this.payroll()],
          offers: this.offersByRegion(),
          adminOfferNotes: [...this.adminOfferNotes()],
          orderCounter: this.orderCounter(),
          employeeCounter: this.employeeCounter(),
        };
        if (!this.initialized) return;
        try {
          localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(payload));
        } catch {
          // Ignore storage errors
        }
      });
    }
  }

  private hydrateFromStorage(): void {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
      if (savedTheme === 'dark') {
        this.isDark.set(true);
        this.document.documentElement.classList.add('dark');
      }

      const raw = localStorage.getItem(STORAGE_KEY_STATE);
      const savedAdminSession = localStorage.getItem(STORAGE_KEY_ADMIN_SESSION);

      if (!raw) {
        if (savedAdminSession) {
          const staff = this.systemUsers().find(
            (u) =>
              (u.id === savedAdminSession || u.email === savedAdminSession) &&
              u.active,
          );
          if (staff) {
            this.currentStaffUser.set(staff);
          }
        }
        return;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedState>;

      if (Array.isArray(parsed.systemUsers) && parsed.systemUsers.length > 0) {
        const seedById = new Map(INITIAL_SYSTEM_USERS.map((u) => [u.id, u]));
        const hydratedUsers = parsed.systemUsers.map((u) => {
          const seed = seedById.get(u.id);
          return seed ? {...seed, ...u} : u;
        });
        const existingUserIds = new Set(hydratedUsers.map((u) => u.id));
        const missingUsers = INITIAL_SYSTEM_USERS.filter(
          (u) => !existingUserIds.has(u.id),
        );
        this.systemUsers.set([...hydratedUsers, ...missingUsers]);
      }
      if (
        Array.isArray(parsed.attendanceRecords) &&
        parsed.attendanceRecords.length > 0
      ) {
        this.attendanceRecords.set(parsed.attendanceRecords);
      }
      if (Array.isArray(parsed.customCarMakes)) {
        this.customCarMakes.set(
          parsed.customCarMakes.filter(
            (m): m is string => typeof m === 'string' && m.trim().length > 0,
          ),
        );
      }
      if (savedAdminSession) {
        const staff = this.systemUsers().find(
          (u) =>
            (u.id === savedAdminSession || u.email === savedAdminSession) &&
            u.active,
        );
        if (staff) {
          this.currentStaffUser.set(staff);
        }
      }

      if (Array.isArray(parsed.customers) && parsed.customers.length > 0) {
        this.registeredCustomers.set(parsed.customers);
      }
      if (
        Array.isArray(parsed.customerOrders) &&
        parsed.customerOrders.length > 0
      ) {
        this.customerOrders.set(parsed.customerOrders);
      }
      const savedCustomerId = localStorage.getItem(STORAGE_KEY_CUSTOMER_SESSION);
      if (savedCustomerId) {
        const matchedCustomer = this.registeredCustomers().find(
          (c) => c.id === savedCustomerId,
        );
        if (matchedCustomer) {
          this.customerUser.set(matchedCustomer);
        }
      }

      if (Array.isArray(parsed.outlets) && parsed.outlets.length > 0) {
        this.outlets.set(parsed.outlets);
      }
      if (
        parsed.selectedRegion &&
        parsed.selectedRegion in INITIAL_OFFERS
      ) {
        this.selectedRegion.set(parsed.selectedRegion);
      }
      if (
        parsed.selectedOutletId &&
        this.outlets().some((o) => o.id === parsed.selectedOutletId)
      ) {
        this.selectedOutletId.set(parsed.selectedOutletId);
      } else {
        const firstInCity = this.outlets().find(
          (o) => o.cityKey === this.selectedRegion(),
        );
        if (firstInCity) {
          this.selectedOutletId.set(firstInCity.id);
        }
      }
      if (Array.isArray(parsed.parts) && parsed.parts.length > 0) {
        const existingIds = new Set(parsed.parts.map((p) => p.id));
        const missingSeeds = INITIAL_PARTS.filter((p) => !existingIds.has(p.id));
        this.parts.set([...parsed.parts, ...missingSeeds]);
      }
      if (Array.isArray(parsed.cart)) {
        const restored: CartItem[] = [];
        for (const entry of parsed.cart) {
          const part = this.parts().find((p) => p.id === entry.partId);
          if (part && entry.quantity > 0) {
            restored.push({part, quantity: entry.quantity});
          }
        }
        this.cart.set(restored);
      }
      if (typeof parsed.freebieApplied === 'boolean') {
        this.freebieApplied.set(parsed.freebieApplied);
      }
      if (Array.isArray(parsed.salesRecords)) {
        this.salesRecords.set(parsed.salesRecords);
      }
      if (Array.isArray(parsed.reviews) && parsed.reviews.length > 0) {
        const existingReviewIds = new Set(parsed.reviews.map((r) => r.id));
        const missingReviews = INITIAL_REVIEWS.filter(
          (r) => !existingReviewIds.has(r.id),
        );
        this.reviews.set([...parsed.reviews, ...missingReviews]);
      }
      if (Array.isArray(parsed.payroll) && parsed.payroll.length > 0) {
        this.payroll.set(parsed.payroll);
      }
      if (parsed.offers) {
        this.offersByRegion.set({
          ...INITIAL_OFFERS,
          ...parsed.offers,
        });
      }
      if (Array.isArray(parsed.adminOfferNotes)) {
        this.adminOfferNotes.set(parsed.adminOfferNotes);
      }
      if (typeof parsed.orderCounter === 'number' && parsed.orderCounter >= 9486) {
        this.orderCounter.set(parsed.orderCounter);
      }
      if (
        typeof parsed.employeeCounter === 'number' &&
        parsed.employeeCounter >= 107
      ) {
        this.employeeCounter.set(parsed.employeeCounter);
      }
    } catch {
      // Fall back silently to defaults on corrupted storage
    }
  }

  toggleTheme(): void {
    this.isDark.update((v) => !v);
  }

  loginAdmin(email: string, password: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = this.systemUsers().find(
      (u) =>
        u.active &&
        u.email.toLowerCase() === normalizedEmail &&
        u.password === password,
    );

    if (!matched) {
      return false;
    }

    // Clear customer session so staff and customer views never mix
    this.persistCustomerSession(null);
    this.currentStaffUser.set(matched);
    if (this.isBrowser) {
      try {
        localStorage.setItem(STORAGE_KEY_ADMIN_SESSION, matched.id);
      } catch {
        // Ignore storage quota errors
      }
    }
    return true;
  }

  logoutAdmin(): void {
    this.currentStaffUser.set(null);
    if (this.isBrowser) {
      try {
        localStorage.removeItem(STORAGE_KEY_ADMIN_SESSION);
      } catch {
        // Ignore storage quota errors
      }
    }
  }

  canAccessSection(section: AdminSectionKey): boolean {
    const role = this.currentStaffRole();
    if (!role) return false;
    if (role === 'Admin') return true;
    if (role === 'Outlet Manager') {
      return (
        section === 'overview' ||
        section === 'parts' ||
        section === 'social' ||
        section === 'employees' ||
        section === 'attendance'
      );
    }
    if (role === 'Store Sales-Manager') {
      return (
        section === 'overview' ||
        section === 'parts' ||
        section === 'social'
      );
    }
    // Sales Boy: only own payroll, attendance, and outlet sales desk
    return section === 'my-desk';
  }

  canDeleteParts(): boolean {
    const role = this.currentStaffRole();
    return role === 'Admin' || role === 'Outlet Manager';
  }

  canDeleteReviews(): boolean {
    const role = this.currentStaffRole();
    return role === 'Admin' || role === 'Outlet Manager';
  }

  canManageEmployees(): boolean {
    const role = this.currentStaffRole();
    return role === 'Admin' || role === 'Outlet Manager';
  }

  markAttendanceCheckIn(userId: string): AttendanceRecord {
    const now = new Date();
    const dateLabel = 'Today (21 Dec 2026)';
    const timeStr = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const existing = this.attendanceRecords().find(
      (a) => a.userId === userId && a.dateLabel === dateLabel,
    );
    if (existing) {
      return existing;
    }
    const record: AttendanceRecord = {
      id: `att-${Date.now()}`,
      userId,
      dateLabel,
      checkIn: timeStr,
      status: 'Present',
    };
    this.attendanceRecords.update((list) => [record, ...list]);
    return record;
  }

  markAttendanceCheckOut(userId: string): void {
    const now = new Date();
    const dateLabel = 'Today (21 Dec 2026)';
    const timeStr = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    this.attendanceRecords.update((list) =>
      list.map((a) =>
        a.userId === userId && a.dateLabel === dateLabel
          ? {...a, checkOut: timeStr}
          : a,
      ),
    );
  }

  setStaffAttendance(
    userId: string,
    dateLabel: string,
    status: AttendanceRecord['status'],
    checkIn?: string,
    checkOut?: string,
  ): void {
    const existing = this.attendanceRecords().find(
      (a) => a.userId === userId && a.dateLabel === dateLabel,
    );
    const resolvedCheckIn =
      checkIn ??
      (status === 'On Leave' ? '—' : existing?.checkIn && existing.checkIn !== '—' ? existing.checkIn : '09:00 AM');
    const resolvedCheckOut =
      status === 'On Leave'
        ? undefined
        : (checkOut ?? existing?.checkOut);

    if (existing) {
      this.attendanceRecords.update((list) =>
        list.map((a) =>
          a.id === existing.id
            ? {
                ...a,
                status,
                checkIn: resolvedCheckIn,
                checkOut: resolvedCheckOut,
              }
            : a,
        ),
      );
    } else {
      const record: AttendanceRecord = {
        id: `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId,
        dateLabel,
        checkIn: resolvedCheckIn,
        checkOut: resolvedCheckOut,
        status,
      };
      this.attendanceRecords.update((list) => [record, ...list]);
    }
  }

  addCarMake(rawName: string): {ok: true; make: string} | {ok: false; message: string} {
    const trimmed = rawName.trim();
    if (trimmed.length < 2) {
      return {ok: false, message: 'Enter at least 2 characters for the car make.'};
    }
    if (this.carMakes().some((m) => m.toLowerCase() === trimmed.toLowerCase())) {
      return {ok: false, message: `"${trimmed}" is already in the car make list.`};
    }
    this.customCarMakes.update((list) => [...list, trimmed]);
    return {ok: true, make: trimmed};
  }

  addSystemUser(input: Omit<SystemUser, 'id' | 'createdAt'>): {
    ok: true;
    user: SystemUser;
  } | {ok: false; message: string} {
    const email = input.email.trim().toLowerCase();
    if (this.systemUsers().some((u) => u.email.toLowerCase() === email)) {
      return {
        ok: false,
        message: 'A system user with this email already exists.',
      };
    }
    const user: SystemUser = {
      id: `usr-${Date.now()}`,
      ...input,
      email,
      createdAt: Date.now(),
    };
    this.systemUsers.update((list) => [user, ...list]);
    return {ok: true, user};
  }

  updateSystemUser(
    id: string,
    patch: Omit<SystemUser, 'id' | 'createdAt'>,
  ): {ok: true} | {ok: false; message: string} {
    const email = patch.email.trim().toLowerCase();
    if (
      this.systemUsers().some(
        (u) => u.id !== id && u.email.toLowerCase() === email,
      )
    ) {
      return {
        ok: false,
        message: 'Another system user already uses this email address.',
      };
    }
    this.systemUsers.update((list) =>
      list.map((u) =>
        u.id === id ? {...u, ...patch, email} : u,
      ),
    );
    if (this.currentStaffUser()?.id === id) {
      const updated = this.systemUsers().find((u) => u.id === id) ?? null;
      this.currentStaffUser.set(updated && updated.active ? updated : null);
    }
    return {ok: true};
  }

  toggleSystemUserActive(id: string): boolean {
    if (this.currentStaffUser()?.id === id) {
      return false;
    }
    this.systemUsers.update((list) =>
      list.map((u) => (u.id === id ? {...u, active: !u.active} : u)),
    );
    return true;
  }

  deleteSystemUser(id: string): boolean {
    if (this.currentStaffUser()?.id === id) {
      return false;
    }
    this.systemUsers.update((list) => list.filter((u) => u.id !== id));
    return true;
  }

  setRegion(region: RegionKey): void {
    const changed = this.selectedRegion() !== region;
    this.selectedRegion.set(region);
    const firstOutlet = this.outlets().find((o) => o.cityKey === region);
    if (firstOutlet) {
      this.selectedOutletId.set(firstOutlet.id);
    }
    if (changed) {
      this.freebieApplied.set(false);
      this.selectedFreebieId.set(null);
    }
  }

  setOutlet(outletId: string): void {
    const target = this.outlets().find((o) => o.id === outletId);
    if (!target) return;
    const changed = this.selectedOutletId() !== target.id;
    this.selectedRegion.set(target.cityKey);
    this.selectedOutletId.set(target.id);
    if (changed) {
      this.freebieApplied.set(false);
      this.selectedFreebieId.set(null);
    }
  }

  outletCountForCity(cityKey: RegionKey): number {
    return this.outlets().filter((o) => o.cityKey === cityKey).length;
  }

  getOutletById(id: string): CityOutlet {
    return this.outlets().find((o) => o.id === id) ?? this.currentOutlet();
  }

  matchPinWithLocation(rawPin: string): PinLocationMatch {
    const clean = rawPin.trim();
    if (clean.length < 3) {
      return {kind: 'none', matchedOutlet: null};
    }

    const activeOutlet = this.currentOutlet();
    const activeCity = this.selectedRegion();

    if (clean.length === 6) {
      if (activeOutlet.pinCode === clean) {
        return {kind: 'exact-outlet', matchedOutlet: activeOutlet};
      }
      const sameCityOutlet = this.outlets().find(
        (o) => o.cityKey === activeCity && o.pinCode === clean,
      );
      if (sameCityOutlet) {
        return {kind: 'other-outlet-same-city', matchedOutlet: sameCityOutlet};
      }
      const otherCityOutlet = this.outlets().find((o) => o.pinCode === clean);
      if (otherCityOutlet) {
        return {kind: 'other-city', matchedOutlet: otherCityOutlet};
      }
    }

    const prefix = clean.slice(0, 3);
    const regionPrefix = this.currentRegionOption().pinPrefix;
    const outletPrefixMatch = this.cityOutlets().find(
      (o) => o.pinPrefix === prefix,
    );
    if (prefix === activeOutlet.pinPrefix || prefix === regionPrefix || outletPrefixMatch) {
      return {
        kind: 'same-city-prefix',
        matchedOutlet: outletPrefixMatch ?? activeOutlet,
      };
    }

    const otherPrefixOutlet = this.outlets().find((o) => o.pinPrefix === prefix);
    if (otherPrefixOutlet) {
      return {kind: 'other-city', matchedOutlet: otherPrefixOutlet};
    }

    return {kind: 'none', matchedOutlet: null};
  }

  // Outlets CRUD (Admin)
  addOutlet(input: Omit<CityOutlet, 'id'>): CityOutlet {
    const outlet: CityOutlet = {
      id: `out-${Date.now()}`,
      ...input,
    };
    this.outlets.update((list) => [...list, outlet]);
    return outlet;
  }

  updateOutlet(id: string, patch: Omit<CityOutlet, 'id'>): void {
    this.outlets.update((list) =>
      list.map((o) => (o.id === id ? {id, ...patch} : o)),
    );
  }

  deleteOutlet(id: string): boolean {
    const target = this.outlets().find((o) => o.id === id);
    if (!target) return false;
    const sameCityCount = this.outlets().filter(
      (o) => o.cityKey === target.cityKey,
    ).length;
    if (sameCityCount <= 1) {
      return false;
    }
    this.outlets.update((list) => list.filter((o) => o.id !== id));
    if (this.selectedOutletId() === id) {
      const replacement = this.outlets().find(
        (o) => o.cityKey === target.cityKey,
      );
      if (replacement) {
        this.selectedOutletId.set(replacement.id);
      }
    }
    return true;
  }

  // Customer Social Auth & Registration
  private toInitials(name: string): string {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return 'TB';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  private persistCustomerSession(account: CustomerAccount | null): void {
    this.customerUser.set(account);
    if (account) {
      this.currentStaffUser.set(null);
    }
    if (!this.isBrowser) return;
    try {
      if (account) {
        localStorage.removeItem(STORAGE_KEY_ADMIN_SESSION);
        localStorage.setItem(STORAGE_KEY_CUSTOMER_SESSION, account.id);
      } else {
        localStorage.removeItem(STORAGE_KEY_CUSTOMER_SESSION);
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  loginCustomerWithSocial(
    provider: Exclude<SocialAuthProvider, 'Email'>,
    customName?: string,
    customEmail?: string,
  ): CustomerAccount {
    const presetProfiles: Record<
      Exclude<SocialAuthProvider, 'Email'>,
      {name: string; email: string; phone: string}
    > = {
      Google: {
        name: 'Arjun Mehta',
        email: 'arjun.mehta@example.com',
        phone: '+91 98450 77812',
      },
      Facebook: {
        name: 'Sneha Kapoor',
        email: 'sneha.kapoor@fb-demo.in',
        phone: '+91 98114 33092',
      },
      Apple: {
        name: 'Raghav Iyer',
        email: 'raghav.iyer@icloud-demo.in',
        phone: '+91 98201 66418',
      },
    };

    const profile = presetProfiles[provider];
    const resolvedEmail = (customEmail?.trim() || profile.email).toLowerCase();
    const resolvedName = customName?.trim() || profile.name;

    const existing = this.registeredCustomers().find(
      (c) => c.email.toLowerCase() === resolvedEmail,
    );
    if (existing) {
      this.persistCustomerSession(existing);
      return existing;
    }

    const account: CustomerAccount = {
      id: `cust-${Date.now()}`,
      name: resolvedName,
      email: resolvedEmail,
      phone: profile.phone,
      provider,
      avatarInitials: this.toInitials(resolvedName),
      cityKey: this.selectedRegion(),
      registeredAt: Date.now(),
    };
    this.registeredCustomers.update((list) => [account, ...list]);
    this.persistCustomerSession(account);
    return account;
  }

  registerCustomer(input: {
    name: string;
    email: string;
    phone: string;
    password?: string;
    provider?: SocialAuthProvider;
  }): {ok: true; account: CustomerAccount} | {ok: false; message: string} {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    if (!name || !email) {
      return {ok: false, message: 'Please enter your name and email address.'};
    }
    const existing = this.registeredCustomers().find(
      (c) => c.email.toLowerCase() === email,
    );
    if (existing) {
      return {
        ok: false,
        message: 'An account with this email already exists. Switch to Sign In.',
      };
    }
    const account: CustomerAccount = {
      id: `cust-${Date.now()}`,
      name,
      email,
      phone: input.phone.trim(),
      password: input.password?.trim() || undefined,
      provider: input.provider ?? 'Email',
      avatarInitials: this.toInitials(name),
      cityKey: this.selectedRegion(),
      registeredAt: Date.now(),
    };
    this.registeredCustomers.update((list) => [account, ...list]);
    this.persistCustomerSession(account);
    return {ok: true, account};
  }

  loginExistingCustomer(
    emailRaw: string,
    passwordRaw?: string,
  ): {ok: true; account: CustomerAccount} | {ok: false; message: string} {
    const email = emailRaw.trim().toLowerCase();
    const matched = this.registeredCustomers().find(
      (c) => c.email.toLowerCase() === email,
    );
    if (!matched) {
      return {
        ok: false,
        message:
          'No account found for this email. Use Create Account or sign in with Google, Facebook, or Apple.',
      };
    }
    const providedPassword = passwordRaw?.trim();
    if (providedPassword && matched.password && matched.password !== providedPassword) {
      return {
        ok: false,
        message: 'Incorrect password for this account.',
      };
    }
    this.persistCustomerSession(matched);
    return {ok: true, account: matched};
  }

  resetCustomerPassword(
    currentPassword: string,
    newPassword: string,
  ): {ok: true} | {ok: false; message: string} {
    const user = this.customerUser();
    if (!user) {
      return {ok: false, message: 'Sign in first to update your password.'};
    }
    const trimmedNew = newPassword.trim();
    if (trimmedNew.length < 6) {
      return {
        ok: false,
        message: 'New password must be at least 6 characters long.',
      };
    }
    if (user.password && user.provider === 'Email') {
      if (currentPassword.trim() !== user.password) {
        return {ok: false, message: 'Current password does not match.'};
      }
    } else if (
      user.password &&
      currentPassword.trim().length > 0 &&
      currentPassword.trim() !== user.password
    ) {
      return {ok: false, message: 'Current password does not match.'};
    }
    const updated: CustomerAccount = {...user, password: trimmedNew};
    this.registeredCustomers.update((list) =>
      list.map((c) => (c.id === user.id ? updated : c)),
    );
    this.customerUser.set(updated);
    return {ok: true};
  }

  logoutCustomer(): void {
    this.persistCustomerSession(null);
  }

  setMake(make: string): void {
    this.selectedMake.set(make);
    const models = MODELS_BY_MAKE[make] ?? ['Standard'];
    this.selectedModel.set(models[0]);
  }

  setModel(model: string): void {
    this.selectedModel.set(model);
  }

  setFuel(fuel: string): void {
    this.selectedFuel.set(fuel);
  }

  applyVehicleFilter(): void {
    this.filterByMakeEnabled.set(true);
    this.catalogMakeFilter.set(this.selectedMake());
    this.catalogPage.set(1);
  }

  clearVehicleFilter(): void {
    this.filterByMakeEnabled.set(false);
    this.catalogMakeFilter.set('all');
    this.catalogPage.set(1);
  }

  setCatalogMakeFilter(make: string): void {
    this.catalogMakeFilter.set(make);
    if (make === 'all') {
      this.filterByMakeEnabled.set(false);
    } else {
      this.filterByMakeEnabled.set(true);
      this.selectedMake.set(make);
      const models = MODELS_BY_MAKE[make] ?? ['Standard'];
      this.selectedModel.set(models[0]);
    }
    this.catalogPage.set(1);
  }

  setCatalogSort(sort: PartSortOption): void {
    this.catalogSort.set(sort);
    this.catalogPage.set(1);
  }

  setCatalogPageSize(size: number): void {
    this.catalogPageSize.set(size);
    this.catalogPage.set(1);
  }

  setCatalogPage(page: number): void {
    const clamped = Math.min(this.totalCatalogPages(), Math.max(1, page));
    this.catalogPage.set(clamped);
  }

  setCategory(category: PartCategory): void {
    this.selectedCategory.set(category);
    this.catalogPage.set(1);
  }

  applyFreebie(offerId?: string): void {
    if (offerId) {
      this.selectedFreebieId.set(offerId);
    }
    this.freebieApplied.set(true);
  }

  addToCart(part: SparePart): void {
    this.cart.update((items) => {
      const existing = items.find((i) => i.part.id === part.id);
      if (existing) {
        return items.map((i) =>
          i.part.id === part.id ? {...i, quantity: i.quantity + 1} : i,
        );
      }
      return [...items, {part, quantity: 1}];
    });
  }

  updateCartQuantity(partId: string, delta: number): void {
    this.cart.update((items) =>
      items
        .map((i) =>
          i.part.id === partId ? {...i, quantity: i.quantity + delta} : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }

  removeFromCart(partId: string): void {
    this.cart.update((items) => items.filter((i) => i.part.id !== partId));
  }

  placeOrder(
    customerName: string,
    deliveryPinCode = '',
    options?: {
      address?: string;
      paymentMethod?: PaymentMethod;
      paymentSummary?: string;
      fulfillmentOption?: FulfillmentOption;
      workshopSlot?: string;
    },
  ): OrderConfirmation {
    const counter = this.orderCounter();
    const id = `TB-${counter}`;
    this.orderCounter.update((n) => n + 1);
    const items = this.cart();
    const subtotal = this.cartSubtotal();
    const fulfillmentOption: FulfillmentOption =
      options?.fulfillmentOption ?? 'ship';
    const workshopFee =
      fulfillmentOption === 'workshop' ? WORKSHOP_FITMENT_FEE : 0;
    const total = subtotal + workshopFee;
    const itemCount = this.cartCount();
    const regionLabel = this.currentRegionOption().shortLabel;
    const outlet = this.currentOutlet();
    const paymentMethod: PaymentMethod = options?.paymentMethod ?? 'COD';
    const paymentSummary =
      options?.paymentSummary?.trim() ||
      (paymentMethod === 'COD'
        ? 'Cash on Delivery'
        : paymentMethod === 'UPI'
          ? 'UPI Instant Pay'
          : 'Card Payment');
    const pinMatch = this.matchPinWithLocation(deliveryPinCode);
    const sameLocationMatched =
      pinMatch.kind === 'exact-outlet' ||
      pinMatch.kind === 'other-outlet-same-city' ||
      pinMatch.kind === 'same-city-prefix';
    const dealerOutlet = pinMatch.matchedOutlet ?? outlet;
    const freebie = this.qualifiesForFreebie()
      ? this.currentOffer().freebieItem
      : null;

    const serviceSummary = items
      .map((i) => `${i.part.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`)
      .join(', ');

    const modeSuffix =
      fulfillmentOption === 'workshop'
        ? ` · Workshop Fitment (${options?.workshopSlot ?? 'Scheduled Bay'})`
        : ' · Ship Parts Only';

    const newRecord: SalesRecord = {
      id,
      car: `${this.selectedMake()} ${this.selectedModel()}`,
      service: `${serviceSummary || 'OEM Spare Parts Order'} (${outlet.name})${modeSuffix}`,
      region: regionLabel,
      amount: total,
      dateLabel: 'Just now',
    };

    const cityCode = outlet.cityKey.slice(0, 3).toUpperCase();
    const trackingId =
      fulfillmentOption === 'workshop'
        ? `BAY-${cityCode}-${counter}`
        : `TRK-${cityCode}-${counter}`;

    const resolvedName =
      customerName.trim() || this.customerUser()?.name || 'Guest Customer';
    const user = this.customerUser();
    const lineItems: OrderLineItem[] = items.map((i) => ({
      partId: i.part.id,
      name: i.part.name,
      oemCode: i.part.oemCode,
      quantity: i.quantity,
      price: i.part.price,
      imageUrl: i.part.imageUrl,
    }));

    if (user) {
      const customerOrder: CustomerOrder = {
        id,
        customerId: user.id,
        customerEmail: user.email,
        customerName: resolvedName,
        outletId: outlet.id,
        outletName: outlet.name,
        outletPinCode: outlet.pinCode,
        regionLabel,
        items: lineItems,
        itemCount,
        subtotal,
        workshopFee,
        total,
        paymentMethod,
        paymentSummary,
        fulfillmentOption,
        workshopSlot:
          fulfillmentOption === 'workshop' ? options?.workshopSlot : undefined,
        deliveryAddress:
          fulfillmentOption === 'workshop'
            ? `${outlet.name} · ${outlet.address}`
            : options?.address?.trim() || `${regionLabel} Delivery Address`,
        deliveryPinCode: deliveryPinCode.trim() || outlet.pinCode,
        freebieApplied: freebie,
        trackingId,
        carrierLabel:
          fulfillmentOption === 'workshop'
            ? `${outlet.area} Service Bay`
            : 'TorqueExpress Dispatch',
        etaLabel:
          fulfillmentOption === 'workshop'
            ? options?.workshopSlot ?? 'Scheduled Tomorrow'
            : 'Estimated delivery in 1–2 days',
        status: 'Order Placed',
        placedAt: Date.now(),
      };
      this.customerOrders.update((list) => [customerOrder, ...list]);
    }

    this.salesRecords.update((list) => [newRecord, ...list]);
    this.cart.set([]);

    const confirmation: OrderConfirmation = {
      orderId: id,
      customerName: resolvedName,
      regionLabel,
      outletName: outlet.name,
      outletPinCode: outlet.pinCode,
      itemCount,
      total,
      workshopFee,
      paymentMethod,
      paymentSummary,
      fulfillmentOption,
      workshopSlot:
        fulfillmentOption === 'workshop' ? options?.workshopSlot : undefined,
      trackingId,
      freebieApplied: freebie,
      deliveryPinCode: deliveryPinCode.trim(),
      sameLocationMatched,
      dealerInstagramHandle: dealerOutlet.instagramHandle,
      dealerXHandle: dealerOutlet.xHandle,
      dealerWhatsappGroup: dealerOutlet.whatsappGroup,
    };
    this.lastOrder.set(confirmation);
    return confirmation;
  }

  postOrderFeedback(
    orderId: string,
    rating: number,
    channel: SocialChannel,
    comment: string,
  ): void {
    const order = this.customerOrders().find((o) => o.id === orderId);
    if (!order) return;
    const cleanComment = comment.trim();
    if (!cleanComment) return;
    const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));
    const feedback: ShipmentFeedback = {
      rating: clampedRating,
      channel,
      comment: cleanComment,
      createdAt: Date.now(),
    };
    this.customerOrders.update((list) =>
      list.map((o) => (o.id === orderId ? {...o, feedback} : o)),
    );

    const firstPart = order.items[0]?.name ?? 'OEM Spare Parts Order';
    const userHandle = order.customerEmail.split('@')[0] ?? 'tb_buyer';
    const review: SocialReview = {
      id: `rev-${Date.now()}`,
      channel,
      region: order.regionLabel,
      rating: `${clampedRating}.0 ★`,
      quote: cleanComment,
      author: order.customerName,
      handle: `@${userHandle}`,
      vehicleAndPart: `${order.id} — ${firstPart}`,
      createdAt: Date.now(),
      featured: false,
      hidden: false,
    };
    this.reviews.update((list) => [review, ...list]);
  }

  reportDeliveryIssue(
    orderId: string,
    category: string,
    message: string,
    callbackRequested: boolean,
  ): DeliveryIssueTicket | null {
    const order = this.customerOrders().find((o) => o.id === orderId);
    if (!order) return null;
    const ticket: DeliveryIssueTicket = {
      id: `ISS-${Date.now().toString().slice(-5)}`,
      category,
      message: message.trim(),
      createdAt: Date.now(),
      status: callbackRequested ? 'Callback Requested' : 'Sent to Dealer',
      outletName: order.outletName,
    };
    this.customerOrders.update((list) =>
      list.map((o) => (o.id === orderId ? {...o, issueTicket: ticket} : o)),
    );
    return ticket;
  }

  clearLastOrder(): void {
    this.lastOrder.set(null);
  }

  submitSocialReview(
    vehicleAndPart: string,
    quote: string,
    channel: SocialPostTarget,
    rating = 5,
  ): void {
    const regionLabel = this.currentRegionOption().shortLabel;
    const outlet = this.currentOutlet();
    const user = this.customerUser();
    const clamped =
      rating <= 0 ? 0 : Math.min(5, Math.max(1, Math.round(rating)));
    const ratingLabel = clamped === 0 ? 'No rating' : `${clamped}.0 ★`;
    const authorName = user?.name ?? 'Verified Buyer';
    const handle = user
      ? `@${user.email.split('@')[0]}`
      : '@tb_driver';
    const postedOnAll = channel === 'All';
    const newReview: SocialReview = {
      id: `rev-${Date.now()}`,
      channel: postedOnAll ? 'Instagram' : channel,
      postedOnAll,
      postedChannels: postedOnAll ? ALL_SOCIAL_CHANNELS : [channel],
      region: regionLabel,
      outletId: outlet.id,
      outletName: outlet.name,
      rating: ratingLabel,
      quote: quote.trim(),
      author: authorName,
      handle,
      vehicleAndPart:
        vehicleAndPart.trim() || `${this.selectedMake()} ${this.selectedModel()}`,
      createdAt: Date.now(),
      featured: true,
      hidden: false,
    };
    this.reviews.update((list) => [newReview, ...list]);
  }

  // Social Review Moderation (Admin)
  toggleReviewFeatured(id: string): void {
    this.reviews.update((list) =>
      list.map((r) => (r.id === id ? {...r, featured: !r.featured} : r)),
    );
  }

  toggleReviewHidden(id: string): void {
    this.reviews.update((list) =>
      list.map((r) => (r.id === id ? {...r, hidden: !r.hidden} : r)),
    );
  }

  replyToReview(id: string, reply: string): void {
    this.reviews.update((list) =>
      list.map((r) => (r.id === id ? {...r, reply: reply.trim()} : r)),
    );
  }

  deleteReview(id: string): void {
    this.reviews.update((list) => list.filter((r) => r.id !== id));
  }

  // Admin Ops Sales actions
  setPeriod(period: SalesPeriod): void {
    this.selectedPeriod.set(period);
  }

  addSalesRecord(input: Omit<SalesRecord, 'id' | 'dateLabel'>): void {
    const id = `TB-${this.orderCounter()}`;
    this.orderCounter.update((n) => n + 1);
    const record: SalesRecord = {
      ...input,
      id,
      dateLabel: 'Just now',
    };
    this.salesRecords.update((list) => [record, ...list]);
  }

  updateSalesRecord(
    id: string,
    patch: Omit<SalesRecord, 'id' | 'dateLabel'>,
  ): void {
    this.salesRecords.update((list) =>
      list.map((r) => (r.id === id ? {...r, ...patch} : r)),
    );
  }

  deleteSalesRecord(id: string): void {
    this.salesRecords.update((list) => list.filter((r) => r.id !== id));
  }

  publishRegionalOffer(regionFullLabel: string, title: string): void {
    const trimmed = title.trim();
    if (!trimmed) return;
    const matched =
      REGION_OPTIONS.find((r) =>
        regionFullLabel.toLowerCase().includes(r.shortLabel.toLowerCase()),
      ) ?? REGION_OPTIONS[0];

    this.adminOfferNotes.update((notes) => [
      {
        id: `note-${Date.now()}`,
        region: matched.shortLabel,
        regionKey: matched.key,
        title: trimmed,
      },
      ...notes,
    ]);

    this.offersByRegion.update((map) => {
      const existing = map[matched.key];
      return {
        ...map,
        [matched.key]: {
          ...existing,
          title: `${matched.shortLabel} Offer: ${trimmed}`,
          items: [trimmed, ...existing.items],
        },
      };
    });
  }

  deleteOfferNote(noteId: string): void {
    this.adminOfferNotes.update((notes) =>
      notes.filter((n) => n.id !== noteId),
    );
  }

  // Employee & Payroll CRUD (Admin)
  markEmployeePaid(empId: string): void {
    this.payroll.update((list) =>
      list.map((emp) => (emp.id === empId ? {...emp, paid: true} : emp)),
    );
  }

  toggleEmployeePaid(empId: string): void {
    this.payroll.update((list) =>
      list.map((emp) => (emp.id === empId ? {...emp, paid: !emp.paid} : emp)),
    );
  }

  markAllEmployeesPaid(): void {
    this.payroll.update((list) => list.map((emp) => ({...emp, paid: true})));
  }

  updateEmployeeBonus(empId: string, bonus: number): void {
    const safeBonus = Math.max(0, Math.round(bonus));
    this.payroll.update((list) =>
      list.map((emp) => (emp.id === empId ? {...emp, bonus: safeBonus} : emp)),
    );
  }

  // Motor Parts Catalog CRUD (Admin)
  addPart(input: Omit<SparePart, 'id'>): SparePart {
    const newPart: SparePart = {
      id: `part-${Date.now()}`,
      ...input,
    };
    this.parts.update((list) => [newPart, ...list]);
    return newPart;
  }

  updatePart(id: string, patch: Omit<SparePart, 'id'>): void {
    this.parts.update((list) =>
      list.map((p) => (p.id === id ? {id, ...patch} : p)),
    );
    // Keep cart items synchronized with edited price/title
    this.cart.update((items) =>
      items.map((item) =>
        item.part.id === id ? {...item, part: {id, ...patch}} : item,
      ),
    );
  }

  deletePart(id: string): void {
    this.parts.update((list) => list.filter((p) => p.id !== id));
    this.cart.update((items) => items.filter((i) => i.part.id !== id));
  }

  addEmployee(input: {
    name: string;
    role: string;
    region: string;
    phone: string;
    email: string;
    joiningDate?: string;
    amount: number;
    bonus: number;
    status: EmployeeStatus;
  }): EmployeePayroll {
    const employeeCode = `TB-EMP-${this.employeeCounter()}`;
    this.employeeCounter.update((n) => n + 1);
    const employee: EmployeePayroll = {
      id: `emp-${Date.now()}`,
      employeeCode,
      ...input,
      paid: false,
    };
    this.payroll.update((list) => [employee, ...list]);
    return employee;
  }

  updateEmployee(
    id: string,
    patch: {
      name: string;
      role: string;
      region: string;
      phone: string;
      email: string;
      joiningDate?: string;
      amount: number;
      bonus: number;
      status: EmployeeStatus;
    },
  ): void {
    this.payroll.update((list) =>
      list.map((emp) => (emp.id === id ? {...emp, ...patch} : emp)),
    );
  }

  deleteEmployee(id: string): void {
    this.payroll.update((list) => list.filter((emp) => emp.id !== id));
  }

  formatInr(value: number): string {
    return value.toLocaleString('en-IN');
  }
}
