'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useSchoolStore, Teacher } from '@/store/schoolStore';
import { downloadCSV } from '@/lib/csv';

const DEPARTMENTS = [
  { name: 'STEM & Technical', subjects: ['Core Maths', 'Physics', 'Integrated Science', 'Pre-Technical'], head: 'John Kipchoge' },
  { name: 'Sciences & Agriculture', subjects: ['Biology', 'Chemistry', 'Agriculture & Nutrition'], head: 'Mary Achieng' },
  { name: 'Languages & Social Sciences', subjects: ['English', 'Kiswahili', 'History & Citizenship', 'Economics'], head: 'Grace Wanjiku' },
  { name: 'Arts, Sports & CSL', subjects: ['Creative Arts & Sports', 'Music & Dance', 'CSL'], head: 'Samuel Otieno' },
];

const TODAY = new Date().toISOString().split('T')[0];

export default function TeachersSection() {
  const { user } = useAuthStore();
  const {
    teachers,
    staffAttendance,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    markStaffAttendance,
  } = useSchoolStore();

  const [subView, setSubView] = useState<'directory' | 'attendance'>('directory');
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [activeDept, setActiveDept] = useState<string | null>(null);
  const [filterLevel, setFilterLevel] = useState('All');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState<Omit<Teacher, 'id'>>({
    name: '',
    dept: 'STEM & Technical',
    subject: '',
    schoolLevel: 'Both',
    tsc: '',
    email: '',
    phone: '',
    status: 'Active',
  });

  const canEdit = user?.role === 'admin' || user?.role === 'principal';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const filtered = teachers.filter((t) => {
    const matchSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      t.tsc.toLowerCase().includes(search.toLowerCase());
    const matchDept = !activeDept || t.dept === activeDept;
    const matchLevel = filterLevel === 'All' || t.schoolLevel === 'Both' || t.schoolLevel === filterLevel;
    return matchSearch && matchDept && matchLevel;
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: '',
      dept: 'STEM & Technical',
      subject: '',
      schoolLevel: 'Both',
      tsc: '',
      email: '',
      phone: '',
      status: 'Active',
    });
    setShowModal(true);
  };

  const openEdit = (t: Teacher) => {
    setEditingId(t.id);
    setForm({
      name: t.name,
      dept: t.dept,
      subject: t.subject,
      schoolLevel: t.schoolLevel,
      tsc: t.tsc,
      email: t.email,
      phone: t.phone,
      status: t.status,
    });
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateTeacher(editingId, form);
      showToast(`✅ Updated ${form.name}'s profile`);
    } else {
      addTeacher(form);
      showToast(`✅ ${form.name} added to CBC faculty`);
    }
    setShowModal(false);
  };

  const handleDelete = (t: Teacher) => {
    deleteTeacher(t.id);
    showToast(`🗑️ Removed ${t.name} from staff list`);
  };

  const handleExportCSV = () => {
    downloadCSV(
      'teachers-directory.csv',
      ['Name', 'Department', 'Learning Area', 'School Level', 'TSC No.', 'Email', 'Phone', 'Status'],
      teachers.map((t) => [t.name, t.dept, t.subject, t.schoolLevel, t.tsc, t.email, t.phone, t.status])
    );
    showToast('⬇️ Exported teachers directory CSV');
  };

  const todayStaffRecords = Object.fromEntries(
    staffAttendance.filter((a) => a.date === selectedDate).map((r) => [r.teacherId, r.status])
  );

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Department cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {DEPARTMENTS.map((dept) => {
          const count = teachers.filter((t) => t.dept === dept.name).length;
          return (
            <button
              key={dept.name}
              onClick={() => setActiveDept(activeDept === dept.name ? null : dept.name)}
              className={`rounded-2xl p-5 border-2 text-left transition ${
                activeDept === dept.name
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'
              }`}
            >
              <h3 className="font-bold text-slate-900 text-sm">{dept.name}</h3>
              <p className="text-3xl font-bold text-indigo-700 mt-2">{count}</p>
              <p className="text-slate-500 text-xs mt-1">persisted faculty members</p>
              <p className="text-xs text-slate-400 mt-2">HOD: {dept.head}</p>
            </button>
          );
        })}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {subView === 'directory' ? (activeDept || 'CBC Faculty Directory') : 'Staff Attendance Register'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">All teacher changes and attendance persist automatically.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSubView('directory')}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                subView === 'directory' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              👥 Directory
            </button>
            <button
              onClick={() => setSubView('attendance')}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                subView === 'attendance' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ✅ Staff Attendance
            </button>
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              ⬇️ CSV
            </button>
            {canEdit && subView === 'directory' && (
              <button
                onClick={openAdd}
                className="bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-800 transition"
              >
                + Add Teacher
              </button>
            )}
          </div>
        </div>

        {subView === 'directory' ? (
          <>
            <div className="flex flex-wrap gap-3 mb-4">
              <input
                type="text"
                placeholder="Search name, TSC no., or learning area..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 min-w-[200px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="All">All Levels</option>
                <option value="Junior School">Junior School</option>
                <option value="Senior School">Senior School</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-semibold text-slate-700">Name</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Department</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Learning Area</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Level</th>
                    <th className="text-left p-3 font-semibold text-slate-700">TSC No.</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                    {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="p-3">
                        <p className="font-medium text-slate-900">{t.name}</p>
                        <p className="text-xs text-slate-400">{t.phone}</p>
                      </td>
                      <td className="p-3 text-slate-600 text-xs">{t.dept}</td>
                      <td className="p-3 text-slate-600">{t.subject}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          t.schoolLevel === 'Junior School' ? 'bg-teal-100 text-teal-700' :
                          t.schoolLevel === 'Senior School' ? 'bg-indigo-100 text-indigo-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {t.schoolLevel === 'Both' ? 'JSS & SSS' : t.schoolLevel === 'Junior School' ? 'JSS' : 'SSS'}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500 text-xs">{t.tsc}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          t.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                      {canEdit && (
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(t)} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg font-semibold">Edit</button>
                            <button onClick={() => handleDelete(t)} className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded-lg font-semibold">Delete</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-sm text-slate-600">Select date to mark daily teacher presence:</p>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-semibold text-slate-700">Teacher</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Department</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Status ({selectedDate})</th>
                    {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Mark</th>}
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t) => {
                    const currentStatus = todayStaffRecords[t.id];
                    return (
                      <tr key={t.id} className="border-t border-slate-100">
                        <td className="p-3 font-medium text-slate-900">{t.name}</td>
                        <td className="p-3 text-xs text-slate-600">{t.dept}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            currentStatus === 'Present' ? 'bg-green-100 text-green-700' :
                            currentStatus === 'Absent' ? 'bg-red-100 text-red-700' :
                            currentStatus === 'On Leave' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {currentStatus || 'Not Marked'}
                          </span>
                        </td>
                        {canEdit && (
                          <td className="p-3">
                            <div className="flex gap-2">
                              {(['Present', 'Absent', 'On Leave'] as const).map((st) => (
                                <button
                                  key={st}
                                  onClick={() => markStaffAttendance(t.id, t.name, selectedDate, st)}
                                  className={`text-xs px-2.5 py-1 rounded-lg font-semibold border transition ${
                                    currentStatus === st
                                      ? st === 'Present' ? 'bg-green-600 text-white border-green-600'
                                      : st === 'Absent' ? 'bg-red-600 text-white border-red-600'
                                      : 'bg-yellow-500 text-white border-yellow-500'
                                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-400'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Teacher Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-900 mb-5">{editingId ? 'Edit Teacher' : '+ Add New Teacher'}</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  {DEPARTMENTS.map((d) => <option key={d.name}>{d.name}</option>)}
                </select>
                <select value={form.schoolLevel} onChange={(e) => setForm({ ...form, schoolLevel: e.target.value as Teacher['schoolLevel'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option value="Both">Both JSS & SSS</option>
                  <option value="Junior School">Junior School</option>
                  <option value="Senior School">Senior School</option>
                </select>
              </div>
              <input required placeholder="Learning Area / Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="TSC Number" value={form.tsc} onChange={(e) => setForm({ ...form, tsc: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Teacher['status'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option>Active</option>
                  <option>On Leave</option>
                </select>
              </div>
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-800">{editingId ? 'Save Changes' : 'Add Teacher'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
