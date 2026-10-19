import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, FileText, Upload, XCircle } from 'lucide-react';
import { KycDoc, KycDocType, kycService, MAX_KYC_PDF_BYTES } from '../../services/kycService';

export const KYC_META: Record<KycDocType, { title: string; placeholder: string; empty: string; hint: string;
  format: (v: string) => string; check: (v: string) => string | null }> = {
  aadhaar: {
    title: 'Aadhaar Card (UIDAI)', placeholder: 'XXXX XXXX XXXX', empty: 'XXXX-XXXX-XXXX',
    hint: 'Only the last 4 digits are stored.',
    format: (v) => v.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 '),
    check: (v) => (v.replace(/\D/g, '').length === 12 ? null : 'Enter all 12 digits of your Aadhaar number.'),
  },
  pan: {
    title: 'Permanent Account Number (PAN)', placeholder: 'ABCPE1234F', empty: 'XXXXXXXXXX',
    hint: 'Only the last 4 characters are stored.',
    format: (v) => v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 10),
    check: (v) => (/^[A-Z]{5}\d{4}[A-Z]$/.test(v) ? null : 'PAN looks like ABCPE1234F: 5 letters, 4 digits, 1 letter.'),
  },
  police: {
    title: 'Police Tenant Verification', placeholder: 'POL/KOTHRUD/2026/8942', empty: 'Not on record',
    hint: 'Recorded by the PG owner from the police clearance.',
    format: (v) => v.slice(0, 40),
    check: (v) => (/^[A-Za-z0-9/ -]{3,40}$/.test(v.trim()) ? null : 'Enter the police reference number.'),
  },
};

const BADGE = {
  VERIFIED: { cls: 'bg-emerald-100 text-emerald-800', icon: CheckCircle2, label: 'Verified' },
  PENDING: { cls: 'bg-amber-100 text-amber-800', icon: Clock, label: 'Pending review' },
  REJECTED: { cls: 'bg-rose-100 text-rose-800', icon: XCircle, label: 'Rejected' },
  NOT_SUBMITTED: { cls: 'bg-slate-200 text-slate-700', icon: AlertCircle, label: 'Not submitted' },
} as const;

export const KycStatusBadge: React.FC<{ status: keyof typeof BADGE }> = ({ status }) => {
  const b = BADGE[status];
  return (
    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 shrink-0 ${b.cls}`}>
      <b.icon className="w-3 h-3" />
      {b.label}
    </span>
  );
};

/** Upload form for one document. `tenantId` is set when an owner records police verification. */
export const KycUploadForm: React.FC<{ type: KycDocType; tenantId?: number; onDone: (d: KycDoc) => void; submitLabel?: string }> = ({
  type, tenantId, onDone, submitLabel,
}) => {
  const meta = KYC_META[type];
  const [number, setNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Instant feedback only; the server re-validates everything.
    const bad = meta.check(number);
    if (bad) return setError(bad);
    if (!file) return setError('Choose the PDF.');
    if (file.type && file.type !== 'application/pdf') return setError('Only PDF files are accepted.');
    if (file.size > MAX_KYC_PDF_BYTES) return setError('The PDF must be 2 MB or smaller.');
    setBusy(true);
    try {
      onDone(await kycService.upload(type, number, file, tenantId));
      setNumber('');
      setFile(null);
    } catch (err: any) {
      setError(err?.message || 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2 pt-2 border-t border-slate-200">
      <input
        autoComplete="off"
        inputMode={type === 'aadhaar' ? 'numeric' : 'text'}
        aria-label={`${meta.title} number`}
        value={number}
        onChange={(e) => setNumber(meta.format(e.target.value))}
        placeholder={meta.placeholder}
        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-mono tracking-wider"
      />
      <input
        type="file"
        accept="application/pdf,.pdf"
        aria-label={`${meta.title} PDF`}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="w-full text-[11px] file:mr-2 file:px-2.5 file:py-1 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold"
      />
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
        {busy ? 'Uploading…' : submitLabel || 'Upload & submit for verification'}
      </button>
      <p className="text-[9px] text-slate-400">PDF, max 2 MB. {meta.hint}</p>
    </form>
  );
};

/** Tenant-facing card: status of one document, plus the upload form where the tenant is the one who submits it. */
export const KycDocCard: React.FC<{ type: KycDocType; doc: KycDoc | null; onChange: (d: KycDoc) => void }> = ({ type, doc, onChange }) => {
  const meta = KYC_META[type];
  const status = doc?.status ?? 'NOT_SUBMITTED';
  const tenantUploads = type !== 'police';
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const showForm = tenantUploads && status !== 'VERIFIED' && (open || status === 'NOT_SUBMITTED' || status === 'REJECTED');

  return (
    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2" data-kyc-card={type}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-slate-700 uppercase">{meta.title}</p>
          <p className="font-mono font-semibold text-slate-900 mt-0.5 text-xs truncate">{doc?.numberMasked || meta.empty}</p>
          {doc?.fileName && doc.id && (
            <button
              type="button"
              onClick={() => kycService.openFile(type, doc.id!).catch((e) => setError(e.message))}
              className="text-[10px] text-indigo-600 hover:underline mt-0.5 flex items-center gap-1"
            >
              <FileText className="w-3 h-3" />
              {doc.fileName}
            </button>
          )}
        </div>
        <KycStatusBadge status={status} />
      </div>

      {status === 'PENDING' && <p className="text-[10px] text-amber-700">Passed automatic checks; waiting for your PG owner to review it.</p>}
      {status === 'REJECTED' && doc?.rejectReason && (
        <p className="text-[10px] text-rose-700"><strong>Reason:</strong> {doc.rejectReason}. Please upload a corrected PDF.</p>
      )}
      {!tenantUploads && status === 'NOT_SUBMITTED' && (
        <p className="text-[10px] text-slate-500">Your PG owner files this with the police and records the clearance here.</p>
      )}
      {error && <p className="text-[10px] text-rose-700">{error}</p>}

      {tenantUploads && status === 'PENDING' && !open && (
        <button type="button" onClick={() => setOpen(true)} className="text-[11px] font-semibold text-indigo-600 hover:underline">
          Replace uploaded PDF
        </button>
      )}
      {showForm && <KycUploadForm type={type} onDone={(d) => { onChange(d); setOpen(false); }} />}
    </div>
  );
};
