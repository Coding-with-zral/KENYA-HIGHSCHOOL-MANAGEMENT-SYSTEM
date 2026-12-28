'use client';

import { useRef, useState } from 'react';
import { useSchoolStore } from '@/store/schoolStore';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore, UserRole } from '@/store/authStore';

const ALL_ROLES: UserRole[] = [
  'admin', 'principal', 'teacher', 'accountant', 'librarian', 'warden', 'driver', 'student', 'parent',
];

export default function SettingsSection() {
  const {
    schoolProfile,
    updateSchoolProfile,
    students,
    teachers,
    exams,
    payments,
    routes,
    timetable,
    cslProjects,
    exportSnapshot,
    importSnapshot,
    resetDemoData,
  } = useSchoolStore();
  const { dark, toggleDark } = useThemeStore();
  const { accounts, user: currentUser, createAccount, deleteAccount } = useAuthStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Branding draft
  const [branding, setBranding] = useState(schoolProfile);

  // User management form
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: 'password123',
    role: 'teacher' as UserRole,
    subject: '',
    studentId: students[0]?.id || '',
    linkedStudentIds: [] as string[],
  });

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile(branding);
    setStatusMsg({ type: 'ok', text: `School branding updated to "${branding.name}".` });
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createAccount({
      name: newUser.name,
      email: newUser.email,
      password: newUser.password,
      role: newUser.role,
      subject: newUser.role === 'teacher' ? newUser.subject : undefined,
      studentId: newUser.role === 'student' ? newUser.studentId : undefined,
      linkedStudentIds: newUser.role === 'parent' ? newUser.linkedStudentIds : undefined,
    });
    setStatusMsg({ type: res.ok ? 'ok' : 'err', text: res.message });
    if (res.ok) {
      setNewUser({
        name: '', email: '', password: 'password123', role: 'teacher',
        subject: '', studentId: students[0]?.id || '', linkedStudentIds: [],
      });
      setShowCreateUser(false);
    }
  };

  const toggleLinkedChild = (id: string) => {
    setNewUser((prev) => ({
      ...prev,
      linkedStudentIds: prev.linkedStudentIds.includes(id)
        ? prev.linkedStudentIds.filter((c) => c !== id)
        : [...prev.linkedStudentIds, id],
    }));
  };

  const handleExport = () => {
    const snapshot = exportSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kenya-cbc-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: 'Full JSON school backup downloaded.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = importSnapshot(parsed);
      if (res.ok && parsed.schoolProfile) setBranding(parsed.schoolProfile);
      setStatusMsg({ type: res.ok ? 'ok' : 'err', text: res.message });
    } catch {
      setStatusMsg({ type: 'err', text: 'Invalid JSON file selected.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    resetDemoData();
    setConfirmReset(false);
    setStatusMsg({ type: 'ok', text: 'Restored initial Kenya CBC sample dataset.' });
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-semibold border ${
            statusMsg.type === 'ok'
              ? 'bg-green-50 text-green-800 border-green-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {statusMsg.type === 'ok' ? '✅ ' : '⚠️ '}{statusMsg.text}
        </div>
      )}

      {/* School Branding & Term Settings */}
      <form onSubmit={handleSaveBranding} className="bg-white rounded-2xl shadow-md p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">🏫 School Branding & Term Settings</h2>
            <p className="text-sm text-slate-500">Customizes header, sidebar, login screen, fee receipts, and printed CBC report cards.</p>
          </div>
          <button type="submit" className="bg-indigo-700 hover:bg-indigo-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition">
            Save Branding
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">School Name</label>
            <input required value={branding.name} onChange={(e) => setBranding({ ...branding, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Motto</label>
            <input value={branding.motto} onChange={(e) => setBranding({ ...branding, motto: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">County / Location</label>
            <input value={branding.location} onChange={(e) => setBranding({ ...branding, location: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Current Term</label>
            <input value={branding.term} onChange={(e) => setBranding({ ...branding, term: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">M-Pesa Paybill</label>
            <input value={branding.paybill} onChange={(e) => setBranding({ ...branding, paybill: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Logo Icon / Badge</label>
            <select value={branding.logoEmoji} onChange={(e) => setBranding({ ...branding, logoEmoji: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              <option value="🎓">🎓 Graduation Cap</option>
              <option value="🇰🇪">🇰🇪 Kenya Flag</option>
              <option value="📚">📚 Books</option>
              <option value="🏫">🏫 School Building</option>
              <option value="🏆">🏆 Trophy</option>
              <option value="🌟">🌟 Star</option>
            </select>
          </div>
        </div>
      </form>

      {/* Admin User Management */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">👥 User Accounts & Roles</h2>
            <p className="text-sm text-slate-500">Create and manage login accounts across all roles (including Librarian, Warden, Driver, Parent, and Student).</p>
          </div>
          <button
            onClick={() => setShowCreateUser(true)}
            className="bg-indigo-700 hover:bg-indigo-800 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition"
          >
            + Create Account
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Name</th>
                <th className="text-left p-3 font-semibold text-slate-700">Email</th>
                <th className="text-left p-3 font-semibold text-slate-700">Role</th>
                <th className="text-left p-3 font-semibold text-slate-700">Details</th>
                <th className="text-left p-3 font-semibold text-slate-700">Action</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => (
                <tr key={acc.user.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-3 font-semibold text-slate-900">{acc.user.name}</td>
                  <td className="p-3 text-xs font-mono text-slate-600">{acc.user.email}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold capitalize bg-indigo-100 text-indigo-700">
                      {acc.user.role}
                    </span>
                  </td>
                  <td className="p-3 text-xs text-slate-500">
                    {acc.user.subject ||
                      (acc.user.studentId ? `Learner ID: ${acc.user.studentId}` : '') ||
                      (acc.user.linkedStudentIds?.length ? `${acc.user.linkedStudentIds.length} child(ren) linked` : '—')}
                  </td>
                  <td className="p-3">
                    {currentUser?.id === acc.user.id ? (
                      <span className="text-xs text-green-700 font-semibold">Current</span>
                    ) : (
                      <button
                        onClick={() => {
                          const res = deleteAccount(acc.user.id);
                          setStatusMsg({ type: res.ok ? 'ok' : 'err', text: res.message });
                        }}
                        className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded-lg font-semibold"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">💾 Data Backup & Appearance</h2>
            <p className="text-sm text-slate-500">Export or restore all records as JSON, or toggle Light/Dark theme.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={toggleDark} className="bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold">
              {dark ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button onClick={handleExport} className="bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold">
              ⬇️ Export JSON
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-bold">
              ⬆️ Import JSON
            </button>
            <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleImportFile} className="hidden" />
            <button onClick={() => setConfirmReset(true)} className="bg-red-50 text-red-700 border border-red-200 px-4 py-2 rounded-xl text-sm font-bold">
              ↺ Reset
            </button>
          </div>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
          {[
            { label: 'Learners', count: students.length },
            { label: 'Teachers', count: teachers.length },
            { label: 'Assessments', count: exams.length },
            { label: 'Payments', count: payments.length },
            { label: 'CSL Logs', count: cslProjects.length },
            { label: 'Routes / TT', count: routes.length + timetable.length },
          ].map((stat) => (
            <div key={stat.label} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-xl font-bold text-indigo-700">{stat.count}</p>
              <p className="text-[11px] text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 mb-4">+ Create User Account</h3>
            <form onSubmit={handleCreateUser} className="space-y-3">
              <input required placeholder="Full Name *" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <input required type="email" placeholder="Email Address *" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Password *" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm capitalize">
                  {ALL_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              {newUser.role === 'teacher' && (
                <input placeholder="Teaching Subject / Area" value={newUser.subject} onChange={(e) => setNewUser({ ...newUser, subject: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              )}
              {newUser.role === 'student' && (
                <select value={newUser.studentId} onChange={(e) => setNewUser({ ...newUser, studentId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                </select>
              )}
              {newUser.role === 'parent' && (
                <div className="border border-slate-200 rounded-xl p-3 space-y-1.5 max-h-36 overflow-y-auto">
                  <p className="text-xs font-bold text-slate-600 mb-1">Link Child(ren)</p>
                  {students.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={newUser.linkedStudentIds.includes(s.id)}
                        onChange={() => toggleLinkedChild(s.id)}
                      />
                      <span>{s.name} ({s.grade})</span>
                    </label>
                  ))}
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold">Create</button>
                <button type="button" onClick={() => setShowCreateUser(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Confirm */}
      {confirmReset && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Reset School Records?</h3>
            <p className="text-sm text-slate-600 mb-5">This restores initial sample data. Export a JSON backup first to preserve changes.</p>
            <div className="flex gap-3">
              <button onClick={handleReset} className="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-bold">Reset Data</button>
              <button onClick={() => setConfirmReset(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}