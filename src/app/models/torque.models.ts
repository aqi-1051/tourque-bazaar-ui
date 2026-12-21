export type RegionKey = 'bengaluru' | 'delhi' | 'pune' | 'mumbai' | 'kolkata';

export type PartCategory =
  | 'all'
  | 'Braking'
  | 'Engine'
  | 'Transmission'
  | 'Interior'
  | 'Exterior';

export type PartSortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'stock-desc'
  | 'available-first';

export const PAGE_SIZE_OPTIONS: readonly number[] = [10, 20, 50, 100, 200];

export const USER_PAGE_SIZE_OPTIONS: readonly number[] = [10, 20, 50, 100];

export type SalesPeriod = 'daily' | 'weekly' | 'monthly';

export type SocialChannel =
  | 'Instagram'
  | 'X (Twitter)'
  | 'WhatsApp'
  | 'Google Reviews';

export type SocialPostTarget = SocialChannel | 'All';

export const ALL_SOCIAL_CHANNELS: readonly SocialChannel[] = [
  'Instagram',
  'X (Twitter)',
  'WhatsApp',
  'Google Reviews',
];

export type AdminTab = 'sales' | 'offers' | 'social' | 'payroll';

export type EmployeeStatus = 'Active' | 'On Leave';

export interface SparePart {
  readonly id: string;
  readonly oemCode: string;
  readonly name: string;
  readonly category: Exclude<PartCategory, 'all'>;
  readonly fitmentLabel: string;
  readonly compatibleMakes: readonly string[];
  readonly price: number;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly warranty: string;
  readonly stockCount: number;
}

export interface CartItem {
  readonly part: SparePart;
  readonly quantity: number;
}

export interface RegionalOffer {
  readonly id: string;
  readonly regionKey: RegionKey;
  readonly regionLabel: string;
  readonly title: string;
  readonly sub: string;
  readonly threshold: number;
  readonly freebieItem: string;
  readonly items: readonly string[];
}

export interface SocialReview {
  readonly id: string;
  readonly channel: SocialChannel;
  readonly postedOnAll?: boolean;
  readonly postedChannels?: readonly SocialChannel[];
  readonly region: string;
  readonly outletId?: string;
  readonly outletName?: string;
  readonly rating: string;
  readonly quote: string;
  readonly author: string;
  readonly handle: string;
  readonly vehicleAndPart: string;
  readonly createdAt: number;
  readonly featured?: boolean;
  readonly hidden?: boolean;
  readonly reply?: string;
}

export interface SalesRecord {
  readonly id: string;
  readonly car: string;
  readonly service: string;
  readonly region: string;
  readonly outletId?: string;
  readonly soldByUserId?: string;
  readonly amount: number;
  readonly dateLabel: string;
}

export interface AttendanceRecord {
  readonly id: string;
  readonly userId: string;
  readonly dateLabel: string;
  readonly checkIn: string;
  readonly checkOut?: string;
  readonly status: 'Present' | 'Half Day' | 'On Leave';
}

export interface EmployeePayroll {
  readonly id: string;
  readonly employeeCode?: string;
  readonly name: string;
  readonly role: string;
  readonly region: string;
  readonly phone: string;
  readonly email: string;
  readonly joiningDate?: string;
  readonly amount: number;
  readonly bonus: number;
  readonly status: EmployeeStatus;
  readonly paid: boolean;
}

export type SocialAuthProvider = 'Google' | 'Facebook' | 'Apple' | 'Email';

export type StaffRole =
  | 'Admin'
  | 'Outlet Manager'
  | 'Store Sales-Manager'
  | 'Sales Boy';

export const STAFF_ROLES: readonly StaffRole[] = [
  'Admin',
  'Outlet Manager',
  'Store Sales-Manager',
  'Sales Boy',
];

