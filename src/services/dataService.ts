import {
  User,
  PGProperty,
  Room,
  Booking,
  RentInvoice,
  Complaint,
  Visitor,
  AppNotification,
  BookingStatus,
  ComplaintStatus,
  VisitorStatus,
} from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin-1',
    name: 'Rajesh Singhania',
    email: 'admin@staynest.com',
    phone: '+91 98230 11223',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: '2025-01-10T10:00:00Z',
  },
  {
    id: 'usr-owner-1',
    name: 'Rajesh Sharma',
    email: 'owner@staynest.com',
    phone: '+91 98221 44556',
    role: 'owner',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    businessName: 'Sunrise Living Hospitality Group',
    createdAt: '2025-01-15T11:30:00Z',
  },
  {
    id: 'usr-tenant-1',
    name: 'Rahul Patil',
    email: 'tenant@staynest.com',
    phone: '+91 91234 56789',
    role: 'tenant',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    emergencyContact: '+91 98220 98765 (Father - Ramesh Patil)',
    dob: '2001-08-14',
    gender: 'male',
    aadhaarMasked: 'XXXX-XXXX-4819',
    panMasked: 'ABCDE****F',
    pgId: 'pg-1',
    roomNumber: 'A-203',
    createdAt: '2025-02-01T09:00:00Z',
  },
  {
    id: 'usr-sec-1',
    name: 'Santosh Shinde',
    email: 'security@staynest.com',
    phone: '+91 97654 32109',
    role: 'security',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    pgId: 'pg-1',
    createdAt: '2025-01-20T08:00:00Z',
  },
];

export const INITIAL_PGS: PGProperty[] = [
  {
    id: 'pg-1',
    name: 'Sunrise Residency',
    tagline: 'Premium Executive & Student Living near MIT College',
    description: 'Modern, fully furnished PG accommodation in prime Kothrud. Features 3-tier security, hi-speed Wi-Fi 200 Mbps, 3-time nutritious home-style meals, daily housekeeping, study rooms, gym access, and power backup.',
    address: 'Plot 42, Mayur Colony, Near MIT World Peace University',
    area: 'Kothrud',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411038',
    landmark: 'Behind MIT College Campus',
    contactNumber: '+91 98221 44556',
    email: 'sunrisepg@staynest.com',
    ownerId: 'usr-owner-1',
    ownerName: 'Rajesh Sharma',
    genderAllowed: 'male',
    amenities: ['WiFi', 'AC', 'TV', 'Washing Machine', 'Parking', 'Power Backup', 'CCTV', 'Security', 'Food', 'Housekeeping'],
    rules: [
      'Gate closes at 10:30 PM (prior permission needed for late entry)',
      'Visitors allowed in lounge between 9:00 AM - 7:30 PM',
      'No smoking or alcohol consumption on premises',
      'Quiet hours observed after 11:00 PM',
    ],
    checkInTime: '10:00 AM',
    checkOutTime: '11:00 AM',
    images: [
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop&q=80',
    ],
    startingPrice: 7500,
    totalRooms: 45,
    occupiedRooms: 38,
    rating: 4.8,
    reviewCount: 94,
    status: 'active',
    createdAt: '2025-01-15T00:00:00Z',
  },
  {
    id: 'pg-2',
    name: 'Urban Nest PG',
    tagline: 'Modern Coliving Spaces for Tech Professionals',
    description: 'Designed specifically for Hinjewadi & Wakad IT professionals. High-speed fiber internet, ergonomic workstations, gaming zone, pantry with coffee vending, biometric security, and dedicated gym.',
    address: 'Survey No. 88, Datta Mandir Road',
    area: 'Wakad',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411057',
    landmark: 'Opposite Phoenix Marketcity Wakad',
    contactNumber: '+91 98221 44556',
    email: 'urbannest@staynest.com',
    ownerId: 'usr-owner-1',
    ownerName: 'Rajesh Sharma',
    genderAllowed: 'unisex',
    amenities: ['WiFi', 'AC', 'TV', 'Washing Machine', 'Parking', 'Power Backup', 'CCTV', 'Security', 'Housekeeping'],
    rules: [
      '24x7 entry with biometric access card',
      'Non-resident guests require entry pass at reception',
      'Clean desk and kitchen etiquette mandatory',
    ],
    checkInTime: '11:00 AM',
    checkOutTime: '12:00 PM',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&auto=format&fit=crop&q=80',
    ],
    startingPrice: 8000,
    totalRooms: 50,
    occupiedRooms: 44,
    rating: 4.7,
    reviewCount: 78,
    status: 'active',
    createdAt: '2025-01-20T00:00:00Z',
  },
  {
    id: 'pg-3',
    name: 'Green View Residence',
    tagline: 'Peaceful Luxury Living for Women Professionals & Students',
    description: 'Gated female-only residency with dedicated lady wardens, biometric access, nutritious home-cooked meals, rooftop garden, yoga terrace, and regular doctor visits.',
    address: 'Lane 7, Pancard Club Road',
    area: 'Baner',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411045',
    landmark: 'Near Balewadi High Street',
    contactNumber: '+91 98330 99881',
    email: 'greenview@staynest.com',
    ownerId: 'usr-owner-2',
    ownerName: 'Sunita Deshmukh',
    genderAllowed: 'female',
    amenities: ['WiFi', 'AC', 'TV', 'Washing Machine', 'Power Backup', 'CCTV', 'Security', 'Food', 'Housekeeping'],
    rules: [
      'Gate closes at 10:00 PM',
      'Male visitors allowed only in designated visitor lobby',
      'Clean hygiene standards must be maintained',
    ],
    checkInTime: '09:00 AM',
    checkOutTime: '11:00 AM',
    images: [
      'https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&auto=format&fit=crop&q=80',
    ],
    startingPrice: 9000,
    totalRooms: 40,
    occupiedRooms: 32,
    rating: 4.9,
    reviewCount: 112,
    status: 'active',
    createdAt: '2025-01-22T00:00:00Z',
  },
  {
    id: 'pg-4',
    name: 'Silver Oak',
    tagline: 'Affordable, Quality Co-Living in Tech Corridor',
    description: 'Walking distance to Tech Park. Ideal for software engineers and trainees looking for economical living without compromising on hygiene, power backup, or fast Wi-Fi.',
    address: 'Near Blue Ridge SEZ, Phase 1',
    area: 'Hinjewadi',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411057',
    landmark: 'Near Rajiv Gandhi Infotech Park',
    contactNumber: '+91 98112 33445',
    email: 'silveroak@staynest.com',
    ownerId: 'usr-owner-1',
    ownerName: 'Rajesh Sharma',
    genderAllowed: 'male',
    amenities: ['WiFi', 'TV', 'Washing Machine', 'Parking', 'Power Backup', 'CCTV', 'Security', 'Food', 'Housekeeping'],
    rules: [
      'Gate operates 24 hours with biometric verification',
      'Keep common areas tidy after cooking/tea preparation',
    ],
    checkInTime: '10:00 AM',
    checkOutTime: '11:00 AM',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800&auto=format&fit=crop&q=80',
    ],
    startingPrice: 6500,
    totalRooms: 51,
    occupiedRooms: 28,
    rating: 4.5,
    reviewCount: 65,
    status: 'active',
    createdAt: '2025-01-25T00:00:00Z',
  },
];

