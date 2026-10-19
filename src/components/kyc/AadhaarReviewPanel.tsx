import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck, XCircle } from 'lucide-react';
import { AadhaarKyc, kycService } from '../../services/kycService';

const STATUS_CLS: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  VERIFIED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-rose-100 text-rose-800',
};

/** Owner/admin queue: open each tenant's Aadhaar PDF and approve or reject it. */
export const AadhaarReviewPanel: React.FC = () => {
  const [docs, setDocs] = useState<AadhaarKyc[]>([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  const load = () =>
    kycService
      .list()
      .then((d) => { setDocs(d); setError(''); })
      .catch((e) => setError(e.message || 'Could not load KYC submissions'))
      .finally(() => setLoaded(true));

  useEffect(() => { load(); }, []);

  const decide = async (doc: AadhaarKyc, status: 'VERIFIED' | 'REJECTED') => {
    let reason: string | undefined;
    if (status === 'REJECTED') {
      reason = window.prompt(`Why is ${doc.tenantName}'s Aadhaar being rejected?`)?.trim();
      if (!reason) return;
    }
    try {
      const updated = await kycService.review(doc.id!, status, reason);
      setDocs((all) => all.map((d) => (d.id === updated.id ? updated : d)));
    } catch (e: any) {
      setError(e.message || 'Could not update the KYC status');
    }
  };

  const pending = docs.filter((d) => d.status === 'PENDING').length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs text-xs">
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          Aadhaar KYC Verification
        </h3>
        <span className="text-[11px] text-slate-500">{pending} pending review</span>
      </div>

      {error && <p className="px-5 py-2 text-rose-700 bg-rose-50">{error}</p>}
      {loaded && !error && docs.length === 0 && (
        <p className="px-5 py-4 text-slate-500">No Aadhaar submissions from your tenants yet.</p>
      )}

      {docs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-slate-500 bg-slate-50">
              <tr>
                <th className="px-5 py-2 font-medium">Tenant</th>
                <th className="px-3 py-2 font-medium">Aadhaar</th>
                <th className="px-3 py-2 font-medium">Document</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-5 py-2 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {docs.map((d) => (
                <tr key={d.id!}>
                  <td className="px-5 py-2.5">
                    <p className="font-semibold text-slate-900">{d.tenantName}</p>
                    <p className="text-[10px] text-slate-500">{d.tenantEmail}</p>
                  </td>
                  <td className="px-3 py-2.5 font-mono">{d.aadhaarMasked}</td>
                  <td className="px-3 py-2.5">
                    <button
                      onClick={() => kycService.openFile(d.id!).catch((e) => setError(e.message))}
                      className="text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" /> View PDF
                    </button>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_CLS[d.status]}`}>{d.status}</span>
                    {d.rejectReason && <p className="text-[10px] text-rose-700 mt-0.5">{d.rejectReason}</p>}
                  </td>
                  <td className="px-5 py-2.5">
                    <div className="flex justify-end gap-1.5">
                      {d.status !== 'VERIFIED' && (
                        <button onClick={() => decide(d, 'VERIFIED')} className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verify
                        </button>
                      )}
                      {d.status !== 'REJECTED' && (
                        <button onClick={() => decide(d, 'REJECTED')} className="px-2.5 py-1 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-lg font-semibold flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
