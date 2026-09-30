import { apiClient } from './apiClient';
import { RentInvoice, InvoiceStatus, PaymentMethod } from '../types';
import { parsePgNumericId } from './pgService';
import { parseRoomNumericId } from './roomService';
import { dataService } from './dataService';

export interface BackendRentPaymentResponse {
  id: number;
  invoiceNumber: string;
  tenantId: number;
  tenantName: string;
  tenantEmail?: string;
  tenantPhone?: string;
  bookingId?: number;
  pgId: number;
  pgName: string;
  roomId: number;
  roomNumber: string;
  billingMonth: number;
  billingYear: number;
  rentAmount: number;
  maintenanceAmount: number;
  electricityAmount: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  dueDate: string;
  paidDate?: string;
  paymentMethod?: PaymentMethod;
  transactionReference?: string;
  status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE';
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendRentPaymentRequest {
  tenantId?: number;
  bookingId?: number;
  pgId?: number;
  roomId?: number;
  billingMonth?: number;
  billingYear?: number;
  rentAmount?: number;
  maintenanceAmount?: number;
  electricityAmount?: number;
  totalAmount?: number;
  paidAmount?: number;
  amount?: number;
  dueDate?: string;
  paidDate?: string;
  paymentMethod?: PaymentMethod;
  transactionReference?: string;
  status?: string;
  notes?: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function monthNumberToName(monthNum: number): string {
  if (monthNum >= 1 && monthNum <= 12) {
    return MONTH_NAMES[monthNum - 1];
  }
  return 'Unknown';
}

export function monthNameToNumber(name: string | number): number {
  if (typeof name === 'number') return name;
  const num = parseInt(name, 10);
  if (!isNaN(num) && num >= 1 && num <= 12) return num;
  const idx = MONTH_NAMES.findIndex((m) => m.toLowerCase() === name.trim().toLowerCase());
  return idx !== -1 ? idx + 1 : new Date().getMonth() + 1;
}

export function parseRentPaymentNumericId(id: string | number): number {
  if (typeof id === 'number') return id;
  const cleaned = id.replace(/^inv-/, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 1 : parsed;
}

export function mapBackendRentPaymentToInvoice(dto: BackendRentPaymentResponse): RentInvoice {
  const statusLower = (dto.status || 'PENDING').toLowerCase();
  const validStatuses: InvoiceStatus[] = ['paid', 'pending', 'partially_paid', 'overdue'];
  const status: InvoiceStatus = validStatuses.includes(statusLower as InvoiceStatus)
    ? (statusLower as InvoiceStatus)
    : 'pending';

  return {
    id: `inv-${dto.id}`,
    invoiceNumber: dto.invoiceNumber || `INV-${dto.id}`,
    tenantId: `usr-${dto.tenantId}`,
    tenantName: dto.tenantName || 'Tenant',
    tenantPhone: dto.tenantPhone || '',
    pgId: `pg-${dto.pgId}`,
    pgName: dto.pgName || 'PG Property',
    roomId: `rm-${dto.roomId}`,
    roomNumber: dto.roomNumber || '101',
    month: monthNumberToName(dto.billingMonth),
    year: dto.billingYear,
    rentAmount: Number(dto.rentAmount || 0),
    maintenanceAmount: Number(dto.maintenanceAmount || 0),
    electricityAmount: Number(dto.electricityAmount || 0),
    totalAmount: Number(dto.totalAmount || 0),
    paidAmount: Number(dto.paidAmount || 0),
    pendingAmount: Number(dto.pendingAmount || 0),
    dueDate: dto.dueDate || '',
    paidDate: dto.paidDate,
    paymentMethod: dto.paymentMethod,
    transactionRef: dto.transactionReference,
    status,
  };
}

class RentPaymentService {
  public async getAll(params?: {
    pgId?: string | number;
    roomId?: string | number;
    tenantId?: string | number;
    status?: string;
    month?: number | string;
    year?: number;
  }): Promise<RentInvoice[]> {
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
      if (params?.month) {
        const m = typeof params.month === 'number' ? params.month : monthNameToNumber(params.month);
        query.append('month', m.toString());
      }
      if (params?.year) {
        query.append('year', params.year.toString());
      }

      const qs = query.toString() ? `?${query.toString()}` : '';
      const res = await apiClient.get<BackendRentPaymentResponse[]>(`/api/v1/rent-payments${qs}`);

      if (Array.isArray(res)) {
        const mapped = res.map(mapBackendRentPaymentToInvoice);
        // Silently sync local store cache without triggering loop events
        if (!params || Object.keys(params).length === 0) {
          dataService.setInvoices(mapped, false);
        }
        return mapped;
      }
    } catch {
      // Backend unavailable; clean fallback to local store
    }

    const localTenant = params?.tenantId ? params.tenantId.toString() : undefined;
    return dataService.getInvoices(localTenant);
  }

  public async getById(id: string | number): Promise<RentInvoice | undefined> {
    try {
      const numId = parseRentPaymentNumericId(id);
      const res = await apiClient.get<BackendRentPaymentResponse>(`/api/v1/rent-payments/${numId}`);
      if (res && res.id) {
        return mapBackendRentPaymentToInvoice(res);
      }
    } catch {
      // Fallback
    }
    return dataService.getInvoiceById(id.toString());
  }

  public async create(data: {
    tenantId: string | number;
    pgId: string | number;
    roomId: string | number;
    bookingId?: string | number;
    billingMonth: number | string;
    billingYear: number;
    rentAmount?: number;
    maintenanceAmount?: number;
    electricityAmount?: number;
    dueDate?: string;
    notes?: string;
  }): Promise<RentInvoice> {
    const rawTenant = data.tenantId.toString().replace(/^usr-/, '');
    const numTenant = parseInt(rawTenant, 10);
    const m = typeof data.billingMonth === 'number' ? data.billingMonth : monthNameToNumber(data.billingMonth);

    const payload: BackendRentPaymentRequest = {
      tenantId: isNaN(numTenant) ? 4 : numTenant,
      pgId: parsePgNumericId(data.pgId),
      roomId: parseRoomNumericId(data.roomId),
      bookingId: data.bookingId ? parseInt(data.bookingId.toString().replace(/^bkg-/, ''), 10) : undefined,
      billingMonth: m,
      billingYear: data.billingYear,
      rentAmount: data.rentAmount,
      maintenanceAmount: data.maintenanceAmount ?? 0,
      electricityAmount: data.electricityAmount ?? 0,
      dueDate: data.dueDate,
      notes: data.notes,
    };

    try {
      const res = await apiClient.post<BackendRentPaymentResponse>('/api/v1/rent-payments', payload);
      if (res && res.id) {
        const mapped = mapBackendRentPaymentToInvoice(res);
        dataService.addInvoice(mapped);
        return mapped;
      }
    } catch (err: any) {
      // If server returned structured business rule error (400 duplicate invoice, 403, 404), throw for UI display
      if (err.message && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
        throw err;
      }
    }

    // Local fallback if server unreachable
    const total = (data.rentAmount || 8000) + (data.maintenanceAmount || 500) + (data.electricityAmount || 400);
    const fallbackInv: RentInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-${data.billingYear}-${String(m).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`,
      tenantId: data.tenantId.toString(),
      tenantName: 'Tenant',
      tenantPhone: '+91 91234 56789',
      pgId: data.pgId.toString(),
      pgName: 'PG Property',
      roomId: data.roomId.toString(),
      roomNumber: '101',
      month: monthNumberToName(m),
      year: data.billingYear,
      rentAmount: data.rentAmount || 8000,
      maintenanceAmount: data.maintenanceAmount || 500,
      electricityAmount: data.electricityAmount || 400,
      totalAmount: total,
      paidAmount: 0,
      pendingAmount: total,
      dueDate: data.dueDate || `${data.billingYear}-${String(m).padStart(2, '0')}-05`,
      status: 'pending',
    };
    dataService.addInvoice(fallbackInv);
    return fallbackInv;
  }

  public async recordPayment(
    id: string | number,
    data: {
      amount: number;
      paymentMethod: PaymentMethod;
      transactionReference?: string;
      paidDate?: string;
    }
  ): Promise<RentInvoice> {
    try {
      const numId = parseRentPaymentNumericId(id);
      const payload: BackendRentPaymentRequest = {
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        transactionReference: data.transactionReference,
        paidDate: data.paidDate || new Date().toISOString().split('T')[0],
      };

      const res = await apiClient.patch<BackendRentPaymentResponse>(`/api/v1/rent-payments/${numId}`, payload);
      if (res && res.id) {
        const mapped = mapBackendRentPaymentToInvoice(res);
        dataService.updateInvoice(mapped.id, mapped);
        return mapped;
      }
    } catch (err: any) {
      if (err.message && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
        throw err;
      }
    }

    // Local fallback
    const updated = dataService.payInvoice(
      id.toString(),
      data.amount,
      data.paymentMethod,
      data.transactionReference || `TXN-${Date.now()}`
    );
    if (updated) return updated;

    const existing = dataService.getInvoiceById(id.toString());
    if (existing) {
      existing.paidAmount = (existing.paidAmount || 0) + data.amount;
      existing.pendingAmount = Math.max(0, existing.totalAmount - existing.paidAmount);
      existing.status = existing.pendingAmount === 0 ? 'paid' : 'partially_paid';
      return existing;
    }

    throw new Error('Invoice not found');
  }

  public async delete(id: string | number): Promise<void> {
    try {
      const numId = parseRentPaymentNumericId(id);
      await apiClient.delete(`/api/v1/rent-payments/${numId}`);
    } catch (err: any) {
      if (err.message && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
        throw err;
      }
    }
    dataService.deleteInvoice(id.toString());
  }
}

export const rentPaymentService = new RentPaymentService();