export interface SystemUser {
  readonly id: string;
  readonly employeeCode?: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly password: string;
  readonly role: StaffRole;
  readonly cityKey: RegionKey;
  readonly outletId: string;
  readonly active: boolean;
  readonly createdAt: number;
  readonly department?: string;
  readonly joiningDate?: string;
  readonly shiftTiming?: string;
  readonly reportingManager?: string;
  readonly address?: string;
  readonly emergencyContact?: string;
  readonly baseSalary?: number;
  readonly bonus?: number;
  readonly attendancePct?: number;
  readonly lastActiveLabel?: string;
}

export type PaymentMethod = 'UPI' | 'Card' | 'COD';

export type FulfillmentOption = 'ship' | 'workshop';

export const WORKSHOP_FITMENT_FEE = 499;

export const WORKSHOP_TIME_SLOTS: readonly string[] = [
  'Tomorrow · 10:00 AM',
  'Tomorrow · 02:00 PM',
  'Tomorrow · 04:30 PM',
  'In 2 Days · 11:00 AM',
];

export type ShipmentStatus =
  | 'Order Placed'
  | 'Packed at Outlet'
  | 'In Transit'
  | 'Out for Delivery'
  | 'Delivered';

export const SHIPMENT_STEPS: readonly ShipmentStatus[] = [
  'Order Placed',
  'Packed at Outlet',
  'In Transit',
  'Out for Delivery',
  'Delivered',
];

export const WORKSHOP_STEPS: readonly string[] = [
  'Order Placed',
  'Parts Reserved',
  'Bay Assigned',
  'Fitment Ready',
  'Completed',
];

export interface OrderLineItem {
  readonly partId: string;
  readonly name: string;
  readonly oemCode: string;
  readonly quantity: number;
  readonly price: number;
  readonly imageUrl: string;
}

export interface DeliveryIssueTicket {
  readonly id: string;
  readonly category: string;
  readonly message: string;
  readonly createdAt: number;
  readonly status: 'Sent to Dealer' | 'Callback Requested';
  readonly outletName: string;
}

export interface ShipmentFeedback {
  readonly rating: number;
  readonly channel: SocialChannel;
  readonly comment: string;
  readonly createdAt: number;
}

export interface CustomerOrder {
  readonly id: string;
  readonly customerId: string;
  readonly customerEmail: string;
  readonly customerName: string;
  readonly outletId: string;
  readonly outletName: string;
  readonly outletPinCode: string;
  readonly regionLabel: string;
  readonly items: readonly OrderLineItem[];
  readonly itemCount: number;
  readonly subtotal: number;
  readonly workshopFee: number;
  readonly total: number;
  readonly paymentMethod: PaymentMethod;
  readonly paymentSummary: string;
  readonly fulfillmentOption: FulfillmentOption;
  readonly workshopSlot?: string;
  readonly deliveryAddress: string;
  readonly deliveryPinCode: string;
  readonly freebieApplied: string | null;
  readonly trackingId: string;
  readonly carrierLabel: string;
  readonly etaLabel: string;
  readonly status: ShipmentStatus;
  readonly placedAt: number;
  readonly feedback?: ShipmentFeedback;
  readonly issueTicket?: DeliveryIssueTicket;
}

export interface CustomerAccount {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly password?: string;
  readonly provider: SocialAuthProvider;
  readonly avatarInitials: string;
  readonly cityKey: RegionKey;
  readonly registeredAt: number;
}

export interface CityOutlet {
  readonly id: string;
  readonly cityKey: RegionKey;
  readonly name: string;
  readonly area: string;
  readonly address: string;
  readonly pinCode: string;
  readonly pinPrefix: string;
  readonly hours: string;
  readonly phone: string;
  readonly services: string;
  readonly instagramHandle: string;
  readonly xHandle: string;
  readonly whatsappGroup: string;
  readonly youtubeChannel: string;
}

export interface OrderConfirmation {
  readonly orderId: string;
  readonly customerName: string;
  readonly regionLabel: string;
  readonly outletName: string;
  readonly outletPinCode: string;
  readonly itemCount: number;
  readonly total: number;
  readonly workshopFee: number;
  readonly paymentMethod: PaymentMethod;
  readonly paymentSummary: string;
  readonly fulfillmentOption: FulfillmentOption;
  readonly workshopSlot?: string;
  readonly trackingId: string;
  readonly freebieApplied: string | null;
  readonly deliveryPinCode: string;
  readonly sameLocationMatched: boolean;
  readonly dealerInstagramHandle: string;
  readonly dealerXHandle: string;
  readonly dealerWhatsappGroup: string;
}

