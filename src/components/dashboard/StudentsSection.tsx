'use client';

import { useState } from 'react';
import { useSchoolStore, Student, FormLevel, Stream } from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

const FORMS: FormLevel[] = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
const STREAMS: Stream[] = ['North', 'South', 'East', 'West'];

const emptyForm = {
  name: '', admission: '', form: 'Form 1' as FormLevel, stream: 'North' as Stream,
  feeBalance: 0, status: 'Active' as Student['status'], guardian: '', phone: '',
};

export default function StudentsSection() {
  const { user } = useAuthStore();
  const { students, addStudent, updateStudent, promoteStudent, promoteAll } = useSchoolStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showPromoteAll, setShowPromoteAll] = useState(false);
  const [promoteForm, setPromoteForm] = useState<FormLevel>('Form 1');
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterForm, setFilterForm] = useState('All');
  const [toast, setToast] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const canEdit = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'teacher';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const filtered = students.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.admission.toLowerCase().includes(search.toLowerCase());
    const matchForm = filterForm === 'All' || s.form === filterForm;
    return matchSearch && matchForm;
  });

  const counts = FORMS.reduce((acc, f) => {
    acc[f] = students.filter((s) => s.form === f).length;
    return acc;
  }, {} as Record<string, number>);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateStudent(editingId, form);
      showToast(`✅ ${form.name}'s record updated.`);
      setEditingId(null);
    } else {
      const admission = form.admission || `HS2026/${String(students.length + 1).padStart(3, '0')}`;
      addStudent({ ...form, admission });
      showToast(`✅ ${form.name} admitted successfully!`);
    }
    setForm(emptyForm);
    setShowAdd(false);
  };

  const handleEdit = (s: Student) => {
    setForm({ name: s.name, admission: s.admission, form: s.form, stream: s.stream, feeBalance: s.feeBalance, status: s.status, guardian: s.guardian, phone: s.phone });
    setEditingId(s.id);
    setShowAdd(true);
  };

  const handlePromote = (id: string) => {
    const msg = promoteStudent(id);
    showToast(`🎓 ${msg}`);
  };

  const handlePromoteAll = () => {
    const count = promoteAll(promoteForm);
    showToast(`🎓 ${count} students promoted from ${promoteForm} to the next class!`);
    setShowPromoteAll(false);
  };

  const statusColor = (s: string) => {
    if (s === 'Active') return 'bg-green-100 text-green-700';
    if (s === 'Pending Fees') return 'bg-yellow-100 text-yellow-700';
    if (s === 'Suspended') return 'bg-red-100 text-red-700';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl animate-pulse">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Student Records</h2>
            <p className="text-slate-600 mt-1">Manage admissions, profiles, classes, and guardians.</p>
          </div>
          {canEdit && (
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => { setShowAdd(true); setEditingId(null); setForm(emptyForm); }}
                className="bg-indigo-700 text-white px-5 py-3 rounded-lg font-semibold hover:bg-indigo-800 transition"
              >
                + New Admission
              </button>
              <button
                onClick={() => setShowPromoteAll(true)}
                className="bg-green-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                🎓 Promote Class
              </button>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {FORMS.map((f) => (
            <button
              key={f}
              onClick={() => setFilterForm(filterForm === f ? 'All' : f)}
              className={`rounded-xl p-4 border-2 transition text-left ${filterForm === f ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 bg-slate-50 hover:bg-indigo-50'}`}
            >
              <p className="font-bold text-slate-900">{f}</p>
              <p className="text-3xl font-bold text-indigo-700 mt-1">{counts[f] || 0}</p>
              <p className="text-xs text-slate-500 mt-1">students</p>
            </button>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Search by name or admission no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={filterForm}
            onChange={(e) => setFilterForm(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Forms</option>
            {FORMS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Student Name</th>
                <th className="text-left p-3 font-semibold text-slate-700">Admission No.</th>
                <th className="text-left p-3 font-semibold text-slate-700">Class</th>
                <th className="text-left p-3 font-semibold text-slate-700">Fee Balance</th>
                <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">No students found.</td></tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                    <td className="p-3 font-medium text-slate-900">{s.name}</td>
                    <td className="p-3 text-slate-600">{s.admission}</td>
                    <td className="p-3 text-slate-600">{s.form} {s.stream}</td>
                    <td className="p-3 font-semibold text-slate-900">
                      {s.feeBalance === 0 ? <span className="text-green-600">Paid ✓</span> : `KES ${s.feeBalance.toLocaleString()}`}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(s.status)}`}>{s.status}</span>
                    </td>
                    {canEdit && (
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(s)} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-lg font-semibold transition">Edit</button>
                          {s.form !== 'Form 4' && (
                            <button onClick={() => handlePromote(s.id)} className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-2 py-1 rounded-lg font-semibold transition">Promote</button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 mt-2">Showing {filtered.length} of {students.length} students</p>
      </div>

      {/* Add/Edit Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Student' : '+ New Admission'}</h3>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Admission No.</label>
                  <input value={form.admission} onChange={(e) => setForm({ ...form, admission: e.target.value })} placeholder="Auto-generated" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Form</label>
                  <select value={form.form} onChange={(e) => setForm({ ...form, form: e.target.value as FormLevel })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {FORMS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Stream</label>
                  <select value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value as Stream })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {STREAMS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Fee Balance (KES)</label>
                  <input type="number" min={0} value={form.feeBalance} onChange={(e) => setForm({ ...form, feeBalance: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Student['status'] })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option>Active</option><option>Pending Fees</option><option>Suspended</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Guardian Name</label>
                  <input value={form.guardian} onChange={(e) => setForm({ ...form, guardian: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Guardian Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="07XX-XXXXXX" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-3 rounded-xl font-bold hover:bg-indigo-800 transition">
                  {editingId ? 'Save Changes' : 'Admit Student'}
                </button>
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promote All Modal */}
      {showPromoteAll && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-900 mb-4">🎓 Promote Entire Class</h3>
            <p className="text-slate-600 mb-4">Select the form to promote all students to the next class.</p>
            <div className="space-y-2 mb-6">
              {(['Form 1', 'Form 2', 'Form 3'] as FormLevel[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setPromoteForm(f)}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold transition ${promoteForm === f ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-indigo-300'}`}
                >
                  {f} → {FORMS[FORMS.indexOf(f) + 1]} ({counts[f] || 0} students)
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={handlePromoteAll} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition">Confirm Promotion</button>
              <button onClick={() => setShowPromoteAll(false)} className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
