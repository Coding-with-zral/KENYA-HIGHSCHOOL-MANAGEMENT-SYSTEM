'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useSchoolStore } from '@/store/schoolStore';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@school.ke', icon: '👨‍💼' },
  { role: 'Principal', email: 'principal@school.ke', icon: '🎓' },
  { role: 'Teacher', email: 'teacher@school.ke', icon: '👨‍🏫' },
  { role: 'Student', email: 'student@school.ke', icon: '👨‍🎓' },
  { role: 'Parent', email: 'parent@school.ke', icon: '👨‍👩‍👧' },
  { role: 'Accountant', email: 'accountant@school.ke', icon: '💼' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const { schoolProfile } = useSchoolStore();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('admin@school.ke');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-block bg-white bg-opacity-20 backdrop-blur-lg rounded-full p-4 mb-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-indigo-700">{mounted ? schoolProfile.logoEmoji : '📚'}</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">{mounted ? schoolProfile.name : 'Kenya CBC School'}</h1>
          <p className="text-indigo-100 text-sm">Junior School (G7–9) & Senior School (G10–12)</p>
        </div>

        {/* Login Card */}
        <div className="bg-white bg-opacity-95 backdrop-blur-lg rounded-3xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome Back</h2>
          <p className="text-slate-600 mb-5">Explore the sample school dashboard</p>

          <p role="note" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Demo only. Use sample accounts and fictional data. Do not enter real student, staff, or financial information.</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl transition duration-200 mt-2"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Login */}
          <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <p className="text-xs font-bold text-blue-900 mb-3">⚡ Quick Login — click any role (password: password123)</p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => quickLogin(acc.email)}
                  className={`text-xs px-2 py-2 rounded-lg font-semibold transition border ${
                    email === acc.email
                      ? 'bg-indigo-700 text-white border-indigo-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400'
                  }`}
                >
                  {acc.icon} {acc.role}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="text-center text-white text-xs mt-4 opacity-75">Demo only • Local browser data • No production authentication</p>
      </div>
    </div>
  );
}
