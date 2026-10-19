import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { byType, KYC_TYPES, kycService, TenantKyc } from '../../services/kycService';

/**
 * Real KYC status by tenant e-mail, for screens that list bookings.
 * Tenants can only see their own record; owners/admins get the registry they are allowed to see.
 */
export function useKycLookup() {
  const { role, currentUser } = useAuth();
  const [rows, setRows] = useState<Record<string, TenantKyc>>({});

  useEffect(() => {
    let load: Promise<TenantKyc[]>;
    if (role === 'tenant') {
      load = kycService.getMine().then((docs) => [{
        userId: docs[0]?.userId, name: docs[0]?.tenantName, email: docs[0]?.tenantEmail ?? currentUser?.email ?? '',
        aadhaar: byType(docs, 'aadhaar'), pan: byType(docs, 'pan'), police: byType(docs, 'police'),
        fullyVerified: KYC_TYPES.every((t) => byType(docs, t)?.status === 'VERIFIED'),
      } as TenantKyc]);
    } else if (role === 'owner' || role === 'admin') {
      load = kycService.registry();
    } else {
      load = Promise.resolve([]);
    }
    load.then((list) => setRows(Object.fromEntries(list.map((r) => [r.email.toLowerCase(), r])))).catch(() => setRows({}));
  }, [role, currentUser?.id]);

  return (email?: string) => (email ? rows[email.toLowerCase()] : undefined);
}

const label = (s?: string) => (s ?? 'NOT_SUBMITTED').replace('_', ' ').toLowerCase();

/** One-line summary: "Aadhaar XXXX-XXXX-0127 (verified) · PAN … · Police …" */
export const KycSummary: React.FC<{ kyc?: TenantKyc; className?: string }> = ({ kyc, className }) => {
  if (!kyc) return <span className={className}>KYC: not on record</span>;
  return (
    <span className={className}>
      Aadhaar {kyc.aadhaar?.numberMasked ?? ''} ({label(kyc.aadhaar?.status)}) · PAN ({label(kyc.pan?.status)}) · Police ({label(kyc.police?.status)})
    </span>
  );
};
