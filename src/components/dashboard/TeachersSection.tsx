'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

const DEPARTMENTS = [
  { name: 'Mathematics', teachers: 12, subjects: ['Mathematics', 'Further Maths'], head: 'John Kipchoge' },
  { name: 'Sciences', teachers: 15, subjects: ['Biology', 'Chemistry', 'Physics'], head: 'Mary Achieng' },
  { name: 'Languages', teachers: 10, subjects: ['English', 'Kiswahili', 'French'], head: 'Grace Wanjiku' },
  { name: 'Humanities', teachers: 14, subjects: ['History', 'Geography', 'CRE', 'Business'], head: 'Samuel Otieno' },
];

const TEACHER_LIST = [
  { id: 't1', name: 'John Kipchoge', dept: 'Mathematics', subject: 'Mathematics', tsc: 'TSC/001/2020', email: 'j.kipchoge@school.ke', phone: '0722-111001', status: 'Active' },
  { id: 't2', name: 'Mary Achieng', dept: 'Sciences', subject: 'Biology', tsc: 'TSC/002/2019', email: 'm.achieng@school.ke', phone: '0733-111002', status: 'Active' },
  { id: 't3', name: 'Grace Wanjiku', dept: 'Languages', subject: 'English', tsc: 'TSC/003/2021', email: 'g.wanjiku@school.ke', phone: '0711-111003', status: 'Active' },
  { id: 't4', name: 'Samuel Otieno', dept: 'Humanities', subject: 'History', tsc: 'TSC/004/2018', email: 's.otieno@school.ke', phone: '0722-111004', status: 'Active' },
  { id: 't5', name: 'Peter Mwangi', dept: 'Sciences', subject: 'Chemistry', tsc: 'TSC/005/2022', email: 'p.mwangi@school.ke', phone: '0700-111005', status: 'Active' },
  { id: 't6', name: 'Rose Chebet', dept: 'Mathematics', subject: 'Mathematics', tsc: 'TSC/006/2020', email: 'r.chebet@school.ke', phone: '0733-111006', status: 'On Leave' },
];

export default function TeachersSection() {
  const { user } = useAuthStore();
  const [activeDept, setActiveDept] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState('');
  const [teachers, setTeachers] = useState(TEACHER_LIST);
  const [newTeacher, setNewTeacher] = useState({ name: '', dept: 'Mathematics', subject: '', tsc: '', email: '', phone: '', status: 'Active' });

  const canEdit = user?.role === 'admin' || user?.role === 'principal';

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const filtered = teachers.filter((t) => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.subject.toLowerCase().includes(search.toLowerCase());
    const matchDept = !activeDept || t.dept === activeDept;
    return matchSearch && matchDept;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `t${Date.now()}`;
    setTeachers([...teachers, { ...newTeacher, id }]);
    showToast(`✅ ${newTeacher.name} added to staff list`);
    setNewTeacher({ name: '', dept: 'Mathematics', subject: '', tsc: '', email: '', phone: '', status: 'Active' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">{toast}</div>
      )}

      {/* Department cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept.name}
            onClick={() => setActiveDept(activeDept === dept.name ? null : dept.name)}
            className={`rounded-2xl p-5 border-2 text-left transition ${activeDept === dept.name ? 'border-indigo-600 bg-indigo-50' : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'}`}
          >
            <h3 className="font-bold text-slate-900">{dept.name} Dept.</h3>
            <p className="text-3xl font-bold text-indigo-700 mt-2">{dept.teachers}</p>
            <p className="text-slate-500 text-sm mt-1">{dept.subjects.length} subjects</p>
            <p className="text-xs text-slate-400 mt-2">HOD: {dept.head}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {dept.subjects.map((s) => (
                <span key={s} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{s}</span>
              ))}
            </div>
          </button>
        ))}
      </div>

      {/* Teacher list */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-5">
          <h2 className="text-2xl font-bold text-slate-900">
            {activeDept ? `${activeDept} Department` : 'All Teachers'}
            <span className="ml-2 text-base font-normal text-slate-500">({filtered.length})</span>
          </h2>
          <div className="md:ml-auto flex gap-3">
            <input
              type="text"
              placeholder="Search name or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {canEdit && (
              <button onClick={() => setShowAdd(true)} className="bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-800 transition whitespace-nowrap">
                + Add Teacher
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Name</th>
                <th className="text-left p-3 font-semibold text-slate-700">Department</th>
                <th className="text-left p-3 font-semibold text-slate-700">Subject</th>
                <th className="text-left p-3 font-semibold text-slate-700">TSC No.</th>
                <th className="text-left p-3 font-semibold text-slate-700">Contact</th>
                <th className="text-left p-3 font-semibold text-slate-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">{t.name}</td>
                  <td className="p-3 text-slate-600">{t.dept}</td>
                  <td className="p-3 text-slate-600">{t.subject}</td>
                  <td className="p-3 text-slate-500 text-xs">{t.tsc}</td>
                  <td className="p-3 text-slate-500 text-xs">{t.phone}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${t.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {t.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Teacher modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-900 mb-5">+ Add New Teacher</h3>
            <form onSubmit={handleAdd} className="space-y-3">
              <input required placeholder="Full Name *" value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <div className="grid grid-cols-2 gap-3">
                <select value={newTeacher.dept} onChange={(e) => setNewTeacher({ ...newTeacher, dept: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  {DEPARTMENTS.map((d) => <option key={d.name}>{d.name}</option>)}
                </select>
                <input required placeholder="Subject *" value={newTeacher.subject} onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <input placeholder="TSC Number" value={newTeacher.tsc} onChange={(e) => setNewTeacher({ ...newTeacher, tsc: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <input type="email" placeholder="Email" value={newTeacher.email} onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <input placeholder="Phone" value={newTeacher.phone} onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-3 rounded-xl font-bold hover:bg-indigo-800 transition">Add Teacher</button>
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