export interface RegionSocialLinks {
  readonly instagramHandle: string;
  readonly xHandle: string;
  readonly whatsappGroup: string;
  readonly youtubeChannel: string;
  readonly address: string;
  readonly hours: string;
  readonly localPhone: string;
}

export interface RegionOption {
  readonly key: RegionKey;
  readonly shortLabel: string;
  readonly fullLabel: string;
  readonly hubLabel: string;
  readonly pinPrefix: string;
  readonly social: RegionSocialLinks;
}

export const HERO_PARTS_IMAGE =
  '/assets/images/hero_spare_parts_1797787699099.jpg';

export const REGION_OPTIONS: readonly RegionOption[] = [
  {
    key: 'bengaluru',
    shortLabel: 'Bengaluru',
    fullLabel: 'Bengaluru — 3 Outlets',
    hubLabel: 'Bengaluru',
    pinPrefix: '560',
    social: {
      instagramHandle: '@torquebazaar.blr',
      xHandle: '@TB_Bengaluru',
      whatsappGroup: 'BLR OEM Parts Club',
      youtubeChannel: 'TorqueBazaar Bengaluru Garage',
      address: '80 Feet Road, 4th Block, Koramangala, Bengaluru 560034',
      hours: 'Mon–Sun · 8:30 AM – 8:30 PM IST',
      localPhone: '+91 80 4512 9100',
    },
  },
  {
    key: 'delhi',
    shortLabel: 'Delhi NCR',
    fullLabel: 'Delhi NCR — 3 Outlets',
    hubLabel: 'Delhi NCR',
    pinPrefix: '110',
    social: {
      instagramHandle: '@torquebazaar.delhi',
      xHandle: '@TB_DelhiNCR',
      whatsappGroup: 'NCR Motorheads & Mechanics',
      youtubeChannel: 'TorqueBazaar Delhi Workshop',
      address: '14/2 Arya Samaj Road, Karol Bagh, New Delhi 110005',
      hours: 'Mon–Sun · 9:00 AM – 9:00 PM IST',
      localPhone: '+91 11 4128 7400',
    },
  },
  {
    key: 'pune',
    shortLabel: 'Pune',
    fullLabel: 'Pune — 2 Outlets',
    hubLabel: 'Pune',
    pinPrefix: '411',
    social: {
      instagramHandle: '@torquebazaar.pune',
      xHandle: '@TB_PuneHub',
      whatsappGroup: 'Pune Car Care & Parts',
      youtubeChannel: 'TorqueBazaar Pune Tech',
      address: 'Baner High Street, Near Balewadi Phata, Pune 411045',
      hours: 'Mon–Sat · 9:00 AM – 8:00 PM IST',
      localPhone: '+91 20 6723 3200',
    },
  },
  {
    key: 'mumbai',
    shortLabel: 'Mumbai',
    fullLabel: 'Mumbai — 2 Outlets',
    hubLabel: 'Mumbai',
    pinPrefix: '400',
    social: {
      instagramHandle: '@torquebazaar.mumbai',
      xHandle: '@TB_MumbaiHub',
      whatsappGroup: 'MMR Auto Spares Network',
      youtubeChannel: 'TorqueBazaar Mumbai Bay',
      address: 'MIDC Cross Road B, Andheri East, Mumbai 400093',
      hours: 'Mon–Sun · 8:30 AM – 9:00 PM IST',
      localPhone: '+91 22 4890 6100',
    },
  },
  {
    key: 'kolkata',
    shortLabel: 'Kolkata',
    fullLabel: 'Kolkata — 2 Outlets',
    hubLabel: 'Kolkata',
    pinPrefix: '700',
    social: {
      instagramHandle: '@torquebazaar.kolkata',
      xHandle: '@TB_KolkataHub',
      whatsappGroup: 'Kolkata Auto & OEM Circle',
      youtubeChannel: 'TorqueBazaar Kolkata Garage',
      address: 'EP Block, Sector V, Salt Lake, Kolkata 700091',
      hours: 'Mon–Sun · 9:00 AM – 8:30 PM IST',
      localPhone: '+91 33 4019 5800',
    },
  },
];