export const INITIAL_ROOMS: Room[] = [
  {
    id: 'rm-101',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'A-203',
    floor: 2,
    type: 'double',
    capacity: 2,
    occupiedCount: 1,
    monthlyRent: 8000,
    securityDeposit: 15000,
    amenities: ['Attached Washroom', 'High-Speed Wi-Fi', 'Balcony', 'Geyser', 'Study Desk', 'Individual Cupboard'],
    status: 'partially_occupied',
    images: [
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Spacious 2-sharing room with private balcony overlooking the garden, attached western bathroom with solar geyser.',
    occupants: [
      {
        tenantId: 'usr-tenant-1',
        name: 'Rahul Patil',
        phone: '+91 91234 56789',
        bedNumber: 1,
        moveInDate: '2025-02-01',
      },
    ],
  },
  {
    id: 'rm-102',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'A-101',
    floor: 1,
    type: 'single',
    capacity: 1,
    occupiedCount: 1,
    monthlyRent: 12000,
    securityDeposit: 20000,
    amenities: ['AC', 'Attached Washroom', 'Study Desk', 'Mini Fridge', 'Smart LED TV', 'Balcony'],
    status: 'occupied',
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Executive Single Occupancy suite with dedicated AC and mini refrigerator.',
    occupants: [
      {
        tenantId: 'usr-tenant-2',
        name: 'Amit Verma',
        phone: '+91 98224 88771',
        bedNumber: 1,
        moveInDate: '2025-01-10',
      },
    ],
  },
  {
    id: 'rm-103',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'A-204',
    floor: 2,
    type: 'double',
    capacity: 2,
    occupiedCount: 0,
    monthlyRent: 8000,
    securityDeposit: 15000,
    amenities: ['Attached Washroom', 'High-Speed Wi-Fi', 'Geyser', 'Study Desk', 'Cupboard'],
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Bright double-sharing room ready for immediate move-in with modern furnishings.',
    occupants: [],
  },
  {
    id: 'rm-104',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'B-301',
    floor: 3,
    type: 'triple',
    capacity: 3,
    occupiedCount: 1,
    monthlyRent: 7500,
    securityDeposit: 12000,
    amenities: ['Attached Washroom', 'High-Speed Wi-Fi', 'Individual Lockers', 'Ceiling Fan'],
    status: 'partially_occupied',
    images: [
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Budget-friendly 3-sharing room with excellent natural cross ventilation.',
    occupants: [
      {
        tenantId: 'usr-tenant-3',
        name: 'Karthik Nair',
        phone: '+91 99887 76655',
        bedNumber: 1,
        moveInDate: '2025-01-18',
      },
    ],
  },
  {
    id: 'rm-105',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'B-302',
    floor: 3,
    type: 'four',
    capacity: 4,
    occupiedCount: 0,
    monthlyRent: 6500,
    securityDeposit: 10000,
    amenities: ['Attached Washroom', 'Individual Lockers', 'Wi-Fi'],
    status: 'maintenance',
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Under periodic painting and electrical maintenance until next week.',
    occupants: [],
  },
  {
    id: 'rm-201',
    pgId: 'pg-2',
    pgName: 'Urban Nest PG',
    roomNumber: 'UN-105',
    floor: 1,
    type: 'single',
    capacity: 1,
    occupiedCount: 0,
    monthlyRent: 14000,
    securityDeposit: 25000,
    amenities: ['AC', 'Attached Washroom', 'High-Speed Wi-Fi', 'Smart TV', 'Ergonomic Chair'],
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Tech worker suite equipped with dedicated 300 Mbps LAN port and ergonomic desk setup.',
    occupants: [],
  },
  {
    id: 'rm-202',
    pgId: 'pg-2',
    pgName: 'Urban Nest PG',
    roomNumber: 'UN-202',
    floor: 2,
    type: 'double',
    capacity: 2,
    occupiedCount: 1,
    monthlyRent: 9500,
    securityDeposit: 18000,
    amenities: ['AC', 'Attached Washroom', 'Wi-Fi', 'Balcony'],
    status: 'partially_occupied',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Double occupancy room with AC and balcony.',
    occupants: [
      {
        tenantId: 'usr-tenant-4',
        name: 'Pratik Joshi',
        phone: '+91 97654 11223',
        bedNumber: 1,
        moveInDate: '2025-02-10',
      },
    ],
  },
  {
    id: 'rm-301',
    pgId: 'pg-3',
    pgName: 'Green View Residence',
    roomNumber: 'GV-102',
    floor: 1,
    type: 'double',
    capacity: 2,
    occupiedCount: 0,
    monthlyRent: 11000,
    securityDeposit: 20000,
    amenities: ['Attached Washroom', 'Garden View', 'Geyser', 'Wardrobes', 'Study Lamp'],
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Overlooks the serene botanical garden with full safety grill and modern bath.',
    occupants: [],
  },
  {
    id: 'rm-401',
    pgId: 'pg-4',
    pgName: 'Royal Stay PG',
    roomNumber: 'RS-401',
    floor: 4,
    type: 'triple',
    capacity: 3,
    occupiedCount: 0,
    monthlyRent: 7000,
    securityDeposit: 12000,
    amenities: ['Attached Washroom', 'Wi-Fi', 'Storage Bunk', 'Study Area'],
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80',
    ],
    description: 'Economical 3-sharing room close to Hinjewadi Phase 1 bus stop.',
    occupants: [],
  },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'bkg-101',
    bookingNumber: 'SN-BKG-2025-001',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-101',
    roomNumber: 'A-203',
    roomType: 'double',
    tenantId: 'usr-tenant-1',
    tenantName: 'Rahul Patil',
    tenantEmail: 'tenant@staynest.com',
    tenantPhone: '+91 91234 56789',
    bookingDate: '2025-01-28',
    moveInDate: '2025-02-01',
    durationMonths: 6,
    monthlyRent: 8000,
    depositAmount: 15000,
    totalPaid: 23000,
    status: 'approved',
    idProofType: 'Aadhaar Card',
    idProofNumber: 'XXXX-XXXX-4819',
    notes: 'Moving in for semester 6 at MIT-WPU. Requires vegetarian food plan.',
  },
  {
    id: 'bkg-102',
    bookingNumber: 'SN-BKG-2025-002',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-102',
    roomNumber: 'A-101',
    roomType: 'single',
    tenantId: 'usr-tenant-2',
    tenantName: 'Amit Verma',
    tenantEmail: 'amit.verma@example.com',
    tenantPhone: '+91 98224 88771',
    bookingDate: '2025-01-08',
    moveInDate: '2025-01-10',
    durationMonths: 12,
    monthlyRent: 12000,
    depositAmount: 20000,
    totalPaid: 32000,
    status: 'approved',
    idProofType: 'PAN Card',
    idProofNumber: 'ABCDE****F',
    notes: 'Software engineer at Persistent Systems.',
  },
  {
    id: 'bkg-103',
    bookingNumber: 'SN-BKG-2025-003',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-103',
    roomNumber: 'A-204',
    roomType: 'double',
    tenantId: 'usr-tenant-5',
    tenantName: 'Saurabh Muley',
    tenantEmail: 'saurabh.muley@gmail.com',
    tenantPhone: '+91 99223 34455',
    bookingDate: '2025-02-26',
    moveInDate: '2025-03-01',
    durationMonths: 6,
    monthlyRent: 8000,
    depositAmount: 15000,
    totalPaid: 0,
    status: 'pending',
    idProofType: 'Aadhaar Card',
    idProofNumber: 'XXXX-XXXX-9912',
    notes: 'Requested bed 1 near window.',
  },
];

