import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, FileText, Upload, XCircle } from 'lucide-react';
import { AadhaarKyc, kycService, MAX_AADHAAR_PDF_BYTES } from '../../services/kycService';

interface Props {
  kyc: AadhaarKyc | null;
  onChange: (kyc: AadhaarKyc) => void;
}

const BADGE = {
  VERIFIED: { cls: 'bg-emerald-100 text-emerald-800', icon: CheckCircle2, label: 'Verified' },
  PENDING: { cls: 'bg-amber-100 text-amber-800', icon: Clock, label: 'Pending review' },
  REJECTED: { cls: 'bg-rose-100 text-rose-800', icon: XCircle, label: 'Rejected' },
  NOT_SUBMITTED: { cls: 'bg-slate-200 text-slate-700', icon: AlertCircle, label: 'Not submitted' },
} as const;

/** Format as the 4-4-4 grouping printed on the card, digits only. */
const group = (v: string) => v.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ');

export const AadhaarKycCard: React.FC<Props> = ({ kyc, onChange }) => {
  const status = kyc?.status ?? 'NOT_SUBMITTED';
  const [number, setNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(status === 'NOT_SUBMITTED' || status === 'REJECTED');

  const badge = BADGE[status];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Quick client-side checks for instant feedback; the server re-validates everything.
    if (number.replace(/\D/g, '').length !== 12) return setError('Enter all 12 digits of your Aadhaar number.');
    if (!file) return setError('Choose your Aadhaar card PDF.');
    if (file.type && file.type !== 'application/pdf') return setError('Only PDF files are accepted.');
    if (file.size > MAX_AADHAAR_PDF_BYTES) return setError('The PDF must be 2 MB or smaller.');

    setBusy(true);
    try {
      onChange(await kycService.upload(number, file));
      setNumber('');
      setFile(null);
      setOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold text-slate-700 uppercase">Aadhaar Card (UIDAI)</p>
          <p className="font-mono font-semibold text-slate-900 mt-0.5 text-xs">{kyc?.aadhaarMasked || 'XXXX-XXXX-XXXX'}</p>
          {kyc?.fileName && (
            <button
              type="button"
              onClick={() => kyc.id && kycService.openFile(kyc.id).catch((e) => setError(e.message))}
              className="text-[10px] text-indigo-600 hover:underline mt-0.5 flex items-center gap-1"
            >
              <FileText className="w-3 h-3" />
              {kyc.fileName}
            </button>
          )}
        </div>
        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0 ${badge.cls}`}>
          <badge.icon className="w-3 h-3" />
          {badge.label}
        </span>
      </div>

      {status === 'PENDING' && (
        <p className="text-[10px] text-amber-700">Your PDF passed automatic checks and is waiting for your PG owner to review it.</p>
      )}
      {status === 'REJECTED' && kyc?.rejectReason && (
        <p className="text-[10px] text-rose-700">
          <strong>Reason:</strong> {kyc.rejectReason}. Please upload a corrected PDF.
        </p>
      )}

      {!open && status !== 'VERIFIED' && (
        <button type="button" onClick={() => setOpen(true)} className="text-[11px] font-semibold text-indigo-600 hover:underline">
          Replace uploaded PDF
        </button>
      )}

      {open && status !== 'VERIFIED' && (
        <form onSubmit={submit} className="space-y-2 pt-1 border-t border-slate-200">
          <div>
            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">Aadhaar number</label>
            <input
              inputMode="numeric"
              autoComplete="off"
              value={number}
              onChange={(e) => setNumber(group(e.target.value))}
              placeholder="XXXX XXXX XXXX"
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-mono tracking-wider"
            />
          </div>
          <div>
            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">Aadhaar card PDF (max 2 MB)</label>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-[11px] file:mr-2 file:px-2.5 file:py-1 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold"
            />
          </div>
          {error && (
            <p className="text-[10px] text-rose-700 flex items-start gap-1">
              <AlertCircle className="w-3 h-3 shrink-0 mt-px" />
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            {busy ? 'Uploading…' : 'Upload & submit for verification'}
          </button>
          <p className="text-[9px] text-slate-400">Only the last 4 digits of your number are stored. The PDF is visible only to you, your PG owner and admins.</p>
        </form>
      )}
    </div>
  );
};