export const INITIAL_OUTLETS: readonly CityOutlet[] = [
  {
    id: 'out-blr-koramangala',
    cityKey: 'bengaluru',
    name: 'Koramangala Flagship Hub',
    area: 'Koramangala 4th Block',
    address: '80 Feet Road, 4th Block, Koramangala, Bengaluru 560034',
    pinCode: '560034',
    pinPrefix: '560',
    hours: 'Mon–Sun · 8:30 AM – 8:30 PM',
    phone: '+91 80 4512 9100',
    services: 'OEM Counter · Express Fitment',
    instagramHandle: '@torquebazaar.koramangala',
    xHandle: '@TB_Koramangala',
    whatsappGroup: 'Koramangala Parts Desk',
    youtubeChannel: 'TorqueBazaar Bengaluru Garage',
  },
  {
    id: 'out-blr-indiranagar',
    cityKey: 'bengaluru',
    name: 'Indiranagar 100ft Bay',
    area: 'Indiranagar HAL 2nd Stage',
    address: '100 Feet Road, Near CMH Metro, Indiranagar, Bengaluru 560038',
    pinCode: '560038',
    pinPrefix: '560',
    hours: 'Mon–Sun · 9:00 AM – 8:30 PM',
    phone: '+91 80 4512 9140',
    services: 'Same-Hour Pickup · Brake Bay',
    instagramHandle: '@torquebazaar.indiranagar',
    xHandle: '@TB_Indiranagar',
    whatsappGroup: 'Indiranagar Auto Care',
    youtubeChannel: 'TorqueBazaar Bengaluru Garage',
  },
  {
    id: 'out-blr-ecity',
    cityKey: 'bengaluru',
    name: 'Electronic City Express Depot',
    area: 'Electronic City Phase 1',
    address: 'Hosur Main Road, Neeladri Nagar, Bengaluru 560100',
    pinCode: '560100',
    pinPrefix: '560',
    hours: 'Mon–Sat · 9:00 AM – 8:00 PM',
    phone: '+91 80 4512 9190',
    services: 'Fleet Orders · Clutch & Oil Hub',
    instagramHandle: '@torquebazaar.ecity',
    xHandle: '@TB_BLRSouth',
    whatsappGroup: 'E-City Car Owners Club',
    youtubeChannel: 'TorqueBazaar Bengaluru Garage',
  },
  {
    id: 'out-del-karolbagh',
    cityKey: 'delhi',
    name: 'Karol Bagh Main Depot',
    area: 'Karol Bagh',
    address: '14/2 Arya Samaj Road, Karol Bagh, New Delhi 110005',
    pinCode: '110005',
    pinPrefix: '110',
    hours: 'Mon–Sun · 9:00 AM – 9:00 PM',
    phone: '+91 11 4128 7400',
    services: 'Wholesale & Retail OEM Stock',
    instagramHandle: '@torquebazaar.karolbagh',
    xHandle: '@TB_DelhiNCR',
    whatsappGroup: 'Karol Bagh Spares Desk',
    youtubeChannel: 'TorqueBazaar Delhi Workshop',
  },
  {
    id: 'out-del-gurugram',
    cityKey: 'delhi',
    name: 'Gurugram Cybercity Outlet',
    area: 'DLF Phase 2',
    address: 'MG Road Service Lane, Sector 25, Gurugram 122002',
    pinCode: '122002',
    pinPrefix: '122',
    hours: 'Mon–Sun · 9:00 AM – 8:30 PM',
    phone: '+91 124 468 7420',
    services: 'Express Fitment · Diagnostics',
    instagramHandle: '@torquebazaar.gurugram',
    xHandle: '@TB_Gurugram',
    whatsappGroup: 'Gurugram Motorheads Club',
    youtubeChannel: 'TorqueBazaar Delhi Workshop',
  },
  {
    id: 'out-del-noida',
    cityKey: 'delhi',
    name: 'Noida Sector 18 Hub',
    area: 'Sector 18',
    address: 'Atta Market Road, Sector 18, Noida 201301',
    pinCode: '201301',
    pinPrefix: '201',
    hours: 'Mon–Sat · 9:30 AM – 8:30 PM',
    phone: '+91 120 431 7490',
    services: 'Counter Pickup · Filter Kits',
    instagramHandle: '@torquebazaar.noida',
    xHandle: '@TB_Noida18',
    whatsappGroup: 'Noida Auto Parts Circle',
    youtubeChannel: 'TorqueBazaar Delhi Workshop',
  },
  {
    id: 'out-pun-baner',
    cityKey: 'pune',
    name: 'Baner High Street Hub',
    area: 'Baner',
    address: 'Baner High Street, Near Balewadi Phata, Pune 411045',
    pinCode: '411045',
    pinPrefix: '411',
    hours: 'Mon–Sat · 9:00 AM – 8:00 PM',
    phone: '+91 20 6723 3200',
    services: 'OEM Counter · Alignment Check',
    instagramHandle: '@torquebazaar.baner',
    xHandle: '@TB_PuneBaner',
    whatsappGroup: 'Baner Car Care Club',
    youtubeChannel: 'TorqueBazaar Pune Tech',
  },
  {
    id: 'out-pun-kothrud',
    cityKey: 'pune',
    name: 'Kothrud Service Outlet',
    area: 'Kothrud',
    address: 'Paud Road, Opposite Vanaz Depot, Pune 411038',
    pinCode: '411038',
    pinPrefix: '411',
    hours: 'Mon–Sat · 9:00 AM – 7:30 PM',
    phone: '+91 20 6723 3255',
    services: 'Fast Pickup · Braking & Oils',
    instagramHandle: '@torquebazaar.kothrud',
    xHandle: '@TB_PuneKothrud',
    whatsappGroup: 'Kothrud Workshop Network',
    youtubeChannel: 'TorqueBazaar Pune Tech',
  },
  {
    id: 'out-mum-andheri',
    cityKey: 'mumbai',
    name: 'Andheri East Central Hub',
    area: 'MIDC Andheri East',
    address: 'MIDC Cross Road B, Andheri East, Mumbai 400093',
    pinCode: '400093',
    pinPrefix: '400',
    hours: 'Mon–Sun · 8:30 AM – 9:00 PM',
    phone: '+91 22 4890 6100',
    services: '24-Bay Partner Dispatch · Brakes',
    instagramHandle: '@torquebazaar.andheri',
    xHandle: '@TB_MumbaiHub',
    whatsappGroup: 'Andheri Auto Spares Club',
    youtubeChannel: 'TorqueBazaar Mumbai Bay',
  },
  {
    id: 'out-mum-thane',
    cityKey: 'mumbai',
    name: 'Thane West Express Outlet',
    area: 'Majiwada',
    address: 'Eastern Express Highway Service Rd, Thane West 400601',
    pinCode: '400601',
    pinPrefix: '400',
    hours: 'Mon–Sun · 9:00 AM – 8:30 PM',
    phone: '+91 22 4890 6188',
    services: 'Express Pickup · Clutch Kits',
    instagramHandle: '@torquebazaar.thane',
    xHandle: '@TB_ThaneWest',
    whatsappGroup: 'Thane Car Care Network',
    youtubeChannel: 'TorqueBazaar Mumbai Bay',
  },
  {
    id: 'out-kol-saltlake',
    cityKey: 'kolkata',
    name: 'Salt Lake Sector V Hub',
    area: 'Salt Lake',
    address: 'EP Block, Sector V, Salt Lake, Kolkata 700091',
    pinCode: '700091',
    pinPrefix: '700',
    hours: 'Mon–Sun · 9:00 AM – 8:30 PM',
    phone: '+91 33 4019 5800',
    services: 'OEM Counter · Express Fitment',
    instagramHandle: '@torquebazaar.saltlake',
    xHandle: '@TB_KolkataHub',
    whatsappGroup: 'Salt Lake OEM Circle',
    youtubeChannel: 'TorqueBazaar Kolkata Garage',
  },
  {
    id: 'out-kol-parkstreet',
    cityKey: 'kolkata',
    name: 'Park Street Boutique Bay',
    area: 'Park Street',
    address: '48 Camac Street Crossing, Park Street, Kolkata 700016',
    pinCode: '700016',
    pinPrefix: '700',
    hours: 'Mon–Sat · 9:30 AM – 8:00 PM',
    phone: '+91 33 4019 5845',
    services: 'Curated OEM Pickup · Plugs & Oils',
    instagramHandle: '@torquebazaar.parkstreet',
    xHandle: '@TB_KolkataSouth',
    whatsappGroup: 'South Kolkata Drivers Hub',
    youtubeChannel: 'TorqueBazaar Kolkata Garage',
  },
];

