export type UserRole = 'admin' | 'owner' | 'tenant' | 'security';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  emergencyContact?: string;
  dob?: string;
  gender?: 'male' | 'female' | 'other';
  aadhaarMasked?: string;
  panMasked?: string;
  pgId?: string;
  roomNumber?: string;
  businessName?: string;
  createdAt: string;
}

export interface Amenity {
  id: string;
  name: string;
  icon: string;
}

export interface PGProperty {
  id: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
  contactNumber: string;
  email: string;
  ownerId: string;
  ownerName: string;
  genderAllowed: 'male' | 'female' | 'unisex';
  amenities: string[];
  rules: string[];
  checkInTime: string;
  checkOutTime: string;
  images: string[];
  startingPrice: number;
  totalRooms: number;
  occupiedRooms: number;
  rating: number;
  reviewCount: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

export type RoomType = 'single' | 'double' | 'triple' | 'four';
export type RoomStatus = 'available' | 'partially_occupied' | 'occupied' | 'maintenance';

export interface RoomOccupant {
  tenantId: string;
  name: string;
  phone: string;
  bedNumber: number;
  moveInDate: string;
}

export interface Room {
  id: string;
  pgId: string;
  pgName: string;
  roomNumber: string;
  floor: number;
  type: RoomType;
  capacity: number;
  occupiedCount: number;
  monthlyRent: number;
  securityDeposit: number;
  amenities: string[];
  status: RoomStatus;
  images: string[];
  description: string;
  occupants: RoomOccupant[];
}

export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed';

export interface Booking {
  id: string;
  bookingNumber: string;
  pgId: string;
  pgName: string;
  roomId: string;
  roomNumber: string;
  roomType: RoomType;
  tenantId: string;
  tenantName: string;
  tenantEmail: string;
  tenantPhone: string;
  bookingDate: string;
  moveInDate: string;
  durationMonths: number;
  monthlyRent: number;
  depositAmount: number;
  totalPaid: number;
  status: BookingStatus;
  idProofType: string;
  idProofNumber: string;
  notes?: string;
  rejectionReason?: string;
}

export type InvoiceStatus = 'paid' | 'pending' | 'partially_paid' | 'overdue';
export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'Cash';

export interface RentInvoice {
  id: string;
  invoiceNumber: string;
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  pgId: string;
  pgName: string;
  roomId: string;
  roomNumber: string;
  month: string;
  year: number;
  rentAmount: number;
  maintenanceAmount: number;
  electricityAmount: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  dueDate: string;
  paidDate?: string;
  paymentMethod?: PaymentMethod;
  transactionRef?: string;
  status: InvoiceStatus;
}

export type ComplaintCategory =
  | 'plumbing'
  | 'electricity'
  | 'internet'
  | 'cleaning'
  | 'furniture'
  | 'ac'
  | 'water'
  | 'security'
  | 'other';

export type ComplaintPriority = 'low' | 'medium' | 'high' | 'critical';
export type ComplaintStatus = 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';

export interface ComplaintComment {
  id: string;
  senderName: string;
  role: UserRole;
  message: string;
  timestamp: string;
}

export interface Complaint {
  id: string;
  ticketNumber: string;
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  pgId: string;
  pgName: string;
  roomId: string;
  roomNumber: string;
  category: ComplaintCategory;
  title: string;
  description: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  imageUrl?: string;
  comments: ComplaintComment[];
}

export type VisitorStatus = 'expected' | 'checked_in' | 'checked_out';

export interface Visitor {
  id: string;
  passNumber: string;
  visitorName: string;
  phone: string;
  idType: 'Aadhaar' | 'Driving License' | 'Voter ID' | 'Passport';
  idNumberMasked: string;
  tenantId: string;
  tenantName: string;
  pgId: string;
  pgName: string;
  roomNumber: string;
  purpose: string;
  expectedDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: VisitorStatus;
  photoUrl?: string;
  notes?: string;
}

export type NotificationType =
  | 'rent'
  | 'payment'
  | 'booking'
  | 'complaint'
  | 'visitor'
  | 'system';

export interface AppNotification {
  id: string;
  userId?: string;
  roleTarget?: UserRole | 'all';
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
  isRead: boolean;
  timestamp: string;
}