export const INITIAL_INVOICES: RentInvoice[] = [
  {
    id: 'inv-101',
    invoiceNumber: 'INV-2025-02-001',
    tenantId: 'usr-tenant-1',
    tenantName: 'Rahul Patil',
    tenantPhone: '+91 91234 56789',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-101',
    roomNumber: 'A-203',
    month: 'February',
    year: 2025,
    rentAmount: 8000,
    maintenanceAmount: 500,
    electricityAmount: 450,
    totalAmount: 8950,
    paidAmount: 8950,
    pendingAmount: 0,
    dueDate: '2025-02-05',
    paidDate: '2025-02-04',
    paymentMethod: 'UPI',
    transactionRef: 'UPI/503418293910/HDFC',
    status: 'paid',
  },
  {
    id: 'inv-102',
    invoiceNumber: 'INV-2025-03-001',
    tenantId: 'usr-tenant-1',
    tenantName: 'Rahul Patil',
    tenantPhone: '+91 91234 56789',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-101',
    roomNumber: 'A-203',
    month: 'March',
    year: 2025,
    rentAmount: 8000,
    maintenanceAmount: 500,
    electricityAmount: 380,
    totalAmount: 8880,
    paidAmount: 0,
    pendingAmount: 8880,
    dueDate: '2025-03-05',
    status: 'pending',
  },
  {
    id: 'inv-103',
    invoiceNumber: 'INV-2025-03-002',
    tenantId: 'usr-tenant-2',
    tenantName: 'Amit Verma',
    tenantPhone: '+91 98224 88771',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-102',
    roomNumber: 'A-101',
    month: 'March',
    year: 2025,
    rentAmount: 12000,
    maintenanceAmount: 500,
    electricityAmount: 620,
    totalAmount: 13120,
    paidAmount: 13120,
    pendingAmount: 0,
    dueDate: '2025-03-05',
    paidDate: '2025-03-02',
    paymentMethod: 'NetBanking',
    transactionRef: 'NEFT/N3012998412/ICICI',
    status: 'paid',
  },
  {
    id: 'inv-104',
    invoiceNumber: 'INV-2025-03-003',
    tenantId: 'usr-tenant-3',
    tenantName: 'Karthik Nair',
    tenantPhone: '+91 99887 76655',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-104',
    roomNumber: 'B-301',
    month: 'March',
    year: 2025,
    rentAmount: 7500,
    maintenanceAmount: 500,
    electricityAmount: 300,
    totalAmount: 8300,
    paidAmount: 0,
    pendingAmount: 8300,
    dueDate: '2025-03-05',
    status: 'overdue',
  },
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-101',
    ticketNumber: 'CMP-1024',
    tenantId: 'usr-tenant-1',
    tenantName: 'Rahul Patil',
    tenantPhone: '+91 91234 56789',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-101',
    roomNumber: 'A-203',
    category: 'internet',
    title: 'Internet Wi-Fi router keeps disconnecting on 2nd floor',
    description: 'The Wi-Fi router on the 2nd floor west corridor keeps rebooting every 15 minutes. It is impossible to attend college zoom lectures or project calls.',
    priority: 'high',
    status: 'open',
    assignedTo: 'Rajesh Sharma (Owner)',
    createdAt: '2025-03-01T10:15:00Z',
    updatedAt: '2025-03-01T10:15:00Z',
    comments: [
      {
        id: 'comm-1',
        senderName: 'Rahul Patil',
        role: 'tenant',
        message: 'Facing this issue since yesterday evening after the power flicker.',
        timestamp: '2025-03-01T10:15:00Z',
      },
    ],
  },
  {
    id: 'cmp-102',
    ticketNumber: 'CMP-1021',
    tenantId: 'usr-tenant-2',
    tenantName: 'Amit Verma',
    tenantPhone: '+91 98224 88771',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-102',
    roomNumber: 'A-101',
    category: 'plumbing',
    title: 'Washroom faucet dripping water continuously',
    description: 'The tap in bathroom A-101 is leaking slowly from the valve.',
    priority: 'medium',
    status: 'in_progress',
    assignedTo: 'Ramesh Plumber',
    createdAt: '2025-02-27T14:30:00Z',
    updatedAt: '2025-02-28T09:00:00Z',
    comments: [
      {
        id: 'comm-2',
        senderName: 'Rajesh Sharma',
        role: 'owner',
        message: 'Assigned to plumber Ramesh. Scheduled replacement today at 3:00 PM.',
        timestamp: '2025-02-28T09:00:00Z',
      },
    ],
  },
  {
    id: 'cmp-103',
    ticketNumber: 'CMP-1018',
    tenantId: 'usr-tenant-3',
    tenantName: 'Karthik Nair',
    tenantPhone: '+91 99887 76655',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomId: 'rm-104',
    roomNumber: 'B-301',
    category: 'cleaning',
    title: 'Deep cleaning required for room window mesh',
    description: 'Window mesh has accumulated dust from road construction nearby.',
    priority: 'low',
    status: 'resolved',
    assignedTo: 'Sunita Housekeeping',
    createdAt: '2025-02-20T11:00:00Z',
    updatedAt: '2025-02-22T16:00:00Z',
    resolvedAt: '2025-02-22T16:00:00Z',
    comments: [
      {
        id: 'comm-3',
        senderName: 'Sunita Housekeeping',
        role: 'owner',
        message: 'Cleaned thoroughly and vacuumed.',
        timestamp: '2025-02-22T16:00:00Z',
      },
    ],
  },
];

