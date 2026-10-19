import React, { useEffect, useState } from 'react';
import { dataService } from '../../services/dataService';
import { User } from '../../types';
import { Users, Phone, Mail, FileText, CheckCircle2, Search, Eye } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { KycRegistryPanel } from '../../components/kyc/KycRegistryPanel';
import { kycService, TenantKyc } from '../../services/kycService';

export const TenantManagementPage: React.FC = () => {
  const [tenants] = useState<User[]>(() =>
    dataService.getUsers().filter((u) => u.role === 'tenant')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [kycRows, setKycRows] = useState<TenantKyc[] | null>(null);
  const [kycError, setKycError] = useState('');
  const loadKyc = () =>
    kycService.registry().then((r) => { setKycRows(r); setKycError(''); })
      .catch((e) => setKycError(e.message || 'Could not load KYC records'));
  useEffect(() => { loadKyc(); }, []);
  const kycFor = (email: string) => kycRows?.find((r) => r.email.toLowerCase() === email.toLowerCase());
  const verifiedCount = kycRows?.filter((r) => r.fullyVerified).length ?? 0;
  const totalKyc = kycRows?.length ?? 0;
  const [selectedTenant, setSelectedTenant] = useState<User | null>(null);

  const getTenantRoom = (t: User) => {
    if (t.roomNumber) return t.roomNumber;
    const booking = dataService.getBookings().find(
      (b) =>
        (b.tenantId === t.id || (b.tenantEmail && b.tenantEmail.toLowerCase() === t.email.toLowerCase())) &&
        b.status === 'approved'
    );
    return booking ? booking.roomNumber : 'Unassigned';
  };

  const filtered = tenants.filter((t) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const r = getTenantRoom(t).toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.phone.includes(q) ||
        r.includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Tenants Directory & KYC Registry
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified resident profiles, identity documents, emergency parent contacts, and room rosters
          </p>
        </div>

        {kycRows && (
          <div className={`text-xs font-semibold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${totalKyc > 0 && verifiedCount === totalKyc ? 'text-emerald-700 bg-emerald-50 border-emerald-200/70' : 'text-amber-800 bg-amber-50 border-amber-200/70'}`}>
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {totalKyc === 0 ? 'No tenants yet' : `${verifiedCount} of ${totalKyc} tenants fully verified (${Math.round((100 * verifiedCount) / totalKyc)}%) · Aadhaar, PAN & Police`}
            </span>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <KycRegistryPanel rows={kycRows} error={kycError} onChanged={loadKyc} />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3 text-xs">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by tenant name, mobile, email, or room number..."
          className="w-full bg-transparent focus:outline-none text-xs"
        />
      </div>

      {/* Tenants Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
              <tr>
                <th className="p-3.5">Resident Tenant</th>
                <th className="p-3.5">Contact Details</th>
                <th className="p-3.5">PG & Allocated Room</th>
                <th className="p-3.5">Identity Documents</th>
                <th className="p-3.5">Emergency Contact</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">KYC Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={tenant.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80'}
                        alt={tenant.name}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <span className="font-bold text-slate-900 block">{tenant.name}</span>
                        <span className="text-[11px] text-slate-400 capitalize">{tenant.gender || 'Resident'}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-3.5">
                    <p className="font-medium text-slate-800">{tenant.phone}</p>
                    <p className="text-[11px] text-slate-500 truncate max-w-xs">{tenant.email}</p>
                  </td>

                  <td className="p-3.5">
                    <span className="font-bold text-indigo-700 block">
                      {getTenantRoom(tenant) !== 'Unassigned' ? `Room ${getTenantRoom(tenant)}` : 'Pending Room Allocation'}
                    </span>
                    <span className="text-[11px] text-slate-500">Sunrise Residency (Kothrud)</span>
                  </td>

                  <td className="p-3.5 font-mono text-[11px]">
                    <p className="text-slate-800">Aadhaar: {kycFor(tenant.email)?.aadhaar?.numberMasked ?? 'not submitted'} <span className="text-slate-400">({(kycFor(tenant.email)?.aadhaar?.status ?? 'NOT_SUBMITTED').replace('_', ' ').toLowerCase()})</span></p>
                    <p className="text-slate-500">PAN: {kycFor(tenant.email)?.pan?.numberMasked ?? 'not submitted'} <span className="text-slate-400">({(kycFor(tenant.email)?.pan?.status ?? 'NOT_SUBMITTED').replace('_', ' ').toLowerCase()})</span></p>
                  </td>

                  <td className="p-3.5 text-[11px] text-slate-600 max-w-xs truncate">
                    {tenant.emergencyContact || '+91 98220 98765 (Father)'}
                  </td>

                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active Tenant
                    </span>
                  </td>

                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedTenant(tenant)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Dossier</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tenant Dossier Modal */}
      {selectedTenant && (
        <Modal
          isOpen={!!selectedTenant}
          onClose={() => setSelectedTenant(null)}
          title="Tenant Dossier & KYC Verification"
          subtitle={`Profile ID: ${selectedTenant.id}`}
          maxWidth="lg"
        >
          <div className="space-y-5 text-xs text-slate-700">
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <img
                src={selectedTenant.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80'}
                alt=""
                className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-2xs"
              />
              <div className="space-y-0.5">
                <h4 className="text-base font-bold text-slate-900">{selectedTenant.name}</h4>
                <p className="text-slate-500">{selectedTenant.email} • {selectedTenant.phone}</p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                    KYC APPROVED
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Allocated: {getTenantRoom(selectedTenant) !== 'Unassigned' ? `Room ${getTenantRoom(selectedTenant)}` : 'Pending Allocation'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-white p-3.5 border border-slate-200 rounded-xl">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Date of Birth</p>
                <p className="font-semibold text-slate-900 mt-0.5">{selectedTenant.dob || '2001-08-14'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Gender</p>
                <p className="font-semibold text-slate-900 mt-0.5 capitalize">{selectedTenant.gender || 'Male'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Aadhaar (Masked)</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5">{kycFor(selectedTenant.email)?.aadhaar?.numberMasked ?? 'Not submitted'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">PAN Card (Masked)</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5">{kycFor(selectedTenant.email)?.pan?.numberMasked ?? 'Not submitted'}</p>
              </div>
            </div>

            <div className="p-3.5 bg-amber-50/60 border border-amber-200/60 rounded-xl space-y-1">
              <span className="font-bold text-amber-900">Emergency & Parent Contact Information</span>
              <p className="text-amber-800 text-xs">{selectedTenant.emergencyContact || '+91 98220 98765 (Father - Ramesh Patil)'}</p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedTenant(null)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