export const MODELS_BY_MAKE: Record<string, readonly string[]> = {
  'Maruti Suzuki': [
    'Swift (2018–2026)',
    'Baleno',
    'Brezza',
    'Grand Vitara',
    'WagonR',
  ],
  Hyundai: ['Creta', 'i20', 'Venue', 'Verna', 'Grand i10 Nios'],
  Tata: ['Nexon', 'Punch', 'Harrier', 'Altroz', 'Safari'],
  Mahindra: ['XUV700', 'Scorpio-N', 'Thar', 'XUV3XO', 'Bolero'],
  Kia: ['Seltos', 'Sonet', 'Carens'],
  Toyota: ['Innova Hycross', 'Fortuner', 'Urban Cruiser Hyryder', 'Glanza'],
  Honda: ['City', 'Amaze', 'Elevate'],
};

export const CAR_MAKES: readonly string[] = Object.keys(MODELS_BY_MAKE);

export const FUEL_OPTIONS: readonly string[] = [
  '1.2L Petrol',
  '1.5L Diesel',
  'CNG Factory',
];

export const PART_IMAGE_PRESETS: readonly {
  readonly label: string;
  readonly url: string;
}[] = [
  {
    label: 'Ceramic Brake Pads',
    url: '/assets/images/part_brake_pad_1797787699752.jpg',
  },
  {
    label: 'Engine Oil Filter',
    url: '/assets/images/part_oil_filter_1797787700786.jpg',
  },
  {
    label: 'Iridium Spark Plugs',
    url: '/assets/images/part_spark_plug_1797787700112.jpg',
  },
  {
    label: 'Clutch Plate Assembly',
    url: '/assets/images/part_clutch_kit_1797787701556.jpg',
  },
  {
    label: 'Interior Cabin Kit',
    url: '/assets/images/part_interior_kit_1797881330372.jpg',
  },
  {
    label: 'Exterior Lighting & Wiper Kit',
    url: '/assets/images/part_exterior_clean_1797881343975.jpg',
  },
];

