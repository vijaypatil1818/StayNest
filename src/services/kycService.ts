import { apiClient } from './apiClient';

export type KycDocType = 'aadhaar' | 'pan' | 'police';
export type KycStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface KycDoc {
  id: number | null;
  userId: number;
  tenantName: string;
  tenantEmail: string;
  docType: 'AADHAAR' | 'PAN' | 'POLICE';
  numberMasked: string | null;
  fileName: string | null;
  status: KycStatus;
  rejectReason: string | null;
  uploadedAt: string | null;
  reviewedAt: string | null;
}

export interface TenantKyc {
  userId: number;
  name: string;
  email: string;
  aadhaar: KycDoc | null;
  pan: KycDoc | null;
  police: KycDoc | null;
  fullyVerified: boolean;
}

export const KYC_TYPES: KycDocType[] = ['aadhaar', 'pan', 'police'];
export const MAX_KYC_PDF_BYTES = 2 * 1024 * 1024;
const BASE = '/api/v1/kyc';

export const kycService = {
  /** The signed-in tenant's three documents (missing ones come back as NOT_SUBMITTED). */
  getMine: () => apiClient.get<KycDoc[]>(`${BASE}/me`),

  upload: (type: KycDocType, number: string, file: File, tenantId?: number) => {
    const form = new FormData();
    form.append('number', number);
    form.append('file', file);
    if (tenantId != null) form.append('tenantId', String(tenantId));
    return apiClient.postForm<KycDoc>(`${BASE}/${type}`, form);
  },

  /** Owner/admin: every tenant they manage with all three document statuses. */
  registry: () => apiClient.get<TenantKyc[]>(`${BASE}/tenants`),

  review: (type: KycDocType, id: number, status: 'VERIFIED' | 'REJECTED', reason?: string) =>
    apiClient.patch<KycDoc>(`${BASE}/${type}/${id}`, { status, reason }),

  /** Opens the PDF in a new tab. The endpoint needs the JWT, so a plain link would not work. */
  openFile: async (type: KycDocType, id: number) => {
    const tab = window.open('', '_blank'); // open synchronously so popup blockers allow it
    try {
      const url = URL.createObjectURL(await apiClient.getBlob(`${BASE}/${type}/${id}/file`));
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      tab?.close();
      throw e;
    }
  },
};

export const byType = (docs: KycDoc[] | null, type: KycDocType) =>
  docs?.find((d) => d.docType === type.toUpperCase()) ?? null;
