import { apiClient } from './apiClient';

export type AadhaarKycStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface AadhaarKyc {
  id: number | null;
  userId: number;
  tenantName: string;
  tenantEmail: string;
  aadhaarMasked: string | null;
  fileName: string | null;
  status: AadhaarKycStatus;
  rejectReason: string | null;
  uploadedAt: string | null;
  reviewedAt: string | null;
}

const BASE = '/api/v1/kyc/aadhaar';

export const MAX_AADHAAR_PDF_BYTES = 2 * 1024 * 1024;

export const kycService = {
  getMine: () => apiClient.get<AadhaarKyc>(`${BASE}/me`),

  upload: (aadhaarNumber: string, file: File) => {
    const form = new FormData();
    form.append('aadhaarNumber', aadhaarNumber);
    form.append('file', file);
    return apiClient.postForm<AadhaarKyc>(BASE, form);
  },

  list: () => apiClient.get<AadhaarKyc[]>(BASE),

  review: (id: number, status: 'VERIFIED' | 'REJECTED', reason?: string) =>
    apiClient.patch<AadhaarKyc>(`${BASE}/${id}`, { status, reason }),

  /** Opens the PDF in a new tab. The endpoint needs the JWT, so a plain link would not work. */
  openFile: async (id: number) => {
    const tab = window.open('', '_blank'); // open synchronously so popup blockers allow it
    try {
      const url = URL.createObjectURL(await apiClient.getBlob(`${BASE}/${id}/file`));
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      tab?.close();
      throw e;
    }
  },
};
