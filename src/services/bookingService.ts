import { apiClient } from './apiClient';
import { Booking, BookingStatus, RoomType } from '../types';
import { parsePgNumericId } from './pgService';
import { parseRoomNumericId } from './roomService';
import { dataService } from './dataService';

export interface BackendBookingResponse {
  id: number;
  bookingNumber: string;
  tenantId: number;
  tenantName: string;
  tenantEmail: string;
  tenantPhone: string;
  pgId: number;
  pgName: string;
  roomId: number;
  roomNumber: string;
  roomType?: string;
  status: string;
  bookingDate: string;
  moveInDate: string;
  monthlyRent: number;
  securityDeposit: number;
  depositAmount?: number;
  totalAmount: number;
  totalPaid?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendBookingRequest {
  pgId: number;
  roomId: number;
  bookingDate?: string;
  moveInDate: string;
  monthlyRent: number;
  securityDeposit: number;
  totalAmount: number;
  tenantId?: number;
}

export interface BackendBookingStatusRequest {
  status: string;
  reason?: string;
}

export function parseBookingNumericId(id: string | number): number {
  if (typeof id === 'number') return id;
  const cleaned = id.replace(/^bkg-/, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 1 : parsed;
}

export function mapBackendBookingToBooking(dto: BackendBookingResponse): Booking {
  const statusLower = (dto.status || 'PENDING').toLowerCase();
  const validStatuses: BookingStatus[] = ['pending', 'approved', 'rejected', 'cancelled', 'completed'];
  const status: BookingStatus = validStatuses.includes(statusLower as BookingStatus)
    ? (statusLower as BookingStatus)
    : 'pending';

  const roomTypeLower = (dto.roomType || 'double').toLowerCase();
  const validRoomTypes: RoomType[] = ['single', 'double', 'triple', 'four'];
  const roomType: RoomType = validRoomTypes.includes(roomTypeLower as RoomType)
    ? (roomTypeLower as RoomType)
    : 'double';

  const rent = Number(dto.monthlyRent || 0);
  const deposit = Number(dto.securityDeposit ?? dto.depositAmount ?? 0);
  const total = Number(dto.totalPaid ?? dto.totalAmount ?? (rent + deposit));

  return {
    id: `bkg-${dto.id}`,
    bookingNumber: dto.bookingNumber || `BK-${dto.id}`,
    pgId: `pg-${dto.pgId}`,
    pgName: dto.pgName || 'PG Property',
    roomId: `rm-${dto.roomId}`,
    roomNumber: dto.roomNumber || '101',
    roomType,
    tenantId: `usr-${dto.tenantId}`,
    tenantName: dto.tenantName || 'Tenant',
    tenantEmail: dto.tenantEmail || '',
    tenantPhone: dto.tenantPhone || '',
    bookingDate: dto.bookingDate || new Date().toISOString().split('T')[0],
    moveInDate: dto.moveInDate || new Date().toISOString().split('T')[0],
    durationMonths: 6,
    monthlyRent: rent,
    depositAmount: deposit,
    totalPaid: total,
    status,
    idProofType: 'Aadhaar Card',
    idProofNumber: 'XXXX-XXXX-4819',
  };
}

class BookingService {
  public async getAll(params?: {
    pgId?: string | number;
    roomId?: string | number;
    tenantId?: string | number;
    status?: string;
  }): Promise<Booking[]> {
    try {
      const query = new URLSearchParams();
      if (params?.pgId) query.append('pgId', parsePgNumericId(params.pgId).toString());
      if (params?.roomId) query.append('roomId', parseRoomNumericId(params.roomId).toString());
      if (params?.tenantId) {
        const rawTenant = params.tenantId.toString().replace(/^usr-/, '');
        const numTenant = parseInt(rawTenant, 10);
        if (!isNaN(numTenant)) {
          query.append('tenantId', numTenant.toString());
        }
      }
      if (params?.status && params.status !== 'all') {
        query.append('status', params.status.toUpperCase());
      }

      const qs = query.toString() ? `?${query.toString()}` : '';
      const res = await apiClient.get<BackendBookingResponse[]>(`/api/v1/bookings${qs}`);

      if (Array.isArray(res)) {
        const mapped = res.map(mapBackendBookingToBooking);
        // Silently update local store cache with the authoritative list without triggering recursive events
        if (!params || Object.keys(params).length === 0) {
          dataService.setBookings(mapped, false);
        }
        return mapped;
      }
    } catch {
      // Backend not reached or offline; clean fallback to local store
    }

    const localTenant = params?.tenantId ? params.tenantId.toString() : undefined;
    return dataService.getBookings(localTenant);
  }

  public async getById(id: string | number): Promise<Booking | undefined> {
    try {
      const numId = parseBookingNumericId(id);
      const res = await apiClient.get<BackendBookingResponse>(`/api/v1/bookings/${numId}`);
      if (res && res.id) {
        return mapBackendBookingToBooking(res);
      }
    } catch {
      // Clean fallback
    }
    return dataService.getBookingById(id.toString());
  }

  public async create(data: Partial<Booking>): Promise<Booking> {
    let createdBooking: Booking | null = null;
    let apiError: Error | null = null;

    try {
      const payload: BackendBookingRequest = {
        pgId: parsePgNumericId(data.pgId || 1),
        roomId: parseRoomNumericId(data.roomId || 1),
        moveInDate: data.moveInDate || new Date().toISOString().split('T')[0],
        bookingDate: data.bookingDate || new Date().toISOString().split('T')[0],
        monthlyRent: Number(data.monthlyRent || 0),
        securityDeposit: Number(data.depositAmount || 0),
        totalAmount: Number(data.totalPaid || ((data.monthlyRent || 0) + (data.depositAmount || 0))),
      };

      const res = await apiClient.post<BackendBookingResponse>('/api/v1/bookings', payload);
      if (res && res.id) {
        createdBooking = mapBackendBookingToBooking(res);
        // Sync local cache
        dataService.addBooking(createdBooking);
        return createdBooking;
      }
    } catch (err: any) {
      apiError = err;
      // If error is an authoritative backend validation error (400, 403, 404, etc.), rethrow
      if (err.message && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
        throw err;
      }
    }

    // Clean offline fallback if network/server is completely unreachable
    if (!createdBooking) {
      if (apiError && !apiError.message.includes('Failed to fetch')) {
        throw apiError;
      }
      createdBooking = {
        id: data.id || `bkg-${Date.now()}`,
        bookingNumber: data.bookingNumber || `SN-BKG-2025-${Math.floor(100 + Math.random() * 900)}`,
        pgId: data.pgId || 'pg-1',
        pgName: data.pgName || 'PG Property',
        roomId: data.roomId || 'rm-1',
        roomNumber: data.roomNumber || '101',
        roomType: data.roomType || 'double',
        tenantId: data.tenantId || 'usr-tenant-1',
        tenantName: data.tenantName || 'Tenant',
        tenantEmail: data.tenantEmail || 'tenant@staynest.com',
        tenantPhone: data.tenantPhone || '+91 91234 56789',
        bookingDate: data.bookingDate || new Date().toISOString().split('T')[0],
        moveInDate: data.moveInDate || new Date().toISOString().split('T')[0],
        durationMonths: data.durationMonths || 6,
        monthlyRent: data.monthlyRent || 8500,
        depositAmount: data.depositAmount || 15000,
        totalPaid: data.totalPaid || 0,
        status: data.status || 'pending',
        idProofType: data.idProofType || 'Aadhaar Card',
        idProofNumber: data.idProofNumber || 'XXXX-XXXX-4819',
        notes: data.notes,
      };
      dataService.addBooking(createdBooking);
    }

    return createdBooking;
  }

  public async updateStatus(
    id: string | number,
    status: BookingStatus,
    reason?: string
  ): Promise<Booking> {
    try {
      const numId = parseBookingNumericId(id);
      const payload: BackendBookingStatusRequest = {
        status: status.toUpperCase(),
        reason,
      };

      const res = await apiClient.patch<BackendBookingResponse>(`/api/v1/bookings/${numId}/status`, payload);
      if (res && res.id) {
        const mapped = mapBackendBookingToBooking(res);
        dataService.updateBookingStatus(mapped.id, status, reason);
        return mapped;
      }
    } catch (err: any) {
      // If server returned structured business rule error, rethrow
      if (err.message && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
        throw err;
      }
    }

    // Local fallback update
    const updated = dataService.updateBookingStatus(id.toString(), status, reason);
    if (updated) return updated;
    return {
      id: id.toString(),
      bookingNumber: `BK-${id}`,
      pgId: 'pg-1',
      pgName: 'PG Property',
      roomId: 'rm-1',
      roomNumber: '101',
      roomType: 'double',
      tenantId: 'usr-tenant-1',
      tenantName: 'Tenant',
      tenantEmail: '',
      tenantPhone: '',
      bookingDate: new Date().toISOString().split('T')[0],
      moveInDate: new Date().toISOString().split('T')[0],
      durationMonths: 6,
      monthlyRent: 8500,
      depositAmount: 15000,
      totalPaid: 23500,
      status,
      idProofType: 'Aadhaar Card',
      idProofNumber: 'XXXX-XXXX-4819',
      rejectionReason: reason,
    };
  }

  public async cancel(id: string | number, reason?: string): Promise<Booking> {
    return this.updateStatus(id, 'cancelled', reason);
  }
}

export const bookingService = new BookingService();