export const INITIAL_VISITORS: Visitor[] = [
  {
    id: 'vis-101',
    passNumber: 'VIS-2025-089',
    visitorName: 'Snehal Patil',
    phone: '+91 98231 66778',
    idType: 'Aadhaar',
    idNumberMasked: 'XXXX-XXXX-3344',
    tenantId: 'usr-tenant-1',
    tenantName: 'Rahul Patil',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'A-203',
    purpose: 'Family visit - Delivering homemade food & books',
    expectedDate: '2025-03-01',
    checkInTime: '2025-03-01T15:30:00Z',
    checkOutTime: '2025-03-01T17:45:00Z',
    status: 'checked_out',
    notes: 'Sister visiting with parent authorization.',
  },
  {
    id: 'vis-102',
    passNumber: 'VIS-2025-090',
    visitorName: 'Vikram Joshi',
    phone: '+91 97651 22334',
    idType: 'Driving License',
    idNumberMasked: 'MH12-****-8871',
    tenantId: 'usr-tenant-1',
    tenantName: 'Rahul Patil',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'A-203',
    purpose: 'College group study for final year project',
    expectedDate: '2025-03-02',
    checkInTime: '2025-03-02T11:15:00Z',
    status: 'checked_in',
    notes: 'Sitting in 2nd floor common study room.',
  },
  {
    id: 'vis-103',
    passNumber: 'VIS-2025-091',
    visitorName: 'Ramesh Patil',
    phone: '+91 98220 98765',
    idType: 'Aadhaar',
    idNumberMasked: 'XXXX-XXXX-1190',
    tenantId: 'usr-tenant-1',
    tenantName: 'Rahul Patil',
    pgId: 'pg-1',
    pgName: 'Sunrise Residency',
    roomNumber: 'A-203',
    purpose: 'Father visiting to check accommodation facilities',
    expectedDate: '2025-03-05',
    status: 'expected',
    notes: 'Expected around 4:00 PM.',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    userId: 'usr-tenant-1',
    title: 'Rent Due Reminder: March 2025',
    message: 'Your monthly rent of ₹8,880 for Room A-203 is due on 05 March 2025. Click to pay online.',
    type: 'rent',
    link: '/tenant/rent',
    isRead: false,
    timestamp: '2025-03-01T08:00:00Z',
  },
  {
    id: 'notif-2',
    roleTarget: 'owner',
    title: 'New Booking Request',
    message: 'Saurabh Muley requested Double Sharing Room A-204 at Sunrise Residency.',
    type: 'booking',
    link: '/owner/bookings',
    isRead: false,
    timestamp: '2025-02-26T18:20:00Z',
  },
  {
    id: 'notif-3',
    roleTarget: 'security',
    title: 'Visitor Expected',
    message: 'Ramesh Patil is expected on 05 March 2025 to visit Rahul Patil in Room A-203.',
    type: 'visitor',
    link: '/security/visitors',
    isRead: true,
    timestamp: '2025-02-28T12:00:00Z',
  },
  {
    id: 'notif-4',
    userId: 'usr-tenant-1',
    title: 'Payment Successful',
    message: 'Payment of ₹8,950 for February 2025 rent was received successfully. Receipt #INV-2025-02-001 generated.',
    type: 'payment',
    link: '/tenant/rent',
    isRead: true,
    timestamp: '2025-02-04T16:22:00Z',
  },
];

// Local Storage Keys
const STORAGE_KEYS = {
  USERS: 'staynest_users',
  PGS: 'staynest_pgs',
  ROOMS: 'staynest_rooms',
  BOOKINGS: 'staynest_bookings',
  INVOICES: 'staynest_invoices',
  COMPLAINTS: 'staynest_complaints',
  VISITORS: 'staynest_visitors',
  NOTIFICATIONS: 'staynest_notifications',
};