export interface OutletBonusConfig {
  readonly title: string;
  readonly sub: string;
  readonly threshold: number;
  readonly freebieItem: string;
}

export const OUTLET_OFFERS: Record<string, OutletBonusConfig> = {
  'out-blr-koramangala': {
    title: 'Koramangala Hub Freebie: Free Cabin Air Filter on ₹3,499+',
    sub: 'Valid for pickup & doorstep dispatch across 560034 / Koramangala 4th Block.',
    threshold: 3499,
    freebieItem: 'Cabin Air Filter (Free)',
  },
  'out-blr-indiranagar': {
    title: 'Indiranagar 100ft Bay Bonus: Free Brake Inspection + Microfiber Pack on ₹2,499+',
    sub: 'Includes complimentary pad thickness check at CMH Metro Bay (560038).',
    threshold: 2499,
    freebieItem: 'Brake Inspection & Microfiber Pack (Free)',
  },
  'out-blr-ecity': {
    title: 'Electronic City Depot Freebie: Free 1L Windshield Wash on ₹2,199+',
    sub: 'Express fleet & commuter bonus valid across Hosur Road / 560100.',
    threshold: 2199,
    freebieItem: '1L Windshield Wash Concentrate (Free)',
  },
  'out-del-karolbagh': {
    title: 'Karol Bagh Main Depot Freebie: Free Bosch Wiper Blade Pair on ₹2,999+',
    sub: 'Wholesale & retail OEM offer valid at Arya Samaj Road (110005).',
    threshold: 2999,
    freebieItem: 'Bosch Wiper Blade Pair (Free)',
  },
  'out-del-gurugram': {
    title: 'Gurugram Cybercity Freebie: Free Interior Cabin Deodorizer + Checkup on ₹2,699+',
    sub: 'Valid at DLF Phase 2 / MG Road bay (122002) with same-day fitment.',
    threshold: 2699,
    freebieItem: 'Cabin Deodorizer & Quick Checkup (Free)',
  },
  'out-del-noida': {
    title: 'Noida Sector 18 Bonus: Free Air Freshener & Lug Nut Cap Set on ₹1,999+',
    sub: 'Counter pickup & fast delivery offer for Noida 201301 PIN codes.',
    threshold: 1999,
    freebieItem: 'Vent Freshener & Cap Set (Free)',
  },
  'out-pun-baner': {
    title: 'Baner High Street Freebie: Free 1L Coolant Top-Up on ₹1,999+',
    sub: 'Includes complimentary alignment check at Balewadi Phata (411045).',
    threshold: 1999,
    freebieItem: '1L Coolant Top-Up (Free)',
  },
  'out-pun-kothrud': {
    title: 'Kothrud Service Outlet Freebie: Free Chain & Hinge Lube Spray on ₹2,299+',
    sub: 'Fast pickup bonus at Paud Road opposite Vanaz Depot (411038).',
    threshold: 2299,
    freebieItem: 'Silicone Hinge Lube Spray (Free)',
  },
  'out-mum-andheri': {
    title: 'Andheri East Central Freebie: Free Monsoon Brake Inspection on ₹2,499+',
    sub: 'Available at MIDC Cross Road B (400093) for pickup & bay orders.',
    threshold: 2499,
    freebieItem: '12-Point Monsoon Brake Check (Free)',
  },
  'out-mum-thane': {
    title: 'Thane West Express Freebie: Free Dashboard Polish & Cloth on ₹2,199+',
    sub: 'Valid at Majiwada / Eastern Express Highway service bay (400601).',
    threshold: 2199,
    freebieItem: 'Dashboard Matte Polish Kit (Free)',
  },
  'out-kol-saltlake': {
    title: 'Salt Lake Sector V Freebie: Free Windshield Wash Kit on ₹2,799+',
    sub: 'Valid at EP Block hub (700091) & doorstep delivery across 700xxx.',
    threshold: 2799,
    freebieItem: 'Windshield Wash & Microfiber Kit (Free)',
  },
  'out-kol-parkstreet': {
    title: 'Park Street Bay Freebie: Free Key Fob Cover & Microfiber Towel on ₹1,899+',
    sub: 'Boutique counter pickup bonus at Camac Street Crossing (700016).',
    threshold: 1899,
    freebieItem: 'Silicone Key Cover & Towel (Free)',
  },
};

