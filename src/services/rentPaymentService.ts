import { apiClient } from './apiClient';
import { RentInvoice, InvoiceStatus, PaymentMethod } from '../types';
import { parsePgNumericId } from './pgService';
import { parseRoomNumericId } from './roomService';
import { parseBookingNumericId } from './bookingService';
import { dataService } from './dataService';

export interface BackendRentPaymentResponse {
  id: number;
  invoiceNumber: string;
  tenantId: number;
  tenantName: string;
  tenantPhone: string;
  tenantEmail?: string;
  pgId: number;
  pgName: string;
  roomId: number;
  roomNumber: string;
  bookingId: number;
  bookingNumber?: string;
  billingMonth: string;
  billingYear: number;
  rentAmount: number;
  maintenanceAmount: number;
  electricityAmount: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  dueDate: string;
  paidDate?: string | null;
  paymentStatus: string;
  paymentMethod?: string | null;
  transactionRef?: string | null;
  overdue: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendRentPaymentRequest {
  tenantId: number;
  bookingId: number;
  pgId: number;
  roomId: number;
  billingMonth: string;
  billingYear: number;
  rentAmount: number;
  maintenanceAmount?: number;
  electricityAmount?: number;
  totalAmount?: number;
  dueDate: string;
}

export interface BackendRecordPaymentRequest {
  amount: number;
  paymentMethod: string;
  transactionRef?: string;
  paidDate?: string;
}

export interface BackendPaymentStatusRequest {
  status: string;
  paymentMethod?: string;
  transactionRef?: string;
  paidAmount?: number;
  paidDate?: string;
}

export function parseRentPaymentNumericId(id: string | number): number {
  if (typeof id === 'number') return id;
  const cleaned = id.replace(/^(inv|rp)-/i, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 1 : parsed;
}

export function parseUserNumericId(id: string | number): number {
  if (typeof id === 'number') return id;
  const cleaned = id.replace(/^usr-/i, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 1 : parsed;
}

export function mapBackendRentPaymentToInvoice(dto: BackendRentPaymentResponse): RentInvoice {
  const statusLower = (dto.paymentStatus || 'PENDING').toLowerCase();
  let status: InvoiceStatus = 'pending';
  if (dto.overdue || statusLower === 'overdue') {
    status = 'overdue';
  } else if (statusLower === 'paid') {
    status = 'paid';
  } else if (statusLower === 'partially_paid') {
    status = 'partially_paid';
  } else {
    status = 'pending';
  }

  let paymentMethod: PaymentMethod | undefined;
  if (dto.paymentMethod) {
    const pm = dto.paymentMethod.toUpperCase();
    if (pm === 'UPI') paymentMethod = 'UPI';
    else if (pm === 'CARD') paymentMethod = 'Card';
    else if (pm === 'NETBANKING' || pm === 'NET_BANKING') paymentMethod = 'NetBanking';
    else if (pm === 'CASH') paymentMethod = 'Cash';
  }

  return {
    id: `inv-${dto.id}`,
    invoiceNumber: dto.invoiceNumber || `INV-${dto.billingYear}-${dto.id}`,
    tenantId: `usr-${dto.tenantId}`,
    tenantName: dto.tenantName || 'Tenant',
    tenantPhone: dto.tenantPhone || '',
    pgId: `pg-${dto.pgId}`,
    pgName: dto.pgName || 'PG Property',
    roomId: `rm-${dto.roomId}`,
    roomNumber: dto.roomNumber || 'Room',
    month: dto.billingMonth,
    year: dto.billingYear,
    rentAmount: Number(dto.rentAmount || 0),
    maintenanceAmount: Number(dto.maintenanceAmount || 0),
    electricityAmount: Number(dto.electricityAmount || 0),
    totalAmount: Number(dto.totalAmount || 0),
    paidAmount: Number(dto.paidAmount || 0),
    pendingAmount: Number(dto.pendingAmount || 0),
    dueDate: dto.dueDate,
    paidDate: dto.paidDate || undefined,
    paymentMethod,
    transactionRef: dto.transactionRef || undefined,
    status,
  };
}

class RentPaymentService {
  /**
   * Fetch all invoices according to caller's role (enforced by backend Spring Security)
   * Supports optional query filtering.
   */
  public async getAll(params?: {
    pgId?: string | number;
    tenantId?: string | number;
    month?: string;
    year?: number;
    status?: string;
  }): Promise<RentInvoice[]> {
    try {
      const query = new URLSearchParams();
      if (params?.pgId) query.append('pgId', parsePgNumericId(params.pgId).toString());
      if (params?.tenantId) query.append('tenantId', parseUserNumericId(params.tenantId).toString());
      if (params?.month) query.append('month', params.month);
      if (params?.year) query.append('year', params.year.toString());
      if (params?.status && params.status !== 'all') {
        query.append('status', params.status.toUpperCase());
      }

      const qs = query.toString() ? `?${query.toString()}` : '';
      const res = await apiClient.get<BackendRentPaymentResponse[]>(`/api/v1/rent-payments${qs}`);

      if (Array.isArray(res)) {
        const mapped = res.map(mapBackendRentPaymentToInvoice);
        // Sync cache without duplicate events
        dataService.setInvoices(mapped, false);
        return mapped;
      }
    } catch (err) {
      console.warn('Backend rent payments unavailable, using local cache fallback', err);
    }

    const localTenant = params?.tenantId ? params.tenantId.toString() : undefined;
    return dataService.getInvoices(localTenant);
  }

  /**
   * Get invoice details by ID
   */
  public async getById(id: string | number): Promise<RentInvoice | undefined> {
    try {
      const numId = parseRentPaymentNumericId(id);
      const res = await apiClient.get<BackendRentPaymentResponse>(`/api/v1/rent-payments/${numId}`);
      if (res && res.id) {
        return mapBackendRentPaymentToInvoice(res);
      }
    } catch (err) {
      console.warn(`Failed to fetch invoice ${id} from backend`, err);
    }
    return dataService.getInvoiceById(id.toString());
  }

  /**
   * Record partial or full rent payment against invoice
   */
  public async recordPayment(
    id: string | number,
    payment: {
      amount: number;
      paymentMethod: string;
      transactionRef?: string;
      paidDate?: string;
    }
  ): Promise<RentInvoice> {
    const numId = parseRentPaymentNumericId(id);
    const methodUpper = payment.paymentMethod.toUpperCase().replace(/[\s_-]/g, '');
    let validMethod = 'UPI';
    if (methodUpper === 'CARD') validMethod = 'CARD';
    else if (methodUpper === 'NETBANKING') validMethod = 'NET_BANKING';
    else if (methodUpper === 'CASH') validMethod = 'CASH';
    else validMethod = 'UPI';

    const payload: BackendRecordPaymentRequest = {
      amount: Number(payment.amount),
      paymentMethod: validMethod,
      transactionRef: payment.transactionRef,
      paidDate: payment.paidDate || new Date().toISOString().split('T')[0],
    };

    const res = await apiClient.post<BackendRentPaymentResponse>(
      `/api/v1/rent-payments/${numId}/pay`,
      payload
    );

    const mapped = mapBackendRentPaymentToInvoice(res);

    // Keep dataService synchronized
    dataService.payInvoice(
      mapped.id,
      payment.amount,
      mapped.paymentMethod || 'UPI',
      mapped.transactionRef || ''
    );

    return mapped;
  }

  /**
   * Create a new rent invoice
   */
  public async create(data: BackendRentPaymentRequest): Promise<RentInvoice> {
    const res = await apiClient.post<BackendRentPaymentResponse>('/api/v1/rent-payments', data);
    const mapped = mapBackendRentPaymentToInvoice(res);
    dataService.addInvoice(mapped);
    return mapped;
  }

  /**
   * Update invoice payment status administratively
   */
  public async updateStatus(
    id: string | number,
    data: BackendPaymentStatusRequest
  ): Promise<RentInvoice> {
    const numId = parseRentPaymentNumericId(id);
    let validMethod: string | undefined = undefined;
    if (data.paymentMethod) {
      const methodUpper = data.paymentMethod.toUpperCase().replace(/[\s_-]/g, '');
      if (methodUpper === 'CARD') validMethod = 'CARD';
      else if (methodUpper === 'NETBANKING') validMethod = 'NET_BANKING';
      else if (methodUpper === 'CASH') validMethod = 'CASH';
      else validMethod = 'UPI';
    }

    const payload: BackendPaymentStatusRequest = {
      status: data.status.toUpperCase(),
      paymentMethod: validMethod,
      transactionRef: data.transactionRef,
      paidAmount: data.paidAmount,
      paidDate: data.paidDate,
    };

    const res = await apiClient.patch<BackendRentPaymentResponse>(
      `/api/v1/rent-payments/${numId}/status`,
      payload
    );
    const mapped = mapBackendRentPaymentToInvoice(res);
    // Update local cache
    const existing = dataService.getInvoices().map((inv) => (inv.id === mapped.id ? mapped : inv));
    dataService.setInvoices(existing, false);
    return mapped;
  }

  /**
   * Delete an invoice
   */
  public async delete(id: string | number): Promise<void> {
    const numId = parseRentPaymentNumericId(id);
    await apiClient.delete<void>(`/api/v1/rent-payments/${numId}`);
    dataService.deleteInvoice(numId.toString(), false);
  }

  /**
   * Get overdue invoices
   */
  public async getOverdue(dueDate?: string): Promise<RentInvoice[]> {
    try {
      const qs = dueDate ? `?dueDate=${dueDate}` : '';
      const res = await apiClient.get<BackendRentPaymentResponse[]>(
        `/api/v1/rent-payments/overdue${qs}`
      );
      if (Array.isArray(res)) {
        return res.map(mapBackendRentPaymentToInvoice);
      }
    } catch (err) {
      console.warn('Failed to query overdue invoices from backend', err);
    }
    return dataService.getInvoices().filter((i) => i.status === 'overdue');
  }
}

export const rentPaymentService = new RentPaymentService();