class DataService {
  private getStorage<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      if (!item) {
        localStorage.setItem(key, JSON.stringify(defaultValue));
        return defaultValue;
      }
      return JSON.parse(item);
    } catch {
      return defaultValue;
    }
  }

  private setStorage<T>(key: string, data: T, notify = true): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      if (notify) {
        window.dispatchEvent(new Event('staynest_data_updated'));
      }
    } catch (e) {
      console.error('Storage write failed', e);
    }
  }

  // Reset all data to default demo state
  public resetToDemo(): void {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    localStorage.setItem(STORAGE_KEYS.PGS, JSON.stringify(INITIAL_PGS));
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(INITIAL_ROOMS));
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(INITIAL_BOOKINGS));
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(INITIAL_INVOICES));
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(INITIAL_COMPLAINTS));
    localStorage.setItem(STORAGE_KEYS.VISITORS, JSON.stringify(INITIAL_VISITORS));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    window.dispatchEvent(new Event('staynest_data_updated'));
  }

  // Users
  public getUsers(): User[] {
    return this.getStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  }

  public getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    this.setStorage(STORAGE_KEYS.USERS, users);
  }

  public updateUser(id: string, updates: Partial<User>): User | undefined {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      this.setStorage(STORAGE_KEYS.USERS, users);
      return users[idx];
    }
    return undefined;
  }

  // PGs
  public getPGs(): PGProperty[] {
    const raw = this.getStorage<PGProperty[]>(STORAGE_KEYS.PGS, INITIAL_PGS);
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const deduplicated: PGProperty[] = [];

    for (const pg of raw) {
      if (!pg || !pg.id) continue;
      const nameKey = `${pg.name?.trim().toLowerCase()}_${pg.city?.trim().toLowerCase()}`;
      if (!seenIds.has(pg.id) && !seenNames.has(nameKey)) {
        seenIds.add(pg.id);
        seenNames.add(nameKey);
        deduplicated.push(pg);
      }
    }
    return deduplicated;
  }

  public setPGs(pgs: PGProperty[], notify = false): void {
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const deduplicated: PGProperty[] = [];

    for (const pg of pgs) {
      if (!pg || !pg.id) continue;
      const nameKey = `${pg.name?.trim().toLowerCase()}_${pg.city?.trim().toLowerCase()}`;
      if (!seenIds.has(pg.id) && !seenNames.has(nameKey)) {
        seenIds.add(pg.id);
        seenNames.add(nameKey);
        deduplicated.push(pg);
      }
    }
    this.setStorage(STORAGE_KEYS.PGS, deduplicated, notify);
  }

  public getPGById(id: string): PGProperty | undefined {
    const cleanId = id.toString();
    const numericPart = cleanId.replace(/^pg-/, '');
    return this.getPGs().find(
      (p) => p.id === cleanId || p.id === `pg-${numericPart}` || p.id === numericPart
    );
  }

  public addPG(pg: PGProperty): void {
    const pgs = this.getPGs();
    const nameKey = `${pg.name?.trim().toLowerCase()}_${pg.city?.trim().toLowerCase()}`;
    const existingIdx = pgs.findIndex(
      (p) =>
        p.id === pg.id ||
        `${p.name?.trim().toLowerCase()}_${p.city?.trim().toLowerCase()}` === nameKey
    );
    if (existingIdx !== -1) {
      pgs[existingIdx] = { ...pgs[existingIdx], ...pg };
    } else {
      pgs.unshift(pg);
    }
    this.setStorage(STORAGE_KEYS.PGS, pgs);
  }

  public updatePG(id: string, updates: Partial<PGProperty>): void {
    const pgs = this.getPGs();
    const cleanId = id.toString();
    const numericPart = cleanId.replace(/^pg-/, '');
    const idx = pgs.findIndex(
      (p) => p.id === cleanId || p.id === `pg-${numericPart}` || p.id === numericPart
    );
    if (idx !== -1) {
      pgs[idx] = { ...pgs[idx], ...updates };
      this.setStorage(STORAGE_KEYS.PGS, pgs);
    }
  }

  public deletePG(id: string): void {
    const cleanId = id.toString();
    const numericPart = cleanId.replace(/^pg-/, '');
    const pgs = this.getPGs().filter(
      (p) => p.id !== cleanId && p.id !== `pg-${numericPart}` && p.id !== numericPart
    );
    this.setStorage(STORAGE_KEYS.PGS, pgs);
  }

  // Rooms
  public getRooms(pgId?: string): Room[] {
    const raw = this.getStorage<Room[]>(STORAGE_KEYS.ROOMS, INITIAL_ROOMS);
    const seenIds = new Set<string>();
    const deduplicated: Room[] = [];

    for (const r of raw) {
      if (!r || !r.id) continue;
      if (!seenIds.has(r.id)) {
        seenIds.add(r.id);
        deduplicated.push(r);
      }
    }

    if (pgId && pgId !== 'all') {
      const cleanPgId = pgId.toString();
      const numPgId = cleanPgId.replace(/^pg-/, '');
      return deduplicated.filter(
        (r) =>
          r.pgId === cleanPgId ||
          r.pgId === `pg-${numPgId}` ||
          r.pgId === numPgId
      );
    }
    return deduplicated;
  }

  public setRooms(rooms: Room[], notify = false): void {
    const seenIds = new Set<string>();
    const deduplicated: Room[] = [];
    for (const r of rooms) {
      if (!r || !r.id) continue;
      if (!seenIds.has(r.id)) {
        seenIds.add(r.id);
        deduplicated.push(r);
      }
    }
    this.setStorage(STORAGE_KEYS.ROOMS, deduplicated, notify);
  }

  public getRoomById(id: string): Room | undefined {
    const cleanId = id.toString();
    const numPart = cleanId.replace(/^rm-/, '');
    return this.getRooms().find(
      (r) => r.id === cleanId || r.id === `rm-${numPart}` || r.id === numPart
    );
  }

  public addRoom(room: Room): void {
    const rooms = this.getRooms();
    const existingIdx = rooms.findIndex((r) => r.id === room.id);
    if (existingIdx !== -1) {
      rooms[existingIdx] = { ...rooms[existingIdx], ...room };
    } else {
      rooms.unshift(room);
    }
    this.setStorage(STORAGE_KEYS.ROOMS, rooms);
  }

  public updateRoom(id: string, updates: Partial<Room>): void {
    const rooms = this.getRooms();
    const cleanId = id.toString();
    const numPart = cleanId.replace(/^rm-/, '');
    const idx = rooms.findIndex(
      (r) => r.id === cleanId || r.id === `rm-${numPart}` || r.id === numPart
    );
    if (idx !== -1) {
      rooms[idx] = { ...rooms[idx], ...updates };
      this.setStorage(STORAGE_KEYS.ROOMS, rooms);
    }
  }

  public deleteRoom(id: string): void {
    const cleanId = id.toString();
    const numPart = cleanId.replace(/^rm-/, '');
    const rooms = this.getRooms().filter(
      (r) => r.id !== cleanId && r.id !== `rm-${numPart}` && r.id !== numPart
    );
    this.setStorage(STORAGE_KEYS.ROOMS, rooms);
  }

  // Bookings
  public setBookings(bookings: Booking[], notify = false): void {
    const seenIds = new Set<string>();
    const deduplicated: Booking[] = [];
    for (const b of bookings) {
      if (!b || !b.id) continue;
      if (!seenIds.has(b.id)) {
        seenIds.add(b.id);
        deduplicated.push(b);
      }
    }
    this.setStorage(STORAGE_KEYS.BOOKINGS, deduplicated, notify);
  }

  public getBookings(tenantIdentifier?: string): Booking[] {
    const bookings = this.getStorage<Booking[]>(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS);
    if (tenantIdentifier) {
      const cleanId = tenantIdentifier.trim().toLowerCase();
      const cleanDigits = tenantIdentifier.replace(/\D/g, '');
      return bookings.filter((b) => {
        if (b.tenantId === tenantIdentifier || b.tenantId?.toLowerCase() === cleanId) return true;
        if (b.tenantEmail && b.tenantEmail.toLowerCase() === cleanId) return true;
        if (b.tenantName && b.tenantName.toLowerCase() === cleanId) return true;
        if (cleanDigits.length >= 7) {
          const bDigits = b.tenantPhone.replace(/\D/g, '');
          if (bDigits && (bDigits.endsWith(cleanDigits) || cleanDigits.endsWith(bDigits))) return true;
        }
        return false;
      });
    }
    return bookings;
  }

  public getBookingById(id: string): Booking | undefined {
    return this.getBookings().find((b) => b.id === id);
  }

  public addBooking(booking: Booking): void {
    const bookings = this.getBookings();
    bookings.unshift(booking);
    this.setStorage(STORAGE_KEYS.BOOKINGS, bookings);

    // Notify owner
    this.addNotification({
      id: `notif-${Date.now()}`,
      roleTarget: 'owner',
      title: 'New Booking Created',
      message: `${booking.tenantName} booked ${booking.roomType} room ${booking.roomNumber} at ${booking.pgName}.`,
      type: 'booking',
      link: '/owner/bookings',
      isRead: false,
      timestamp: new Date().toISOString(),
    });
  }

  public updateBookingStatus(
    id: string,
    status: BookingStatus,
    reason?: string
  ): Booking | undefined {
    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx !== -1) {
      bookings[idx].status = status;
      if (reason) bookings[idx].rejectionReason = reason;
      this.setStorage(STORAGE_KEYS.BOOKINGS, bookings);

      const booking = bookings[idx];
      // If approved, update room occupancy and assign tenant
      if (status === 'approved') {
        const room =
          this.getRoomById(booking.roomId) ||
          this.getRooms().find(
            (r) => r.roomNumber.toLowerCase() === booking.roomNumber.toLowerCase()
          );
        if (room) {
          const alreadyInRoom = room.occupants.some(
            (o) => o.tenantId === booking.tenantId || o.phone === booking.tenantPhone
          );
          if (!alreadyInRoom) {
            const nextBed = room.occupants.length + 1;
            room.occupants.push({
              tenantId: booking.tenantId,
              name: booking.tenantName,
              phone: booking.tenantPhone,
              bedNumber: nextBed,
              moveInDate: booking.moveInDate,
            });
            room.occupiedCount = room.occupants.length;
            room.status =
              room.occupiedCount >= room.capacity
                ? 'occupied'
                : room.occupiedCount > 0
                ? 'partially_occupied'
                : 'available';
            this.updateRoom(room.id, room);
          }
        }

        // Also update User profile and ensure resident exists for login
        const allUsers = this.getUsers();
        const userToUpdate = allUsers.find(
          (u) =>
            u.id === booking.tenantId ||
            (booking.tenantEmail && u.email.toLowerCase() === booking.tenantEmail.toLowerCase()) ||
            (booking.tenantPhone && u.phone.replace(/\D/g, '') === booking.tenantPhone.replace(/\D/g, '')) ||
            u.name.toLowerCase() === booking.tenantName.toLowerCase()
        );
        if (userToUpdate) {
          this.updateUser(userToUpdate.id, {
            pgId: booking.pgId,
            roomNumber: booking.roomNumber,
            name: booking.tenantName,
            phone: booking.tenantPhone,
            aadhaarMasked: booking.idProofNumber || userToUpdate.aadhaarMasked,
          });
        } else {
          const cleanPhone = booking.tenantPhone.replace(/\D/g, '');
          const newResident: User = {
            id: booking.tenantId || `usr-${Date.now()}`,
            name: booking.tenantName,
            email: booking.tenantEmail || `${cleanPhone || 'tenant'}@staynest.com`,
            phone: booking.tenantPhone,
            role: 'tenant',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
            aadhaarMasked: booking.idProofNumber || 'XXXX-XXXX-4819',
            pgId: booking.pgId,
            roomNumber: booking.roomNumber,
            createdAt: new Date().toISOString(),
          };
          this.addUser(newResident);
        }

        // Notify tenant
        this.addNotification({
          id: `notif-${Date.now()}`,
          userId: booking.tenantId,
          title: 'Booking Approved!',
          message: `Congratulations! Your booking for ${booking.roomNumber} at ${booking.pgName} has been approved. Move-in date: ${booking.moveInDate}.`,
          type: 'booking',
          link: '/tenant/bookings',
          isRead: false,
          timestamp: new Date().toISOString(),
        });
      } else if (status === 'rejected') {
        this.addNotification({
          id: `notif-${Date.now()}`,
          userId: booking.tenantId,
          title: 'Booking Update',
          message: `Your booking for ${booking.roomNumber} at ${booking.pgName} was rejected. Reason: ${reason || 'Capacity exceeded'}`,
          type: 'booking',
          link: '/tenant/bookings',
          isRead: false,
          timestamp: new Date().toISOString(),
        });
      }

      return booking;
    }
    return undefined;
  }

  // Invoices & Rent Payments
  public setInvoices(invoices: RentInvoice[], notify = false): void {
    const seenIds = new Set<string>();
    const seenComposite = new Set<string>();
    const deduplicated: RentInvoice[] = [];
    for (const inv of invoices) {
      if (!inv || !inv.id) continue;
      const compositeKey = `${inv.tenantId || ''}_${inv.month || ''}_${inv.year || ''}`;
      if (!seenIds.has(inv.id) && (compositeKey === '__' || !seenComposite.has(compositeKey))) {
        seenIds.add(inv.id);
        if (compositeKey !== '__') seenComposite.add(compositeKey);
        deduplicated.push(inv);
      }
    }
    this.setStorage(STORAGE_KEYS.INVOICES, deduplicated, notify);
  }

  public deleteInvoice(id: string, notify = false): void {
    const cleanId = id.toString();
    const numId = cleanId.replace(/^(inv|rp)-/i, '');
    const invoices = this.getInvoices().filter(
      (i) => i.id !== cleanId && i.id !== `inv-${numId}` && i.id !== `rp-${numId}`
    );
    this.setStorage(STORAGE_KEYS.INVOICES, invoices, notify);
  }

  public getInvoices(tenantId?: string): RentInvoice[] {
    const invoices = this.getStorage<RentInvoice[]>(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    if (tenantId) {
      return invoices.filter((i) => i.tenantId === tenantId);
    }
    return invoices;
  }

  public getInvoiceById(id: string): RentInvoice | undefined {
    const cleanId = id.toString();
    const numId = cleanId.replace(/^(inv|rp)-/i, '');
    return this.getInvoices().find(
      (i) => i.id === cleanId || i.id === `inv-${numId}` || i.id === `rp-${numId}`
    );
  }

  public addInvoice(invoice: RentInvoice): void {
    const invoices = this.getInvoices();
    const existingIndex = invoices.findIndex(
      (i) =>
        i.id === invoice.id ||
        (i.tenantId === invoice.tenantId && i.month === invoice.month && i.year === invoice.year)
    );
    if (existingIndex >= 0) {
      invoices[existingIndex] = invoice;
    } else {
      invoices.unshift(invoice);
    }
    this.setStorage(STORAGE_KEYS.INVOICES, invoices, false);

    this.addNotification({
      id: `notif-${Date.now()}`,
      userId: invoice.tenantId,
      title: `Rent Invoice: ${invoice.month} ${invoice.year}`,
      message: `Rent invoice of ₹${invoice.totalAmount.toLocaleString('en-IN')} for ${invoice.roomNumber} generated. Due date: ${invoice.dueDate}.`,
      type: 'rent',
      link: '/tenant/rent',
      isRead: false,
      timestamp: new Date().toISOString(),
    });
  }

  public payInvoice(
    id: string,
    amount: number,
    method: 'UPI' | 'Card' | 'NetBanking' | 'Cash',
    ref: string
  ): RentInvoice | undefined {
    const invoices = this.getInvoices();
    const cleanId = id.toString();
    const numId = cleanId.replace(/^(inv|rp)-/i, '');
    const idx = invoices.findIndex(
      (i) => i.id === cleanId || i.id === `inv-${numId}` || i.id === `rp-${numId}`
    );
    if (idx !== -1) {
      const inv = invoices[idx];
      inv.paidAmount = (inv.paidAmount || 0) + amount;
      inv.pendingAmount = Math.max(0, inv.totalAmount - inv.paidAmount);
      inv.paidDate = new Date().toISOString().split('T')[0];
      inv.paymentMethod = method;
      inv.transactionRef = ref;
      inv.status = inv.pendingAmount === 0 ? 'paid' : 'partially_paid';

      this.setStorage(STORAGE_KEYS.INVOICES, invoices, false);

      // Notify tenant
      this.addNotification({
        id: `notif-${Date.now()}`,
        userId: inv.tenantId,
        title: 'Payment Received Successfully',
        message: `₹${amount.toLocaleString('en-IN')} received for invoice ${inv.invoiceNumber}. Thank you!`,
        type: 'payment',
        link: '/tenant/rent',
        isRead: false,
        timestamp: new Date().toISOString(),
      });

      // Notify owner
      this.addNotification({
        id: `notif-${Date.now()}-own`,
        roleTarget: 'owner',
        title: 'Rent Collected',
        message: `${inv.tenantName} paid ₹${amount.toLocaleString('en-IN')} for Room ${inv.roomNumber} via ${method}.`,
        type: 'payment',
        link: '/owner/rent',
        isRead: false,
        timestamp: new Date().toISOString(),
      });

      return inv;
    }
    return undefined;
  }

  // Complaints
  public getComplaints(tenantId?: string): Complaint[] {
    const complaints = this.getStorage<Complaint[]>(STORAGE_KEYS.COMPLAINTS, INITIAL_COMPLAINTS);
    if (tenantId) {
      return complaints.filter((c) => c.tenantId === tenantId);
    }
    return complaints;
  }

  public getComplaintById(id: string): Complaint | undefined {
    return this.getComplaints().find((c) => c.id === id);
  }

  public addComplaint(complaint: Complaint): void {
    const complaints = this.getComplaints();
    complaints.unshift(complaint);
    this.setStorage(STORAGE_KEYS.COMPLAINTS, complaints);

    // Notify owner
    this.addNotification({
      id: `notif-${Date.now()}`,
      roleTarget: 'owner',
      title: `New Complaint #${complaint.ticketNumber}`,
      message: `${complaint.tenantName} (${complaint.roomNumber}): ${complaint.title}`,
      type: 'complaint',
      link: '/owner/complaints',
      isRead: false,
      timestamp: new Date().toISOString(),
    });
  }

  public updateComplaintStatus(
    id: string,
    status: ComplaintStatus,
    assignedTo?: string,
    commentText?: string,
    commentRole: 'admin' | 'owner' | 'tenant' | 'security' = 'owner',
    senderName = 'Property Management'
  ): Complaint | undefined {
    const complaints = this.getComplaints();
    const idx = complaints.findIndex((c) => c.id === id);
    if (idx !== -1) {
      complaints[idx].status = status;
      complaints[idx].updatedAt = new Date().toISOString();
      if (assignedTo) complaints[idx].assignedTo = assignedTo;
      if (status === 'resolved' || status === 'closed') {
        complaints[idx].resolvedAt = new Date().toISOString();
      }

      if (commentText) {
        complaints[idx].comments.push({
          id: `comm-${Date.now()}`,
          senderName,
          role: commentRole,
          message: commentText,
          timestamp: new Date().toISOString(),
        });
      }

      this.setStorage(STORAGE_KEYS.COMPLAINTS, complaints);

      // Notify tenant
      this.addNotification({
        id: `notif-${Date.now()}`,
        userId: complaints[idx].tenantId,
        title: `Complaint #${complaints[idx].ticketNumber} ${status.toUpperCase().replace('_', ' ')}`,
        message: `Your complaint "${complaints[idx].title}" status has changed to ${status}.`,
        type: 'complaint',
        link: '/tenant/complaints',
        isRead: false,
        timestamp: new Date().toISOString(),
      });

      return complaints[idx];
    }
    return undefined;
  }

  public addComplaintComment(
    id: string,
    senderName: string,
    role: 'admin' | 'owner' | 'tenant' | 'security',
    message: string
  ): void {
    const complaints = this.getComplaints();
    const idx = complaints.findIndex((c) => c.id === id);
    if (idx !== -1) {
      complaints[idx].comments.push({
        id: `comm-${Date.now()}`,
        senderName,
        role,
        message,
        timestamp: new Date().toISOString(),
      });
      complaints[idx].updatedAt = new Date().toISOString();
      this.setStorage(STORAGE_KEYS.COMPLAINTS, complaints);
    }
  }

  // Visitors
  public getVisitors(tenantId?: string): Visitor[] {
    const visitors = this.getStorage<Visitor[]>(STORAGE_KEYS.VISITORS, INITIAL_VISITORS);
    if (tenantId) {
      return visitors.filter((v) => v.tenantId === tenantId);
    }
    return visitors;
  }

  public addVisitor(visitor: Visitor): void {
    const visitors = this.getVisitors();
    visitors.unshift(visitor);
    this.setStorage(STORAGE_KEYS.VISITORS, visitors);

    this.addNotification({
      id: `notif-${Date.now()}`,
      roleTarget: 'security',
      title: 'New Visitor Scheduled',
      message: `${visitor.visitorName} expected to visit ${visitor.tenantName} (${visitor.roomNumber}).`,
      type: 'visitor',
      link: '/security/visitors',
      isRead: false,
      timestamp: new Date().toISOString(),
    });
  }

  public updateVisitorStatus(
    id: string,
    status: VisitorStatus,
    timeIso?: string
  ): Visitor | undefined {
    const visitors = this.getVisitors();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx !== -1) {
      visitors[idx].status = status;
      const now = timeIso || new Date().toISOString();
      if (status === 'checked_in') {
        visitors[idx].checkInTime = now;
        // Notify tenant
        this.addNotification({
          id: `notif-${Date.now()}`,
          userId: visitors[idx].tenantId,
          title: 'Visitor Arrived at Gate',
          message: `${visitors[idx].visitorName} has checked in at the main gate.`,
          type: 'visitor',
          link: '/tenant/visitors',
          isRead: false,
          timestamp: now,
        });
      } else if (status === 'checked_out') {
        visitors[idx].checkOutTime = now;
      }
      this.setStorage(STORAGE_KEYS.VISITORS, visitors);
      return visitors[idx];
    }
    return undefined;
  }

  // Notifications
  public getNotifications(userId?: string, role?: string): AppNotification[] {
    const notifs = this.getStorage<AppNotification[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      INITIAL_NOTIFICATIONS
    );
    return notifs.filter((n) => {
      if (n.userId && n.userId === userId) return true;
      if (n.roleTarget && (n.roleTarget === role || n.roleTarget === 'all')) return true;
      if (!n.userId && !n.roleTarget) return true;
      return false;
    });
  }

  public markNotificationAsRead(id: string): void {
    const notifs = this.getStorage<AppNotification[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      INITIAL_NOTIFICATIONS
    );
    const idx = notifs.findIndex((n) => n.id === id);
    if (idx !== -1) {
      notifs[idx].isRead = true;
      this.setStorage(STORAGE_KEYS.NOTIFICATIONS, notifs);
    }
  }

  public markAllNotificationsRead(): void {
    const notifs = this.getStorage<AppNotification[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      INITIAL_NOTIFICATIONS
    );
    notifs.forEach((n) => (n.isRead = true));
    this.setStorage(STORAGE_KEYS.NOTIFICATIONS, notifs);
  }

  public addNotification(notification: AppNotification): void {
    const notifs = this.getStorage<AppNotification[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      INITIAL_NOTIFICATIONS
    );
    notifs.unshift(notification);
    this.setStorage(STORAGE_KEYS.NOTIFICATIONS, notifs);
  }
}

export const dataService = new DataService();
