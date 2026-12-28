'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  ALL_GRADES,
  JUNIOR_GRADES,
  SENIOR_GRADES,
  GradeLevel,
  SchoolLevel,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';
import { downloadCSV } from '@/lib/csv';

const TODAY = new Date().toISOString().split('T')[0];

export default function AttendanceSection() {
  const { user } = useAuthStore();
  const { students, attendance, markAttendance, updateAttendance } = useSchoolStore();
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [filterLevel, setFilterLevel] = useState<'All' | SchoolLevel>('All');
  const [filterGrade, setFilterGrade] = useState('All');
  const [toast, setToast] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [bulkGrade, setBulkGrade] = useState<GradeLevel>('Grade 7');

  const canEdit = user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'principal';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const todayRecords = attendance.filter((a) => a.date === selectedDate);
  const recordMap = Object.fromEntries(todayRecords.map((r) => [r.studentId, r]));

  const filteredStudents = students.filter((s) => {
    const matchLevel = filterLevel === 'All' || s.level === filterLevel;
    const matchGrade = filterGrade === 'All' || s.grade === filterGrade;
    return matchLevel && matchGrade;
  });

  const handleMark = (
    studentId: string,
    studentName: string,
    grade: GradeLevel,
    status: 'Present' | 'Absent' | 'Late'
  ) => {
    const existing = recordMap[studentId];
    if (existing) {
      updateAttendance(existing.id, status);
    } else {
      markAttendance({ studentId, studentName, grade, date: selectedDate, status });
    }
    showToast(`✅ ${studentName} marked ${status}`);
  };

  const handleMarkAll = (status: 'Present' | 'Absent') => {
    const gradeStudents = students.filter((s) => s.grade === bulkGrade);
    gradeStudents.forEach((s) => {
      const existing = recordMap[s.id];
      if (existing) {
        updateAttendance(existing.id, status);
      } else {
        markAttendance({ studentId: s.id, studentName: s.name, grade: s.grade, date: selectedDate, status });
      }
    });
    showToast(`✅ All ${bulkGrade} learners marked ${status}`);
    setShowBulk(false);
  };

  const gradeStats = ALL_GRADES.map((grade) => {
    const gradeStudents = students.filter((s) => s.grade === grade);
    const presentCount = gradeStudents.filter((s) => recordMap[s.id]?.status === 'Present').length;
    const rate = gradeStudents.length > 0 ? Math.round((presentCount / gradeStudents.length) * 100) : 0;
    return {
      grade,
      level: JUNIOR_GRADES.includes(grade) ? 'Junior School' : 'Senior School',
      total: gradeStudents.length,
      present: presentCount,
      rate,
    };
  });

  const totalPresent = todayRecords.filter((r) => r.status === 'Present').length;
  const totalAbsent = todayRecords.filter((r) => r.status === 'Absent').length;
  const totalLate = todayRecords.filter((r) => r.status === 'Late').length;

  const handleExportCSV = () => {
    downloadCSV(
      `attendance-${selectedDate}.csv`,
      ['Date', 'Learner', 'Level', 'Grade', 'Stream', 'Status'],
      filteredStudents.map((s) => [selectedDate, s.name, s.level, s.grade, s.stream, recordMap[s.id]?.status || 'Not Marked'])
    );
    showToast(`⬇️ Exported attendance for ${selectedDate} to CSV`);
  };

  const statusBg = (status?: string) => {
    if (status === 'Present') return 'bg-green-100 text-green-700';
    if (status === 'Absent') return 'bg-red-100 text-red-700';
    if (status === 'Late') return 'bg-yellow-100 text-yellow-700';
    return 'bg-slate-100 text-slate-500';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Present', value: totalPresent, color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
          { label: 'Absent', value: totalAbsent, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
          { label: 'Late', value: totalLate, color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
          { label: 'Not Marked', value: Math.max(0, students.length - todayRecords.length), color: 'text-slate-600', bg: 'bg-slate-50 border-slate-200' },
        ].map((item) => (
          <div key={item.label} className={`rounded-2xl p-5 border ${item.bg}`}>
            <p className="text-sm font-semibold text-slate-600">{item.label}</p>
            <p className={`text-4xl font-bold mt-2 ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Attendance Register</h2>
            <p className="text-slate-500 text-sm mt-1">Track Junior School (G7–9) & Senior School (G10–12) attendance</p>
          </div>
          <div className="md:ml-auto flex flex-wrap gap-3 items-center">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
            <select
              value={filterLevel}
              onChange={(e) => {
                setFilterLevel(e.target.value as 'All' | SchoolLevel);
                setFilterGrade('All');
              }}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              <option value="All">All Levels</option>
              <option value="Junior School">Junior School</option>
              <option value="Senior School">Senior School</option>
            </select>
            <select
              value={filterGrade}
              onChange={(e) => setFilterGrade(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              <option value="All">All Grades</option>
              {ALL_GRADES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <button
              onClick={handleExportCSV}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
            >
              ⬇️ Export CSV
            </button>
            {canEdit && (
              <button onClick={() => setShowBulk(true)} className="bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-800 transition">
                ⚡ Mark All
              </button>
            )}
          </div>
        </div>

        {/* Attendance table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                <th className="text-left p-3 font-semibold text-slate-700">Level & Grade</th>
                <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Mark</th>}
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => {
                const rec = recordMap[s.id];
                return (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-900">{s.name}</td>
                    <td className="p-3">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full mr-1.5 ${
                          s.level === 'Junior School'
                            ? 'bg-teal-100 text-teal-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {s.level === 'Junior School' ? 'JSS' : 'SSS'}
                      </span>
                      <span className="text-slate-600">{s.grade} {s.stream}</span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusBg(rec?.status)}`}>
                        {rec?.status || 'Not Marked'}
                      </span>
                    </td>
                    {canEdit && (
                      <td className="p-3">
                        <div className="flex gap-2">
                          {(['Present', 'Absent', 'Late'] as const).map((st) => (
                            <button
                              key={st}
                              onClick={() => handleMark(s.id, s.name, s.grade, st)}
                              className={`text-xs px-2 py-1 rounded-lg font-semibold transition border ${
                                rec?.status === st
                                  ? st === 'Present'
                                    ? 'bg-green-600 text-white border-green-600'
                                    : st === 'Absent'
                                    ? 'bg-red-600 text-white border-red-600'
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

      {/* Per-grade attendance rates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="font-bold text-xl text-slate-900 mb-4">📊 Rates by Grade (Junior & Senior)</h3>
          <div className="space-y-3">
            {gradeStats.map((item) => (
              <div key={item.grade}>
                <div className="flex justify-between mb-1 items-center">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700 text-sm">{item.grade}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${item.level === 'Junior School' ? 'bg-teal-100 text-teal-700' : 'bg-indigo-100 text-indigo-700'}`}>
                      {item.level === 'Junior School' ? 'JSS' : 'SSS'}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {item.present}/{item.total} — <span className="font-bold text-indigo-700">{item.rate}%</span>
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full transition-all ${
                      item.rate >= 90 ? 'bg-green-500' : item.rate >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${item.rate}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="font-bold text-xl text-slate-900 mb-4">📌 CBC Attendance Insights</h3>
          <div className="space-y-3">
            {[
              { icon: '🧭', text: 'Grade 9 & Grade 12 cohorts tracked closely ahead of KJSEA & Senior assessments.' },
              { icon: '⚠️', text: `${totalAbsent} learners absent on ${selectedDate}.` },
              { icon: '🤝', text: 'Practical CSL & lab sessions require >= 85% termly attendance.' },
              { icon: '🎯', text: 'School target: 96% attendance across Junior & Senior School.' },
              { icon: '📱', text: 'Guardians receive automated SMS alerts for unexplained absences.' },
            ].map((item, i) => (
              <div key={i} className="flex gap-3 bg-indigo-50 rounded-lg p-3 text-sm text-slate-700 border-l-4 border-indigo-400">
                <span>{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bulk modal */}
      {showBulk && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">⚡ Bulk Mark Attendance</h3>
            <select
              value={bulkGrade}
              onChange={(e) => setBulkGrade(e.target.value as GradeLevel)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <optgroup label="Junior School">
                {JUNIOR_GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
              </optgroup>
              <optgroup label="Senior School">
                {SENIOR_GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
              </optgroup>
            </select>
            <p className="text-slate-600 text-sm mb-4">Mark all {bulkGrade} learners as:</p>
            <div className="flex gap-3">
              <button onClick={() => handleMarkAll('Present')} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition">All Present</button>
              <button onClick={() => handleMarkAll('Absent')} className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition">All Absent</button>
            </div>
            <button onClick={() => setShowBulk(false)} className="w-full mt-3 bg-slate-100 text-slate-700 py-2 rounded-xl font-semibold hover:bg-slate-200 transition">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
