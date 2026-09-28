import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Home, ShieldAlert, ArrowRight, Check } from 'lucide-react';
import { UserRole } from '../../types';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('tenant@staynest.com');
  const [password, setPassword] = useState('Tenant@123');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const demoAccounts: { role: UserRole; email: string; pass: string; label: string }[] = [
    { role: 'admin', email: 'admin@staynest.com', pass: 'Admin@123', label: 'Admin (Singhania)' },
    { role: 'owner', email: 'owner@staynest.com', pass: 'Owner@123', label: 'PG Owner (Sharma)' },
    { role: 'tenant', email: 'tenant@staynest.com', pass: 'Tenant@123', label: 'Tenant (Patil)' },
    { role: 'security', email: 'security@staynest.com', pass: 'Security@123', label: 'Security (Shinde)' },
  ];

  const handleQuickFill = (acc: typeof demoAccounts[0]) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      // Determine redirection based on email
      const em = email.toLowerCase();
      if (em.includes('admin')) onNavigate('/admin/dashboard');
      else if (em.includes('owner')) onNavigate('/owner/dashboard');
      else if (em.includes('security')) onNavigate('/security/dashboard');
      else onNavigate('/tenant/dashboard');
    } else {
      setError(res.message || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-sm">
            <Home className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome to StayNest
          </h2>
          <p className="text-xs text-slate-500">
            Sign in to manage your PG properties or access your tenant dashboard
          </p>
        </div>

        {/* Quick Demo Credentials Panel */}
        <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 text-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-indigo-900">One-Click Demo Personas:</span>
            <span className="text-[10px] text-indigo-600 font-medium">Click to prefill</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => handleQuickFill(acc)}
                className={`p-2 rounded-xl text-left border transition-all text-[11px] ${
                  email === acc.email
                    ? 'border-indigo-600 bg-white font-semibold text-indigo-700 shadow-2xs'
                    : 'border-indigo-200/60 bg-white/70 hover:bg-white text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="capitalize">{acc.role}</span>
                  {email === acc.email && <Check className="w-3 h-3 text-indigo-600" />}
                </div>
                <div className="text-[10px] text-slate-400 truncate">{acc.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm space-y-5 text-xs">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email or Mobile</label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com or +91..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => onNavigate('/forgot-password')}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-indigo-600 w-3.5 h-3.5 border-slate-300"
                />
                <span className="text-slate-600 text-xs">Remember this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to StayNest'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Social or divider */}
          <div className="pt-2 text-center border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Don't have an account?{' '}
              <button
                onClick={() => onNavigate('/register')}
                className="text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                Create Account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
