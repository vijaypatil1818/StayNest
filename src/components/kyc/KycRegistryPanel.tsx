import React, { useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck, XCircle } from 'lucide-react';
import { KYC_TYPES, KycDocType, kycService, TenantKyc } from '../../services/kycService';
import { KYC_META, KycStatusBadge, KycUploadForm } from './KycDocCard';

/** Owner/admin queue: every managed tenant x {Aadhaar, PAN, Police}. */
export const KycRegistryPanel: React.FC<{ rows: TenantKyc[] | null; error: string; onChanged: () => void }> = ({ rows, error, onChanged }) => {
  const [actionError, setActionError] = useState('');
  const [recording, setRecording] = useState<number | null>(null);

  const decide = async (type: KycDocType, row: TenantKyc, status: 'VERIFIED' | 'REJECTED') => {
    const doc = row[type]!;
    let reason: string | undefined;
    if (status === 'REJECTED') {
      reason = window.prompt(`Why is ${row.name}'s ${KYC_META[type].title} being rejected?`)?.trim();
      if (!reason) return;
    }
    try {
      await kycService.review(type, doc.id!, status, reason);
      setActionError('');
      onChanged();
    } catch (e: any) {
      setActionError(e.message || 'Could not update the document');
    }
  };

  const pending = rows?.reduce((n, r) => n + KYC_TYPES.filter((t) => r[t]?.status === 'PENDING').length, 0) ?? 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs text-xs">
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          KYC Verification (Aadhaar · PAN · Police)
        </h3>
        <span className="text-[11px] text-slate-500">{pending} document{pending === 1 ? '' : 's'} pending review</span>
      </div>

      {(error || actionError) && <p className="px-5 py-2 text-rose-700 bg-rose-50">{error || actionError}</p>}
      {rows && rows.length === 0 && <p className="px-5 py-4 text-slate-500">No tenants have booked your PGs yet.</p>}

      {rows && rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-slate-500 bg-slate-50">
              <tr>
                <th className="px-5 py-2 font-medium">Tenant</th>
                <th className="px-3 py-2 font-medium">Aadhaar</th>
                <th className="px-3 py-2 font-medium">PAN</th>
                <th className="px-3 py-2 font-medium">Police verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.userId} className="align-top">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900">{r.name}</p>
                    <p className="text-[10px] text-slate-500">{r.email}</p>
                    {r.fullyVerified && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3 h-3" /> Fully verified
                      </span>
                    )}
                  </td>
                  {KYC_TYPES.map((t) => {
                    const d = r[t];
                    const status = d?.status ?? 'NOT_SUBMITTED';
                    return (
                      <td key={t} className="px-3 py-3 min-w-[170px]" data-kyc-cell={`${r.email}:${t}`}>
                        <KycStatusBadge status={status} />
                        {d?.numberMasked && <p className="font-mono text-[10px] text-slate-700 mt-1">{d.numberMasked}</p>}
                        {d?.rejectReason && status === 'REJECTED' && <p className="text-[10px] text-rose-700 mt-0.5">{d.rejectReason}</p>}
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {d?.id && (
                            <button onClick={() => kycService.openFile(t, d.id!).catch((e) => setActionError(e.message))}
                              className="text-indigo-600 hover:underline flex items-center gap-0.5">
                              <FileText className="w-3 h-3" /> View PDF
                            </button>
                          )}
                          {d?.id && status !== 'VERIFIED' && (
                            <button onClick={() => decide(t, r, 'VERIFIED')} className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-semibold flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> Verify
                            </button>
                          )}
                          {d?.id && status !== 'REJECTED' && (
                            <button onClick={() => decide(t, r, 'REJECTED')} className="px-2 py-0.5 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-md font-semibold flex items-center gap-0.5">
                              <XCircle className="w-3 h-3" /> Reject
                            </button>
                          )}
                          {t === 'police' && (
                            <button onClick={() => setRecording(recording === r.userId ? null : r.userId)}
                              className="px-2 py-0.5 border border-indigo-200 text-indigo-700 hover:bg-indigo-50 rounded-md font-semibold">
                              {d?.id ? 'Replace' : 'Record clearance'}
                            </button>
                          )}
                        </div>
                        {t === 'police' && recording === r.userId && (
                          <KycUploadForm type="police" tenantId={r.userId} submitLabel="Save police clearance"
                            onDone={() => { setRecording(null); onChanged(); }} />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
