'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  ALL_SUBJECTS,
  JSS_SUBJECTS,
  SENIOR_COMPULSORY_SUBJECTS,
  SENIOR_ELECTIVE_SUBJECTS,
  AssessmentType,
  CBC_META,
  CBCCompetency,
  SchoolLevel,
  getCBCCompetency,
  PATHWAYS,
  PATHWAY_META,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';
import { CompetencyBarChart } from '@/components/dashboard/AnalyticsCharts';
import { downloadCSV } from '@/lib/csv';

const ASSESSMENT_TYPES: AssessmentType[] = [
  'Formative SBA',
  'Summative Mid-Term',
  'Summative End-Term',
  'KJSEA Mock',
  'Senior School Assessment',
];
const TERMS = ['Term 1 2026', 'Term 2 2026', 'Term 3 2026'];

export default function ExamsSection() {
  const { user } = useAuthStore();
  const { students, exams, addExamResult, updateExamResult } = useSchoolStore();
  const [showEdit, setShowEdit] = useState<string | null>(null);
  const [editScore, setEditScore] = useState(0);
  const [filterLevel, setFilterLevel] = useState<'All' | SchoolLevel>('All');
  const [filterStudent, setFilterStudent] = useState('All');
  const [filterSubject, setFilterSubject] = useState('All');
  const [filterExamType, setFilterExamType] = useState('All');
  const [toast, setToast] = useState('');
  const [activeView, setActiveView] = useState<'results' | 'enter' | 'readiness'>('results');

  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    subject: 'Core Mathematics',
    examType: 'Formative SBA' as AssessmentType,
    score: 0,
    term: 'Term 2 2026',
  });

  const canEdit = user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'principal';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const selectedStudent = students.find((s) => s.id === form.studentId);
  const availableSubjects = selectedStudent
    ? selectedStudent.level === 'Junior School'
      ? JSS_SUBJECTS
      : Array.from(new Set([...SENIOR_COMPULSORY_SUBJECTS, ...SENIOR_ELECTIVE_SUBJECTS]))
    : ALL_SUBJECTS;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === form.studentId);
    if (!student) return;
    addExamResult({
      studentId: form.studentId,
      studentName: student.name,
      subject: form.subject,
      grade: student.grade,
      examType: form.examType,
      score: form.score,
      term: form.term,
    });
    const comp = getCBCCompetency(form.score);
    showToast(`✅ Recorded ${student.name} — ${form.subject} (${comp})`);
    setActiveView('results');
  };

  const handleSaveEdit = (id: string) => {
    updateExamResult(id, editScore);
    showToast('✅ Assessment score & CBC level updated');
    setShowEdit(null);
  };

  const filteredExams = exams.filter((e) => {
    const matchLevel = filterLevel === 'All' || e.schoolLevel === filterLevel;
    const matchStudent = filterStudent === 'All' || e.studentId === filterStudent;
    const matchSubject = filterSubject === 'All' || e.subject === filterSubject;
    const matchType = filterExamType === 'All' || e.examType === filterExamType;
    return matchLevel && matchStudent && matchSubject && matchType;
  });

  // Subject averages
  const subjectAvgs = ALL_SUBJECTS.map((subj) => {
    const subjExams = filteredExams.filter((e) => e.subject === subj);
    const avg =
      subjExams.length > 0
        ? Math.round(subjExams.reduce((s, e) => s + e.score, 0) / subjExams.length)
        : 0;
    return { subject: subj, avg, count: subjExams.length, competency: getCBCCompetency(avg) };
  }).filter((s) => s.count > 0);

  const competencyDist = (['EE', 'ME', 'AE', 'BE'] as CBCCompetency[]).map((code) => ({
    code,
    count: filteredExams.filter((e) => e.competency === code).length,
  }));

  const handleExportCSV = () => {
    downloadCSV(
      'cbc-assessments.csv',
      ['Learner', 'Level', 'Grade', 'Learning Area', 'Assessment Type', 'Term', 'Score', 'CBC Level'],
      filteredExams.map((e) => [e.studentName, e.schoolLevel, e.grade, e.subject, e.examType, e.term, e.score, e.competency])
    );
    showToast(`⬇️ Exported ${filteredExams.length} assessment record(s) to CSV`);
  };

  // Competency rubric counts for candidate grades
  const buildCompetencyCounts = (gradeName: 'Grade 9' | 'Grade 12') => {
    const cohort = students.filter((s) => s.grade === gradeName);
    const counts: Record<CBCCompetency, number> = { EE: 0, ME: 0, AE: 0, BE: 0 };
    cohort.forEach((s) => {
      const sExams = exams.filter((e) => e.studentId === s.id);
      if (sExams.length > 0) {
        const avg = sExams.reduce((acc, e) => acc + e.score, 0) / sExams.length;
        counts[getCBCCompetency(avg)]++;
      }
    });
    return { cohortCount: cohort.length, counts };
  };

  const g9Readiness = buildCompetencyCounts('Grade 9');
  const g12Readiness = buildCompetencyCounts('Grade 12');
  const grade12Students = students.filter((s) => s.grade === 'Grade 12');

  const predictedCompetency = getCBCCompetency(form.score);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Top nav */}
      <div className="bg-white rounded-2xl shadow-md p-4 flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">📝 CBC Assessments & Competency Rubric</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            EE (80–100%) • ME (60–79%) • AE (40–59%) • BE (0–39%)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['results', 'enter', 'readiness'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setActiveView(v)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                activeView === v
                  ? 'bg-indigo-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {v === 'results'
                ? '📋 Results'
                : v === 'enter'
                ? '✍️ Enter Marks'
                : '🎯 KJSEA & Senior Readiness'}
            </button>
          ))}
        </div>
      </div>

      {/* Results View */}
      {activeView === 'results' && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex flex-col md:flex-row flex-wrap gap-3 mb-5">
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as 'All' | SchoolLevel)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Levels</option>
              <option value="Junior School">Junior School (G7–9)</option>
              <option value="Senior School">Senior School (G10–12)</option>
            </select>
            <select
              value={filterStudent}
              onChange={(e) => setFilterStudent(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Learners</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.grade})
                </option>
              ))}
            </select>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Learning Areas</option>
              {ALL_SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              value={filterExamType}
              onChange={(e) => setFilterExamType(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Assessments</option>
              {ASSESSMENT_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <button
              onClick={handleExportCSV}
              className="md:ml-auto bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
            >
              ⬇️ Export CSV
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Learning Area</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Assessment</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Level & Grade</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Score</th>
                  <th className="text-left p-3 font-semibold text-slate-700">CBC Level</th>
                  {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Edit</th>}
                </tr>
              </thead>
              <tbody>
                {filteredExams.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-500">
                      No assessment records found.
                    </td>
                  </tr>
                ) : (
                  filteredExams.map((e) => {
                    const meta = CBC_META[e.competency];
                    return (
                      <tr key={e.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="p-3 font-medium text-slate-900">{e.studentName}</td>
                        <td className="p-3 text-slate-600">{e.subject}</td>
                        <td className="p-3 text-slate-600 text-xs">{e.examType}</td>
                        <td className="p-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full mr-1 ${
                              e.schoolLevel === 'Junior School'
                                ? 'bg-teal-100 text-teal-700'
                                : 'bg-indigo-100 text-indigo-700'
                            }`}
                          >
                            {e.schoolLevel === 'Junior School' ? 'JSS' : 'SSS'}
                          </span>
                          <span className="text-slate-600">{e.grade}</span>
                        </td>
                        <td className="p-3 font-bold text-slate-900">{e.score}%</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${meta.badge}`} title={meta.full}>
                            {meta.label}
                          </span>
                        </td>
                        {canEdit && (
                          <td className="p-3">
                            {showEdit === e.id ? (
                              <div className="flex gap-2 items-center">
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={editScore}
                                  onChange={(ev) => setEditScore(Number(ev.target.value))}
                                  className="w-16 px-2 py-1 border border-slate-300 rounded text-sm"
                                />
                                <button onClick={() => handleSaveEdit(e.id)} className="text-xs bg-green-600 text-white px-2 py-1 rounded font-semibold">
                                  Save
                                </button>
                                <button onClick={() => setShowEdit(null)} className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded font-semibold">
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setShowEdit(e.id);
                                  setEditScore(e.score);
                                }}
                                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-lg font-semibold transition"
                              >
                                Edit
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Competency chart + Learning Area averages */}
          {filteredExams.length > 0 && (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <h3 className="font-bold text-base text-slate-900 mb-2">📈 CBC Competency Distribution</h3>
                <CompetencyBarChart data={competencyDist} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-4">📊 Learning Area Averages</h3>
                <div className="space-y-3">
                  {subjectAvgs
                    .sort((a, b) => b.avg - a.avg)
                    .map((item) => (
                      <div key={item.subject}>
                        <div className="flex justify-between mb-1 items-center">
                          <span className="text-sm font-medium text-slate-700">{item.subject}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-indigo-700">{item.avg}%</span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${CBC_META[item.competency].badge}`}>
                              {item.competency}
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2.5">
                          <div className={`${CBC_META[item.competency].bar} h-2.5 rounded-full`} style={{ width: `${item.avg}%` }}></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Enter Marks View */}
      {activeView === 'enter' && canEdit && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-xl font-bold text-slate-900 mb-5">✍️ Record CBC Assessment Score</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Learner *</label>
              <select
                required
                value={form.studentId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  const nextStudent = students.find((s) => s.id === nextId);
                  const nextSubj =
                    nextStudent?.level === 'Junior School' ? JSS_SUBJECTS[0] : SENIOR_COMPULSORY_SUBJECTS[0];
                  const nextType: AssessmentType =
                    nextStudent?.grade === 'Grade 9'
                      ? 'KJSEA Mock'
                      : nextStudent?.grade === 'Grade 12'
                      ? 'Senior School Assessment'
                      : 'Formative SBA';
                  setForm({ ...form, studentId: nextId, subject: nextSubj, examType: nextType });
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.grade} — {s.level === 'Junior School' ? 'JSS' : 'SSS'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Learning Area / Subject *{' '}
                {selectedStudent && (
                  <span className="text-xs font-normal text-slate-500">({selectedStudent.level})</span>
                )}
              </label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {availableSubjects.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Assessment Type *</label>
              <select
                value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value as AssessmentType })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {ASSESSMENT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Term</label>
              <select
                value={form.term}
                onChange={(e) => setForm({ ...form, term: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TERMS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Score (0–100) *</label>
              <input
                required
                type="number"
                min={0}
                max={100}
                value={form.score}
                onChange={(e) => setForm({ ...form, score: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">CBC Performance Level:</span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${CBC_META[predictedCompetency].badge}`}>
                  {CBC_META[predictedCompetency].label} — {CBC_META[predictedCompetency].full}
                </span>
              </div>
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="w-full bg-indigo-700 text-white py-3 rounded-xl font-bold hover:bg-indigo-800 transition">
                Record CBC Assessment
              </button>
            </div>
          </form>
        </div>
      )}

      {activeView === 'enter' && !canEdit && (
        <div className="bg-white rounded-2xl shadow-md p-8 text-center">
          <p className="text-slate-500 text-lg">🔒 Only teachers and admins can record assessment scores.</p>
        </div>
      )}

      {/* Readiness View (Grade 9 KJSEA + Grade 12 Senior School) */}
      {activeView === 'readiness' && (
        <div className="space-y-6">
          {/* Grade 9 KJSEA Readiness */}
          <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-teal-500">
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-wide text-teal-700 bg-teal-100 px-2.5 py-1 rounded-full">
                Junior School Exit Assessment
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">
                Grade 9 KJSEA Readiness ({g9Readiness.cohortCount} learners)
              </h3>
              <p className="text-slate-500 text-sm">
                Kenya Junior School Education Assessment competency distribution for Senior School pathway placement.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(['EE', 'ME', 'AE', 'BE'] as CBCCompetency[]).map((code) => {
                const meta = CBC_META[code];
                return (
                  <div key={code} className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${meta.badge}`}>{meta.label}</span>
                    <p className="text-4xl font-bold text-slate-900 mt-3">{g9Readiness.counts[code]}</p>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{meta.full}</p>
                    <p className="text-[11px] text-slate-400">{meta.range}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grade 12 Senior School Readiness */}
          <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-indigo-600">
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-full">
                Senior School Exit Assessment
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">
                Grade 12 Readiness ({g12Readiness.cohortCount} learners)
              </h3>
              <p className="text-slate-500 text-sm">
                Projected CBC competency levels across Senior School pathways.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {(['EE', 'ME', 'AE', 'BE'] as CBCCompetency[]).map((code) => {
                const meta = CBC_META[code];
                return (
                  <div key={code} className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${meta.badge}`}>{meta.label}</span>
                    <p className="text-4xl font-bold text-slate-900 mt-3">{g12Readiness.counts[code]}</p>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{meta.full}</p>
                    <p className="text-[11px] text-slate-400">{meta.range}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PATHWAYS.map((p) => {
                const meta = PATHWAY_META[p];
                const count = grade12Students.filter((s) => s.pathway === p).length;
                return (
                  <div key={p} className={`rounded-xl border ${meta.border} ${meta.cardBg} p-4`}>
                    <p className="font-bold text-slate-900">{meta.icon} {p}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{count} candidates</p>
                    <p className="text-xs text-slate-600 mt-1">Grade 12 exit cohort</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