export function buildOutletFreebies(
  outlet: CityOutlet,
  regional: RegionalOffer,
): readonly RegionalOffer[] {
  const base = OUTLET_OFFERS[outlet.id];
  const primary: RegionalOffer = base
    ? {
        ...regional,
        id: `offer-${outlet.id}-1`,
        regionLabel: `${regional.regionLabel} · ${outlet.area}`,
        title: base.title,
        sub: base.sub,
        threshold: base.threshold,
        freebieItem: base.freebieItem,
      }
    : {
        ...regional,
        id: `offer-${outlet.id}-1`,
        regionLabel: `${regional.regionLabel} · ${outlet.area}`,
        title: `${outlet.name} Freebie: ${regional.freebieItem}`,
        sub: `Valid at ${outlet.area} (${outlet.pinCode}) · ${outlet.hours}`,
      };

  const secondaryThreshold = Math.max(1499, Math.round((primary.threshold - 700) / 100) * 100 - 1);
  const servicePerkByCity: Record<
    RegionKey,
    {title: string; sub: string; freebieItem: string}
  > = {
    kolkata: {
      title: `${outlet.area} Express Care: Free 10-Point Inspection + Oil Discount`,
      sub: `Complimentary bay check & ₹350 off periodic oil service at ${outlet.name}.`,
      freebieItem: '10-Point Safety Check & ₹350 Oil Voucher (Free)',
    },
    bengaluru: {
      title: `${outlet.area} Workshop Bonus: Free Wheel & Brake Pad Thickness Check`,
      sub: `Valid on same-day pickup or bay fitment at ${outlet.name} (${outlet.pinCode}).`,
      freebieItem: 'Brake Thickness & Fluid Check (Free)',
    },
    delhi: {
      title: `${outlet.area} Service Perk: Flat ₹500 Off Clutch & Flywheel Fitment`,
      sub: `Show your online order ID at ${outlet.name} service desk (${outlet.pinCode}).`,
      freebieItem: '₹500 Clutch Fitment Voucher (Free)',
    },
    pune: {
      title: `${outlet.area} Alignment Perk: Free Toe & Tire Pressure Check`,
      sub: `Available with any braking or suspension kit picked up at ${outlet.name}.`,
      freebieItem: 'Alignment & Tire Pressure Check (Free)',
    },
    mumbai: {
      title: `${outlet.area} Monsoon Care: Free Headlight Fogging & Wiper Check`,
      sub: `Complimentary visibility inspection at ${outlet.name} (${outlet.pinCode}).`,
      freebieItem: 'Monsoon Visibility Check (Free)',
    },
  };
  const servicePerk = servicePerkByCity[outlet.cityKey];

  const secondary: RegionalOffer = {
    ...regional,
    id: `offer-${outlet.id}-2`,
    regionLabel: `${regional.regionLabel} · ${outlet.area}`,
    title: servicePerk.title,
    sub: servicePerk.sub,
    threshold: secondaryThreshold,
    freebieItem: servicePerk.freebieItem,
  };

  const tertiaryThreshold = outlet.cityKey === 'kolkata' ? 1299 : 1499;
  const tertiary: RegionalOffer = {
    ...regional,
    id: `offer-${outlet.id}-3`,
    regionLabel: `${regional.regionLabel} · ${outlet.area}`,
    title: `${outlet.area} Cabin Care: Free Microfiber Towel & Vent Freshener`,
    sub: `Unlocked on Interior, Exterior, or routine filter orders above ₹${tertiaryThreshold.toLocaleString('en-IN')}.`,
    threshold: tertiaryThreshold,
    freebieItem: 'Microfiber Towel & Vent Freshener Pack (Free)',
  };

  return [primary, secondary, tertiary];
}

export function cleanSocialSlug(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '');
}

export function buildSocialUrl(
  network: 'instagram' | 'x' | 'whatsapp' | 'youtube',
  handleOrName: string,
  phone?: string,
): string {
  const slug = cleanSocialSlug(handleOrName);
  if (network === 'instagram') {
    return `https://www.instagram.com/${slug || 'torquebazaar'}/`;
  }
  if (network === 'x') {
    return `https://x.com/${slug || 'TorqueBazaarIN'}`;
  }
  if (network === 'whatsapp') {
    const digits = (phone ?? '').replace(/\D/g, '');
    const target = digits.length >= 10 ? digits : '918045129100';
    const message = encodeURIComponent(
      `Hi ${handleOrName}, I have a question about TorqueBazaar OEM parts.`,
    );
    return `https://wa.me/${target}?text=${message}`;
  }
  const ytSlug = handleOrName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
  return `https://www.youtube.com/@${ytSlug || 'torquebazaar'}`;
}
