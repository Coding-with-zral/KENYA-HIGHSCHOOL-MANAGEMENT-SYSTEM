'use client';

import { useState } from 'react';
import { useSchoolStore, WelfareRecord, Club } from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

export default function WelfareClubsSection() {
  const { user } = useAuthStore();
  const {
    students,
    welfareRecords,
    clubs,
    addWelfareRecord,
    updateWelfareStatus,
    addClub,
    toggleClubMember,
  } = useSchoolStore();

  const [subView, setSubView] = useState<'welfare' | 'clubs'>('welfare');
  const [filterType, setFilterType] = useState<'All' | WelfareRecord['type']>('All');
  const [showAddWelfare, setShowAddWelfare] = useState(false);
  const [showAddClub, setShowAddClub] = useState(false);
  const [manageClubId, setManageClubId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const [wForm, setWForm] = useState({
    studentId: students[0]?.id || '',
    type: 'Merit' as WelfareRecord['type'],
    title: '',
    description: '',
    points: 10,
  });

  const [cForm, setCForm] = useState({
    name: '',
    category: 'STEM' as Club['category'],
    patron: 'John Kipchoge',
    meetingDay: 'Wednesday 4:00 PM',
  });

  const canEdit = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'teacher' || user?.role === 'warden';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const filteredWelfare = welfareRecords.filter(
    (w) => filterType === 'All' || w.type === filterType
  );

  const meritPoints = welfareRecords.filter((w) => w.type === 'Merit').reduce((sum, w) => sum + w.points, 0);
  const openCases = welfareRecords.filter((w) => w.status === 'Open').length;
  const managedClub = clubs.find((c) => c.id === manageClubId);

  const handleAddWelfare = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find((s) => s.id === wForm.studentId);
    if (!st) return;
    const pts = wForm.type === 'Disciplinary' ? -Math.abs(wForm.points) : wForm.type === 'Merit' ? Math.abs(wForm.points) : 0;
    addWelfareRecord({
      studentId: st.id,
      studentName: st.name,
      grade: st.grade,
      type: wForm.type,
      title: wForm.title,
      description: wForm.description,
      points: pts,
      status: wForm.type === 'Merit' ? 'Awarded' : 'Open',
      reportedBy: user?.name || 'Teacher',
      date: new Date().toISOString().split('T')[0],
    });
    setWForm({ ...wForm, title: '', description: '', points: 10 });
    setShowAddWelfare(false);
    showToast(`✅ ${wForm.type} record logged for ${st.name}`);
  };

  const handleAddClub = (e: React.FormEvent) => {
    e.preventDefault();
    addClub(cForm);
    setCForm({ name: '', category: 'STEM', patron: 'John Kipchoge', meetingDay: 'Wednesday 4:00 PM' });
    setShowAddClub(false);
    showToast(`🏆 Club "${cForm.name}" created!`);
  };

  const typeBadge = (t: WelfareRecord['type']) => {
    if (t === 'Merit') return 'bg-green-100 text-green-700';
    if (t === 'Guidance') return 'bg-blue-100 text-blue-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-green-600">
          <p className="text-xs font-semibold text-slate-500">Merit Points Awarded</p>
          <p className="text-3xl font-bold text-green-700 mt-2">+{meritPoints}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-amber-500">
          <p className="text-xs font-semibold text-slate-500">Open Welfare Cases</p>
          <p className="text-3xl font-bold text-amber-600 mt-2">{openCases}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-indigo-700">
          <p className="text-xs font-semibold text-slate-500">Active Clubs & Sports</p>
          <p className="text-3xl font-bold text-indigo-700 mt-2">{clubs.length}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-teal-600">
          <p className="text-xs font-semibold text-slate-500">Club Memberships</p>
          <p className="text-3xl font-bold text-teal-700 mt-2">
            {clubs.reduce((sum, c) => sum + c.memberIds.length, 0)}
          </p>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">🏅 Welfare, Conduct & Co-Curricular Clubs</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Holistic CBC learner profiles: merits, guidance coaching, conduct logs, and clubs/sports.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSubView('welfare')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                subView === 'welfare' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🛡️ Conduct & Merits
            </button>
            <button
              onClick={() => setSubView('clubs')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                subView === 'clubs' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ⚽ Clubs & Sports
            </button>
          </div>
        </div>

        {/* Welfare & Discipline */}
        {subView === 'welfare' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(['All', 'Merit', 'Guidance', 'Disciplinary'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      filterType === t ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {canEdit && (
                <button onClick={() => setShowAddWelfare(true)} className="bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-800">
                  + Log Record
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Type</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Details</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Points</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                    {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Update</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredWelfare.map((w) => (
                    <tr key={w.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="p-3">
                        <p className="font-semibold text-slate-900">{w.studentName}</p>
                        <p className="text-xs text-slate-500">{w.grade} • {w.date}</p>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${typeBadge(w.type)}`}>
                          {w.type}
                        </span>
                      </td>
                      <td className="p-3">
                        <p className="font-semibold text-slate-800">{w.title}</p>
                        <p className="text-xs text-slate-500">{w.description}</p>
                      </td>
                      <td className={`p-3 font-bold ${w.points > 0 ? 'text-green-700' : w.points < 0 ? 'text-red-600' : 'text-slate-500'}`}>
                        {w.points > 0 ? `+${w.points}` : w.points}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          w.status === 'Awarded' ? 'bg-green-100 text-green-700' :
                          w.status === 'Resolved' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {w.status}
                        </span>
                      </td>
                      {canEdit && (
                        <td className="p-3">
                          <select
                            value={w.status}
                            onChange={(e) => updateWelfareStatus(w.id, e.target.value as WelfareRecord['status'])}
                            className="text-xs px-2 py-1 border border-slate-300 rounded-lg"
                          >
                            <option>Open</option>
                            <option>Resolved</option>
                            <option>Awarded</option>
                          </select>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Clubs & Sports */}
        {subView === 'clubs' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              {canEdit && (
                <button onClick={() => setShowAddClub(true)} className="bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-800">
                  + New Club / Society
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clubs.map((club) => (
                <div key={club.id} className="border border-slate-200 rounded-2xl p-5 bg-slate-50/60 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                        {club.category}
                      </span>
                      <span className="text-xs font-bold text-slate-600">{club.memberIds.length} members</span>
                    </div>
                    <h3 className="font-bold text-lg text-slate-900 mt-2">{club.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">Patron: {club.patron}</p>
                    <p className="text-xs text-slate-500">Meets: {club.meetingDay}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {club.memberIds.slice(0, 5).map((mid) => {
                        const st = students.find((s) => s.id === mid);
                        if (!st) return null;
                        return (
                          <span key={mid} className="text-[11px] bg-white border border-slate-200 px-2 py-0.5 rounded-full text-slate-700">
                            {st.name}
                          </span>
                        );
                      })}
                      {club.memberIds.length > 5 && (
                        <span className="text-[11px] text-slate-500">+{club.memberIds.length - 5} more</span>
                      )}
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      onClick={() => setManageClubId(club.id)}
                      className="w-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 py-2 rounded-xl text-xs font-bold transition"
                    >
                      Manage Roster
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Welfare Modal */}
      {showAddWelfare && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Log Conduct / Merit / Guidance</h3>
            <form onSubmit={handleAddWelfare} className="space-y-3">
              <select value={wForm.studentId} onChange={(e) => setWForm({ ...wForm, studentId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <select value={wForm.type} onChange={(e) => setWForm({ ...wForm, type: e.target.value as WelfareRecord['type'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option>Merit</option>
                  <option>Guidance</option>
                  <option>Disciplinary</option>
                </select>
                <input type="number" min={0} max={100} placeholder="Points" value={wForm.points} onChange={(e) => setWForm({ ...wForm, points: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <input required placeholder="Title *" value={wForm.title} onChange={(e) => setWForm({ ...wForm, title: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <textarea required rows={3} placeholder="Description / Action taken" value={wForm.description} onChange={(e) => setWForm({ ...wForm, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold">Save Record</button>
                <button type="button" onClick={() => setShowAddWelfare(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Club Modal */}
      {showAddClub && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">+ Create Club / Society</h3>
            <form onSubmit={handleAddClub} className="space-y-3">
              <input required placeholder="Club Name *" value={cForm.name} onChange={(e) => setCForm({ ...cForm, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <select value={cForm.category} onChange={(e) => setCForm({ ...cForm, category: e.target.value as Club['category'] })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                <option>STEM</option><option>Arts & Culture</option><option>Sports</option><option>Civic & Service</option><option>Academic</option>
              </select>
              <input required placeholder="Patron Teacher *" value={cForm.patron} onChange={(e) => setCForm({ ...cForm, patron: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <input required placeholder="Meeting Day & Time" value={cForm.meetingDay} onChange={(e) => setCForm({ ...cForm, meetingDay: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold">Create</button>
                <button type="button" onClick={() => setShowAddClub(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Club Roster Modal */}
      {managedClub && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">{managedClub.name} Roster</h3>
              <button onClick={() => setManageClubId(null)} className="text-2xl text-slate-400 hover:text-slate-700">×</button>
            </div>
            <div className="space-y-2">
              {students.map((s) => {
                const isMember = managedClub.memberIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleClubMember(managedClub.id, s.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left text-sm transition ${
                      isMember ? 'border-indigo-500 bg-indigo-50 text-indigo-900 font-semibold' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>{s.name} <span className="text-xs text-slate-500">({s.grade})</span></span>
                    <span className="text-xs font-bold">{isMember ? '✓ Member' : '+ Add'}</span>
                  </button>
                );
              })}
            </div>
            <button onClick={() => setManageClubId(null)} className="w-full mt-4 bg-indigo-700 text-white py-2.5 rounded-xl font-bold">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
