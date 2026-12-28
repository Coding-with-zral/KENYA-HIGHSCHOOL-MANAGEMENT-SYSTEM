'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  PATHWAYS,
  PATHWAY_META,
  PATHWAY_TRACKS,
  JSS_SUBJECTS,
  SENIOR_COMPULSORY_SUBJECTS,
  Pathway,
  CSLProject,
  CBC_META,
  getCBCCompetency,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

const CSL_CATEGORIES: CSLProject['category'][] = [
  'Environmental',
  'Community Health',
  'Civic Education',
  'Digital Literacy',
  'School Improvement',
];

export default function CurriculumSection() {
  const { user } = useAuthStore();
  const {
    students,
    exams,
    cslProjects,
    assignPathway,
    addCSLProject,
    updateCSLStatus,
  } = useSchoolStore();

  const [subView, setSubView] = useState<'pathways' | 'learning-areas' | 'csl'>('pathways');
  const [guideLevel, setGuideLevel] = useState<'Junior School' | 'Senior School'>('Junior School');
  const [filterPlacement, setFilterPlacement] = useState<'All' | 'Grade 9' | 'Senior School'>('All');
  const [showAddCSL, setShowAddCSL] = useState(false);
  const [toast, setToast] = useState('');

  const [cslForm, setCslForm] = useState({
    studentId: students[0]?.id || '',
    title: '',
    category: 'Environmental' as CSLProject['category'],
    hours: 10,
    status: 'In Progress' as CSLProject['status'],
    date: new Date().toISOString().split('T')[0],
  });

  const canEdit = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'teacher';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const juniorStudents = students.filter((s) => s.level === 'Junior School');
  const seniorStudents = students.filter((s) => s.level === 'Senior School');
  const grade9Students = students.filter((s) => s.grade === 'Grade 9');

  const pathwayCounts = PATHWAYS.map((p) => {
    const enrolled = seniorStudents.filter((s) => s.pathway === p).length;
    const preferredG9 = grade9Students.filter((s) => s.pathway === p).length;
    const share = seniorStudents.length > 0 ? Math.round((enrolled / seniorStudents.length) * 100) : 0;
    return { pathway: p, enrolled, preferredG9, share };
  });

  const placementStudents = students.filter((s) => {
    if (filterPlacement === 'Grade 9') return s.grade === 'Grade 9';
    if (filterPlacement === 'Senior School') return s.level === 'Senior School';
    return s.grade === 'Grade 9' || s.level === 'Senior School';
  });

  const totalCSLHours = cslProjects.reduce((sum, p) => sum + p.hours, 0);
  const approvedCSL = cslProjects.filter((p) => p.status === 'Approved').length;

  const getRecommendedPathway = (studentId: string): Pathway => {
    const sExams = exams.filter((e) => e.studentId === studentId);
    if (sExams.length === 0) return 'STEM';
    const scores: Record<Pathway, number[]> = {
      STEM: [],
      'Social Sciences': [],
      'Arts & Sports Science': [],
    };
    sExams.forEach((e) => {
      if (['Mathematics', 'Core Mathematics', 'Integrated Science', 'Pre-Technical Studies', 'Physics', 'Chemistry', 'Biology', 'Computer Studies', 'Agriculture & Nutrition', 'Agriculture', 'Engineering Design'].includes(e.subject)) {
        scores.STEM.push(e.score);
      } else if (['Creative Arts & Sports', 'Fine Arts', 'Music & Dance', 'Theatre & Film', 'Sports Science', 'Physical Education'].includes(e.subject)) {
        scores['Arts & Sports Science'].push(e.score);
      } else {
        scores['Social Sciences'].push(e.score);
      }
    });
    let best: Pathway = 'STEM';
    let bestAvg = -1;
    PATHWAYS.forEach((p) => {
      if (scores[p].length > 0) {
        const avg = scores[p].reduce((a, b) => a + b, 0) / scores[p].length;
        if (avg > bestAvg) {
          bestAvg = avg;
          best = p;
        }
      }
    });
    return best;
  };

  const getStudentAvg = (studentId: string) => {
    const sExams = exams.filter((e) => e.studentId === studentId);
    if (sExams.length === 0) return null;
    return Math.round(sExams.reduce((sum, e) => sum + e.score, 0) / sExams.length);
  };

  const handleAssignPathway = (studentId: string, name: string, pathway: Pathway, track?: string) => {
    assignPathway(studentId, pathway, track || PATHWAY_TRACKS[pathway][0]);
    showToast(`🧭 ${name} placed in ${pathway}${track ? ` (${track})` : ''}`);
  };

  const handleAddCSL = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === cslForm.studentId);
    if (!student) return;
    addCSLProject({
      studentId: student.id,
      studentName: student.name,
      grade: student.grade,
      title: cslForm.title,
      category: cslForm.category,
      hours: Number(cslForm.hours),
      status: cslForm.status,
      date: cslForm.date,
    });
    showToast(`✅ CSL project logged for ${student.name}`);
    setCslForm({ ...cslForm, title: '', hours: 10 });
    setShowAddCSL(false);
  };

  const cslBadge = (status: CSLProject['status']) => {
    if (status === 'Approved') return 'bg-green-100 text-green-700';
    if (status === 'Submitted') return 'bg-blue-100 text-blue-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Header + Sub-nav */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">🧭 CBC Curriculum & Pathways</h2>
            <p className="text-slate-600 mt-1">
              Kenya 2-6-3-3-3 structure — Junior School (Grades 7–9) & Senior School (Grades 10–12)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'pathways', label: '🧭 Pathways & Placement' },
              { id: 'learning-areas', label: '📘 Learning Areas' },
              { id: 'csl', label: '🤝 CSL Projects' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubView(tab.id as typeof subView)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  subView === tab.id
                    ? 'bg-indigo-700 text-white shadow'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Junior vs Senior Overview Banners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wide text-teal-700 bg-teal-100 px-2.5 py-1 rounded-full">
                  Junior School (JSS)
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-2">Grades 7, 8 & 9</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Broad-based curriculum preparing learners for KJSEA & Senior School pathway placement.
                </p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-teal-700">{juniorStudents.length}</p>
                <p className="text-xs text-slate-500">learners</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-teal-800">
              <span className="bg-white border border-teal-200 px-3 py-1 rounded-lg">
                Grade 9 Candidates: {grade9Students.length}
              </span>
              <span className="bg-white border border-teal-200 px-3 py-1 rounded-lg">
                9 Core Learning Areas
              </span>
              <span className="bg-white border border-teal-200 px-3 py-1 rounded-lg">
                Assessment: KJSEA
              </span>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wide text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-full">
                  Senior School (SSS)
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-2">Grades 10, 11 & 12</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Specialized 3-pathway training combining compulsory core subjects, electives & CSL.
                </p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-indigo-700">{seniorStudents.length}</p>
                <p className="text-xs text-slate-500">learners</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-indigo-800">
              <span className="bg-white border border-indigo-200 px-3 py-1 rounded-lg">
                3 Career Pathways
              </span>
              <span className="bg-white border border-indigo-200 px-3 py-1 rounded-lg">
                5 Compulsory + Electives
              </span>
              <span className="bg-white border border-indigo-200 px-3 py-1 rounded-lg">
                Exit: Grade 12 Assessment
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-view 1: Pathways & Placement */}
      {subView === 'pathways' && (
        <div className="space-y-6">
          {/* Pathway Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pathwayCounts.map(({ pathway, enrolled, preferredG9, share }) => {
              const meta = PATHWAY_META[pathway];
              return (
                <div key={pathway} className={`rounded-2xl shadow-md p-6 border ${meta.border} bg-white`}>
                  <div className="flex items-start justify-between">
                    <span className="text-3xl">{meta.icon}</span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${meta.badge}`}>
                      {share}% of Senior School
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mt-3">{pathway}</h3>
                  <p className="text-sm text-slate-600 mt-1">{meta.description}</p>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Senior Enrolled: {enrolled}</span>
                      <span>G9 Preference: {preferredG9}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5">
                      <div className={`${meta.bar} h-2.5 rounded-full transition-all`} style={{ width: `${share}%` }} />
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-bold text-slate-500 uppercase mb-2">Tracks</p>
                    <div className="flex flex-wrap gap-1.5">
                      {PATHWAY_TRACKS[pathway].map((track) => (
                        <span key={track} className={`text-xs px-2.5 py-1 rounded-lg font-medium ${meta.cardBg} text-slate-800 border ${meta.border}`}>
                          {track}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Placement Table */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-5">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Pathway Placement & Grade 9 Transition</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Assign preferred pathways for Grade 9 learners (pre-KJSEA) and manage Senior School (G10–G12) tracks.
                </p>
              </div>
              <div className="md:ml-auto flex gap-2">
                {(['All', 'Grade 9', 'Senior School'] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setFilterPlacement(opt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      filterPlacement === opt
                        ? 'bg-indigo-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {opt === 'All' ? 'G9 & Senior' : opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Grade</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Avg / CBC</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Suggested</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Assigned Pathway</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Track</th>
                  </tr>
                </thead>
                <tbody>
                  {placementStudents.map((s) => {
                    const avg = getStudentAvg(s.id);
                    const cbc = avg !== null ? getCBCCompetency(avg) : null;
                    const recommended = getRecommendedPathway(s.id);
                    const activePathway = s.pathway || 'STEM';
                    return (
                      <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="p-3">
                          <p className="font-medium text-slate-900">{s.name}</p>
                          <p className="text-xs text-slate-500">{s.assessmentNo || s.admission}</p>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.level === 'Junior School' ? 'bg-teal-100 text-teal-700' : 'bg-indigo-100 text-indigo-700'}`}>
                            {s.grade}
                          </span>
                        </td>
                        <td className="p-3">
                          {avg !== null && cbc ? (
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{avg}%</span>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${CBC_META[cbc].badge}`}>
                                {cbc}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs">No scores yet</span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${PATHWAY_META[recommended].badge}`}>
                            {PATHWAY_META[recommended].icon} {recommended}
                          </span>
                        </td>
                        <td className="p-3">
                          {canEdit ? (
                            <select
                              value={s.pathway || ''}
                              onChange={(e) => {
                                if (!e.target.value) return;
                                handleAssignPathway(s.id, s.name, e.target.value as Pathway);
                              }}
                              className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                              {!s.pathway && <option value="">Select pathway...</option>}
                              {PATHWAYS.map((p) => (
                                <option key={p} value={p}>{p}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs font-semibold text-slate-700">{s.pathway || 'Pending'}</span>
                          )}
                        </td>
                        <td className="p-3">
                          {canEdit && s.pathway ? (
                            <select
                              value={s.pathwayTrack || PATHWAY_TRACKS[activePathway][0]}
                              onChange={(e) => handleAssignPathway(s.id, s.name, activePathway, e.target.value)}
                              className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                              {PATHWAY_TRACKS[activePathway].map((track) => (
                                <option key={track} value={track}>{track}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs text-slate-500">{s.pathwayTrack || '—'}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sub-view 2: Learning Areas & Subjects */}
      {subView === 'learning-areas' && (
        <div className="bg-white rounded-2xl shadow-md p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">📘 KICD Learning Areas & Assessment Structure</h3>
              <p className="text-sm text-slate-500 mt-1">
                Compare Junior School core learning areas with Senior School compulsory & pathway electives.
              </p>
            </div>
            <div className="flex gap-2">
              {(['Junior School', 'Senior School'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setGuideLevel(lvl)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    guideLevel === lvl
                      ? lvl === 'Junior School'
                        ? 'bg-teal-600 text-white'
                        : 'bg-indigo-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {guideLevel === 'Junior School' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {JSS_SUBJECTS.map((subj, idx) => (
                  <div key={subj} className="border border-teal-200 bg-teal-50/60 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-teal-700">Core Area {idx + 1}</span>
                      <span className="text-xs bg-white border border-teal-200 text-teal-800 px-2 py-0.5 rounded-full">
                        G7–G9
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 mt-2">{subj}</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Formative SBA + Summative Term Assessment
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <h4 className="font-bold text-slate-900 mb-3">KJSEA Transition Weighting (Grade 9)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="bg-white rounded-lg p-4 border border-slate-200">
                    <p className="text-2xl font-bold text-teal-700">20%</p>
                    <p className="font-semibold text-slate-900 mt-1">KPSEA (Grade 6 Carry-Over)</p>
                    <p className="text-xs text-slate-500 mt-1">Upper primary national baseline</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-slate-200">
                    <p className="text-2xl font-bold text-indigo-700">20%</p>
                    <p className="font-semibold text-slate-900 mt-1">School-Based Assessment (SBA)</p>
                    <p className="text-xs text-slate-500 mt-1">Continuous Grade 7 & 8 formative scores</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-slate-200">
                    <p className="text-2xl font-bold text-blue-700">60%</p>
                    <p className="font-semibold text-slate-900 mt-1">KJSEA Summative (Grade 9)</p>
                    <p className="text-xs text-slate-500 mt-1">National placement into Senior School pathways</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h4 className="font-bold text-slate-900 mb-3">Compulsory Core Subjects (All Senior School Learners)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {SENIOR_COMPULSORY_SUBJECTS.map((subj) => (
                    <div key={subj} className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                      <span className="text-xs font-bold text-indigo-700">Compulsory</span>
                      <p className="font-bold text-slate-900 mt-1 text-sm">{subj}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PATHWAYS.map((p) => {
                  const meta = PATHWAY_META[p];
                  return (
                    <div key={p} className={`rounded-xl border ${meta.border} ${meta.cardBg} p-5`}>
                      <h4 className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{meta.icon}</span> {p} Electives
                      </h4>
                      <ul className="mt-3 space-y-2 text-sm text-slate-700">
                        {meta.subjects.map((subj) => (
                          <li key={subj} className="bg-white rounded-lg px-3 py-2 border border-slate-200 font-medium">
                            {subj}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-view 3: Community Service Learning (CSL) Projects */}
      {subView === 'csl' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-indigo-700">
              <p className="text-sm font-semibold text-slate-500">Total CSL Projects</p>
              <p className="text-4xl font-bold text-slate-900 mt-2">{cslProjects.length}</p>
              <p className="text-xs text-slate-500 mt-1">Junior & Senior School</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-teal-600">
              <p className="text-sm font-semibold text-slate-500">Logged Service Hours</p>
              <p className="text-4xl font-bold text-teal-700 mt-2">{totalCSLHours}</p>
              <p className="text-xs text-slate-500 mt-1">Community impact recorded</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-green-600">
              <p className="text-sm font-semibold text-slate-500">Approved Portfolios</p>
              <p className="text-4xl font-bold text-green-700 mt-2">{approvedCSL}</p>
              <p className="text-xs text-slate-500 mt-1">Verified by faculty</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">🤝 Community Service Learning (CSL) Register</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Mandatory CBC practical projects connecting classroom learning to community impact.
                </p>
              </div>
              {canEdit && (
                <button
                  onClick={() => setShowAddCSL(true)}
                  className="bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-indigo-800 transition text-sm"
                >
                  + Log CSL Project
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Grade / Level</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Project Title</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Category</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Hours</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                    {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Update</th>}
                  </tr>
                </thead>
                <tbody>
                  {cslProjects.map((proj) => (
                    <tr key={proj.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="p-3 font-medium text-slate-900">{proj.studentName}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${proj.level === 'Junior School' ? 'bg-teal-100 text-teal-700' : 'bg-indigo-100 text-indigo-700'}`}>
                          {proj.grade}
                        </span>
                      </td>
                      <td className="p-3 text-slate-700 font-medium">{proj.title}</td>
                      <td className="p-3 text-slate-600 text-xs">{proj.category}</td>
                      <td className="p-3 font-bold text-slate-900">{proj.hours}h</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${cslBadge(proj.status)}`}>
                          {proj.status}
                        </span>
                      </td>
                      {canEdit && (
                        <td className="p-3">
                          <select
                            value={proj.status}
                            onChange={(e) => {
                              updateCSLStatus(proj.id, e.target.value as CSLProject['status']);
                              showToast(`✅ ${proj.studentName}'s CSL status set to ${e.target.value}`);
                            }}
                            className="text-xs px-2 py-1 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                            <option>In Progress</option>
                            <option>Submitted</option>
                            <option>Approved</option>
                          </select>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add CSL Modal */}
      {showAddCSL && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-900 mb-4">🤝 Log CSL Project</h3>
            <form onSubmit={handleAddCSL} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Learner *</label>
                <select
                  required
                  value={cslForm.studentId}
                  onChange={(e) => setCslForm({ ...cslForm, studentId: e.target.value })}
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
                <label className="block text-sm font-semibold text-slate-700 mb-1">Project Title *</label>
                <input
                  required
                  placeholder="e.g. Clean Water Filtration Awareness"
                  value={cslForm.title}
                  onChange={(e) => setCslForm({ ...cslForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={cslForm.category}
                    onChange={(e) => setCslForm({ ...cslForm, category: e.target.value as CSLProject['category'] })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {CSL_CATEGORIES.map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Hours</label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={200}
                    value={cslForm.hours}
                    onChange={(e) => setCslForm({ ...cslForm, hours: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={cslForm.status}
                    onChange={(e) => setCslForm({ ...cslForm, status: e.target.value as CSLProject['status'] })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>In Progress</option>
                    <option>Submitted</option>
                    <option>Approved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={cslForm.date}
                    onChange={(e) => setCslForm({ ...cslForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-800 transition">
                  Save Project
                </button>
                <button type="button" onClick={() => setShowAddCSL(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
