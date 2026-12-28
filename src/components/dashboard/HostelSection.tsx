'use client';

import { useState } from 'react';
import { useSchoolStore } from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

const HOSTELS = ['Boys A', 'Boys B', 'Girls'];

export default function HostelSection() {
  const { user } = useAuthStore();
  const { students, hostel, updateHostelStatus, assignHostel } = useSchoolStore();
  const [filterHostel, setFilterHostel] = useState('All');
  const [showAssign, setShowAssign] = useState(false);
  const [toast, setToast] = useState('');
  const [assignForm, setAssignForm] = useState({
    studentId: students[0]?.id || '',
    hostel: 'Boys A',
    room: '',
    bed: 'Bed 1',
    status: 'Resident' as 'Resident' | 'On Leave' | 'Absent',
  });

  const canEdit = user?.role === 'admin' || user?.role === 'warden' || user?.role === 'teacher';

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const filtered = hostel.filter((h) => filterHostel === 'All' || h.hostel === filterHostel);

  const hostelStats = HOSTELS.map((h) => ({
    name: h,
    total: hostel.filter((r) => r.hostel === h).length,
    present: hostel.filter((r) => r.hostel === h && r.status === 'Resident').length,
    leave: hostel.filter((r) => r.hostel === h && r.status === 'On Leave').length,
    absent: hostel.filter((r) => r.hostel === h && r.status === 'Absent').length,
  }));

  const handleStatusChange = (id: string, status: 'Resident' | 'On Leave' | 'Absent', name: string) => {
    updateHostelStatus(id, status);
    showToast(`✅ ${name} status updated to ${status}`);
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === assignForm.studentId);
    if (!student) return;
    assignHostel({
      studentId: assignForm.studentId,
      studentName: student.name,
      hostel: assignForm.hostel,
      room: assignForm.room || `${assignForm.hostel.charAt(0)}-${Math.floor(Math.random() * 50 + 1).toString().padStart(2, '0')}`,
      bed: assignForm.bed,
      status: assignForm.status,
    });
    showToast(`✅ ${student.name} assigned to ${assignForm.hostel}`);
    setShowAssign(false);
  };

  const statusColor = (s: string) => {
    if (s === 'Resident') return 'bg-green-100 text-green-700';
    if (s === 'On Leave') return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">{toast}</div>
      )}

      {/* Hostel stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {hostelStats.map((h) => (
          <div key={h.name} className="bg-white rounded-2xl shadow-md p-5 border border-slate-200">
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-lg text-slate-900">🏢 {h.name} Hostel</h3>
              <span className="text-3xl font-bold text-indigo-700">{h.total}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-green-50 rounded-lg p-2">
                <p className="font-bold text-green-700 text-lg">{h.present}</p>
                <p className="text-slate-500">Resident</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-2">
                <p className="font-bold text-yellow-700 text-lg">{h.leave}</p>
                <p className="text-slate-500">On Leave</p>
              </div>
              <div className="bg-red-50 rounded-lg p-2">
                <p className="font-bold text-red-700 text-lg">{h.absent}</p>
                <p className="text-slate-500">Absent</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hostel register */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-5">
          <h2 className="text-2xl font-bold text-slate-900">🏢 Hostel Register</h2>
          <div className="md:ml-auto flex flex-wrap gap-3">
            <select value={filterHostel} onChange={(e) => setFilterHostel(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="All">All Hostels</option>
              {HOSTELS.map((h) => <option key={h}>{h}</option>)}
            </select>
            {canEdit && (
              <button onClick={() => setShowAssign(true)} className="bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-800 transition">
                + Assign Room
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Student</th>
                <th className="text-left p-3 font-semibold text-slate-700">Hostel</th>
                <th className="text-left p-3 font-semibold text-slate-700">Room</th>
                <th className="text-left p-3 font-semibold text-slate-700">Bed</th>
                <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Update</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">No hostel records found.</td></tr>
              ) : filtered.map((h) => (
                <tr key={h.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">{h.studentName}</td>
                  <td className="p-3 text-slate-600">{h.hostel}</td>
                  <td className="p-3 text-slate-600">{h.room}</td>
                  <td className="p-3 text-slate-600">{h.bed}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(h.status)}`}>{h.status}</span>
                  </td>
                  {canEdit && (
                    <td className="p-3">
                      <select
                        value={h.status}
                        onChange={(e) => handleStatusChange(h.id, e.target.value as 'Resident' | 'On Leave' | 'Absent', h.studentName)}
                        className="text-xs px-2 py-1 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option>Resident</option>
                        <option>On Leave</option>
                        <option>Absent</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign modal */}
      {showAssign && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-900 mb-4">+ Assign Hostel Room</h3>
            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Student *</label>
                <select required value={assignForm.studentId} onChange={(e) => setAssignForm({ ...assignForm, studentId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.grade} — {s.level === 'Junior School' ? 'JSS' : 'SSS'})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Hostel</label>
                  <select value={assignForm.hostel} onChange={(e) => setAssignForm({ ...assignForm, hostel: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {HOSTELS.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Room No.</label>
                  <input placeholder="e.g. A-15" value={assignForm.room} onChange={(e) => setAssignForm({ ...assignForm, room: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Bed</label>
                  <select value={assignForm.bed} onChange={(e) => setAssignForm({ ...assignForm, bed: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4'].map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                  <select value={assignForm.status} onChange={(e) => setAssignForm({ ...assignForm, status: e.target.value as any })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option>Resident</option><option>On Leave</option><option>Absent</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2 rounded-xl font-bold hover:bg-indigo-800 transition">Assign</button>
                <button type="button" onClick={() => setShowAssign(false)} className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
