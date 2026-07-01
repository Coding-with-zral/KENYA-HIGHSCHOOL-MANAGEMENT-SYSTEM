'use client';

import { useState } from 'react';
import { useSchoolStore } from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

const SUBJECTS = ['Mathematics', 'English', 'Kiswahili', 'Biology', 'Chemistry', 'Physics', 'History', 'Geography', 'Business Studies', 'Agriculture'];
const EXAM_TYPES = ['Mid-Term', 'End-Term', 'KCSE Mock'] as const;
const TERMS = ['Term 1 2026', 'Term 2 2026', 'Term 3 2026'];

export default function ExamsSection() {
  const { user } = useAuthStore();
  const { students, exams, addExamResult, updateExamResult } = useSchoolStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState<string | null>(null);
  const [editScore, setEditScore] = useState(0);
  const [filterStudent, setFilterStudent] = useState('All');
  const [filterSubject, setFilterSubject] = useState('All');
  const [filterExamType, setFilterExamType] = useState('All');
  const [toast, setToast] = useState('');
  const [activeView, setActiveView] = useState<'results' | 'enter' | 'predictions'>('results');

  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    subject: 'Mathematics',
    examType: 'Mid-Term' as typeof EXAM_TYPES[number],
    score: 0,
    term: 'Term 2 2026',
  });

  const canEdit = user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'principal';

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === form.studentId);
    if (!student) return;
    addExamResult({
      studentId: form.studentId,
      studentName: student.name,
      subject: form.subject,
      form: student.form,
      examType: form.examType,
      score: form.score,
      term: form.term,
    });
    showToast(`✅ Results recorded for ${student.name} — ${form.subject}`);
    setShowAdd(false);
  };

  const handleSaveEdit = (id: string) => {
    updateExamResult(id, editScore);
    showToast('✅ Score updated successfully');
    setShowEdit(null);
  };

  const filteredExams = exams.filter((e) => {
    const matchStudent = filterStudent === 'All' || e.studentId === filterStudent;
    const matchSubject = filterSubject === 'All' || e.subject === filterSubject;
    const matchType = filterExamType === 'All' || e.examType === filterExamType;
    return matchStudent && matchSubject && matchType;
  });

  const gradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'bg-green-100 text-green-700';
    if (grade.startsWith('B')) return 'bg-blue-100 text-blue-700';
    if (grade.startsWith('C')) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  // Subject averages
  const subjectAvgs = SUBJECTS.map((subj) => {
    const subjExams = exams.filter((e) => e.subject === subj);
    const avg = subjExams.length > 0 ? Math.round(subjExams.reduce((s, e) => s + e.score, 0) / subjExams.length) : 0;
    return { subject: subj, avg, count: subjExams.length };
  }).filter((s) => s.count > 0);

  // KCSE predictions (Form 4 students)
  const form4Students = students.filter((s) => s.form === 'Form 4');
  const predictions = [
    { grade: 'A', range: [80, 100], color: 'bg-green-600', count: 0 },
    { grade: 'B+', range: [70, 79], color: 'bg-blue-600', count: 0 },
    { grade: 'B', range: [60, 69], color: 'bg-indigo-600', count: 0 },
    { grade: 'C+', range: [55, 59], color: 'bg-yellow-600', count: 0 },
    { grade: 'C', range: [50, 54], color: 'bg-orange-500', count: 0 },
    { grade: 'D', range: [0, 49], color: 'bg-red-600', count: 0 },
  ];

  form4Students.forEach((s) => {
    const sExams = exams.filter((e) => e.studentId === s.id);
    if (sExams.length > 0) {
      const avg = sExams.reduce((acc, e) => acc + e.score, 0) / sExams.length;
      const bucket = predictions.find((p) => avg >= p.range[0] && avg <= p.range[1]);
      if (bucket) bucket.count++;
    }
  });

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">{toast}</div>
      )}

      {/* Top nav */}
      <div className="bg-white rounded-2xl shadow-md p-4 flex flex-wrap gap-3 items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">📝 Examinations & Analytics</h2>
        <div className="flex gap-2">
          {(['results', 'enter', 'predictions'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setActiveView(v)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${activeView === v ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {v === 'results' ? '📋 Results' : v === 'enter' ? '✍️ Enter Marks' : '🎯 KCSE Predictions'}
            </button>
          ))}
        </div>
      </div>

      {/* Results View */}
      {activeView === 'results' && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <select value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="All">All Students</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="All">All Subjects</option>
              {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={filterExamType} onChange={(e) => setFilterExamType(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="All">All Exam Types</option>
              {EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 font-semibold text-slate-700">Student</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Subject</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Exam</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Form</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Score</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Grade</th>
                  {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Edit</th>}
                </tr>
              </thead>
              <tbody>
                {filteredExams.length === 0 ? (
                  <tr><td colSpan={7} className="p-6 text-center text-slate-500">No results found.</td></tr>
                ) : filteredExams.map((e) => (
                  <tr key={e.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-900">{e.studentName}</td>
                    <td className="p-3 text-slate-600">{e.subject}</td>
                    <td className="p-3 text-slate-600">{e.examType}</td>
                    <td className="p-3 text-slate-600">{e.form}</td>
                    <td className="p-3 font-bold text-slate-900">{e.score}%</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${gradeColor(e.grade)}`}>{e.grade}</span>
                    </td>
                    {canEdit && (
                      <td className="p-3">
                        {showEdit === e.id ? (
                          <div className="flex gap-2 items-center">
                            <input type="number" min={0} max={100} value={editScore} onChange={(ev) => setEditScore(Number(ev.target.value))} className="w-16 px-2 py-1 border border-slate-300 rounded text-sm" />
                            <button onClick={() => handleSaveEdit(e.id)} className="text-xs bg-green-600 text-white px-2 py-1 rounded font-semibold">Save</button>
                            <button onClick={() => setShowEdit(null)} className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded font-semibold">✕</button>
                          </div>
                        ) : (
                          <button onClick={() => { setShowEdit(e.id); setEditScore(e.score); }} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-lg font-semibold transition">Edit</button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Subject averages */}
          {subjectAvgs.length > 0 && (
            <div className="mt-6">
              <h3 className="font-bold text-lg text-slate-900 mb-4">📊 Subject Averages</h3>
              <div className="space-y-3">
                {subjectAvgs.sort((a, b) => b.avg - a.avg).map((item) => (
                  <div key={item.subject}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-slate-700">{item.subject}</span>
                      <span className="text-sm font-bold text-indigo-700">{item.avg}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5">
                      <div className={`h-2.5 rounded-full ${item.avg >= 75 ? 'bg-green-500' : item.avg >= 55 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${item.avg}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Enter Marks View */}
      {activeView === 'enter' && canEdit && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-xl font-bold text-slate-900 mb-5">✍️ Enter Exam Results</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Student *</label>
              <select required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.form})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Subject *</label>
              <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Exam Type *</label>
              <select value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value as typeof EXAM_TYPES[number] })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Term</label>
              <select value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {TERMS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Score (0–100) *</label>
              <input required type="number" min={0} max={100} value={form.score} onChange={(e) => setForm({ ...form, score: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              {form.score > 0 && (
                <p className="text-sm mt-1 text-indigo-600 font-semibold">
                  Predicted grade: {form.score >= 80 ? 'A' : form.score >= 70 ? 'B+' : form.score >= 60 ? 'B' : form.score >= 55 ? 'C+' : form.score >= 50 ? 'C' : 'D'}
                </p>
              )}
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="w-full bg-indigo-700 text-white py-3 rounded-xl font-bold hover:bg-indigo-800 transition">
                Record Result
              </button>
            </div>
          </form>
        </div>
      )}

      {activeView === 'enter' && !canEdit && (
        <div className="bg-white rounded-2xl shadow-md p-8 text-center">
          <p className="text-slate-500 text-lg">🔒 Only teachers and admins can enter exam results.</p>
        </div>
      )}

      {/* KCSE Predictions */}
      {activeView === 'predictions' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white rounded-2xl p-6">
            <h3 className="text-2xl font-bold mb-2">🎯 Form 4 KCSE Predictions</h3>
            <p className="text-indigo-100 text-sm">Based on current exam performance averages ({form4Students.length} Form 4 students)</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {predictions.map((p) => (
              <div key={p.grade} className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-indigo-500">
                <p className={`text-sm font-bold text-white px-3 py-1 rounded-full inline-block ${p.color}`}>{p.grade}</p>
                <p className="text-4xl font-bold text-slate-900 mt-3">{p.count}</p>
                <p className="text-slate-500 text-sm mt-1">Students</p>
                <p className="text-xs text-slate-400 mt-1">{p.range[0]}–{p.range[1]}% range</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="font-bold text-lg text-slate-900 mb-4">📋 Exam Modules</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'Mid-Term Exams', icon: '📝', desc: 'Set and grade mid-term assessments' },
                { name: 'End-Term Exams', icon: '📋', desc: 'Manage end-of-term examinations' },
                { name: 'KCSE Mock Exams', icon: '🎯', desc: 'Full mock exam management' },
                { name: 'Report Cards', icon: '📄', desc: 'Generate and print report cards' },
                { name: 'Subject Analysis', icon: '📊', desc: 'Deep dive subject performance' },
                { name: 'Ranking Engine', icon: '🏆', desc: 'Class and form rankings' },
              ].map((mod, i) => (
                <button key={i} onClick={() => { setActiveView('enter'); }} className="border border-slate-200 rounded-xl p-4 hover:shadow-lg hover:border-indigo-400 transition text-left">
                  <span className="text-2xl">{mod.icon}</span>
                  <h4 className="font-bold text-slate-900 mt-2">{mod.name}</h4>
                  <p className="text-slate-500 text-sm mt-1">{mod.desc}</p>
                  <p className="text-indigo-600 text-sm font-semibold mt-2">Access →</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
