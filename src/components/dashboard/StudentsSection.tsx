'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  Student,
  GradeLevel,
  Stream,
  Pathway,
  SchoolLevel,
  ALL_GRADES,
  JUNIOR_GRADES,
  SENIOR_GRADES,
  STREAMS,
  PATHWAYS,
  PATHWAY_META,
  PATHWAY_TRACKS,
  getSchoolLevel,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';
import { downloadCSV, parseCSV } from '@/lib/csv';

const emptyForm = {
  name: '',
  admission: '',
  assessmentNo: '',
  grade: 'Grade 7' as GradeLevel,
  stream: 'North' as Stream,
  pathway: '' as Pathway | '',
  pathwayTrack: '',
  feeBalance: 0,
  status: 'Active' as Student['status'],
  guardian: '',
  phone: '',
};

export default function StudentsSection() {
  const { user } = useAuthStore();
  const { students, addStudent, importStudents, updateStudent, promoteStudent, promoteAll } = useSchoolStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showPromoteAll, setShowPromoteAll] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importRows, setImportRows] = useState<Omit<Student, 'id' | 'level'>[]>([]);
  const [importError, setImportError] = useState('');
  const [promoteGrade, setPromoteGrade] = useState<GradeLevel>('Grade 7');
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterLevel, setFilterLevel] = useState<'All' | SchoolLevel>('All');
  const [filterGrade, setFilterGrade] = useState('All');
  const [filterPathway, setFilterPathway] = useState('All');
  const [toast, setToast] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const canEdit = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'teacher';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const filtered = students.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.admission.toLowerCase().includes(search.toLowerCase()) ||
      (s.assessmentNo || '').toLowerCase().includes(search.toLowerCase());
    const matchLevel = filterLevel === 'All' || s.level === filterLevel;
    const matchGrade = filterGrade === 'All' || s.grade === filterGrade;
    const matchPathway = filterPathway === 'All' || s.pathway === filterPathway;
    return matchSearch && matchLevel && matchGrade && matchPathway;
  });

  const counts = ALL_GRADES.reduce((acc, g) => {
    acc[g] = students.filter((s) => s.grade === g).length;
    return acc;
  }, {} as Record<string, number>);

  const selectedLevel = getSchoolLevel(form.grade);
  const showPathwayInput = selectedLevel === 'Senior School' || form.grade === 'Grade 9';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenPathway = form.pathway ? (form.pathway as Pathway) : undefined;
    const finalPathway = selectedLevel === 'Senior School' ? chosenPathway || 'STEM' : chosenPathway;
    const finalTrack =
      finalPathway ? form.pathwayTrack || PATHWAY_TRACKS[finalPathway][0] : undefined;
    const prefix = selectedLevel === 'Junior School' ? 'JSS2026' : 'SSS2026';

    if (editingId) {
      updateStudent(editingId, {
        name: form.name,
        admission: form.admission,
        assessmentNo: form.assessmentNo || undefined,
        grade: form.grade,
        stream: form.stream,
        pathway: finalPathway,
        pathwayTrack: finalTrack,
        feeBalance: form.feeBalance,
        status: form.status,
        guardian: form.guardian,
        phone: form.phone,
      });
      showToast(`✅ ${form.name}'s record updated.`);
      setEditingId(null);
    } else {
      const admission = form.admission || `${prefix}/${String(students.length + 1).padStart(3, '0')}`;
      addStudent({
        name: form.name,
        admission,
        assessmentNo: form.assessmentNo || undefined,
        grade: form.grade,
        stream: form.stream,
        pathway: finalPathway,
        pathwayTrack: finalTrack,
        feeBalance: form.feeBalance,
        status: form.status,
        guardian: form.guardian,
        phone: form.phone,
      });
      showToast(`✅ ${form.name} admitted to ${form.grade} (${selectedLevel})!`);
    }
    setForm(emptyForm);
    setShowAdd(false);
  };

  const handleEdit = (s: Student) => {
    setForm({
      name: s.name,
      admission: s.admission,
      assessmentNo: s.assessmentNo || '',
      grade: s.grade,
      stream: s.stream,
      pathway: s.pathway || '',
      pathwayTrack: s.pathwayTrack || '',
      feeBalance: s.feeBalance,
      status: s.status,
      guardian: s.guardian,
      phone: s.phone,
    });
    setEditingId(s.id);
    setShowAdd(true);
  };

  const handlePromote = (id: string) => {
    const msg = promoteStudent(id);
    showToast(`🎓 ${msg}`);
  };

  const handlePromoteAll = () => {
    const count = promoteAll(promoteGrade);
    const nextGrade = ALL_GRADES[ALL_GRADES.indexOf(promoteGrade) + 1];
    const transitionNote =
      promoteGrade === 'Grade 9' ? ' (transitioned to Senior School!)' : '';
    showToast(`🎓 ${count} learners promoted from ${promoteGrade} to ${nextGrade}${transitionNote}`);
    setShowPromoteAll(false);
  };

  const handleExportCSV = () => {
    downloadCSV(
      'cbc-learners.csv',
      ['Name', 'Admission', 'AssessmentNo', 'Grade', 'Level', 'Stream', 'Pathway', 'PathwayTrack', 'FeeBalance', 'Status', 'Guardian', 'Phone'],
      filtered.map((s) => [
        s.name, s.admission, s.assessmentNo || '', s.grade, s.level, s.stream,
        s.pathway || '', s.pathwayTrack || '', s.feeBalance, s.status, s.guardian, s.phone,
      ])
    );
    showToast(`⬇️ Exported ${filtered.length} learner(s) to CSV`);
  };

  const handleDownloadTemplate = () => {
    downloadCSV(
      'learner-import-template.csv',
      ['Name', 'Admission', 'AssessmentNo', 'Grade', 'Stream', 'Pathway', 'FeeBalance', 'Guardian', 'Phone'],
      [
        ['Amani Mwangi', 'JSS2026/099', 'KEMIS-07-00991', 'Grade 7', 'North', '', '0', 'Jane Mwangi', '0722-999001'],
        ['Victor Kiprop', 'SSS2026/098', 'KNEC-10-00988', 'Grade 10', 'East', 'STEM', '5000', 'Paul Kiprop', '0733-888002'],
      ]
    );
  };

  const handleCSVFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const { rows } = parseCSV(text);
        if (rows.length === 0) {
          setImportError('No learner rows found in the uploaded CSV.');
          setImportRows([]);
          return;
        }
        const parsed: Omit<Student, 'id' | 'level'>[] = rows
          .filter((r) => (r.Name || r.name || '').trim().length > 0)
          .map((r, i) => {
            const rawGrade = (r.Grade || r.grade || 'Grade 7').trim();
            const grade: GradeLevel = ALL_GRADES.includes(rawGrade as GradeLevel) ? (rawGrade as GradeLevel) : 'Grade 7';
            const level = getSchoolLevel(grade);
            const rawStream = (r.Stream || r.stream || 'North').trim();
            const stream: Stream = STREAMS.includes(rawStream as Stream) ? (rawStream as Stream) : 'North';
            const rawPathway = (r.Pathway || r.pathway || '').trim();
            const pathway = PATHWAYS.includes(rawPathway as Pathway)
              ? (rawPathway as Pathway)
              : level === 'Senior School'
              ? 'STEM'
              : undefined;
            const prefix = level === 'Junior School' ? 'JSS2026' : 'SSS2026';
            const feeBalance = Math.max(0, Number(r.FeeBalance || r.feeBalance || 0) || 0);
            return {
              name: (r.Name || r.name).trim(),
              admission: (r.Admission || r.admission || `${prefix}/${String(students.length + i + 1).padStart(3, '0')}`).trim(),
              assessmentNo: (r.AssessmentNo || r.assessmentNo || '').trim() || undefined,
              grade,
              stream,
              pathway,
              pathwayTrack: pathway ? PATHWAY_TRACKS[pathway][0] : undefined,
              feeBalance,
              status: feeBalance > 0 ? 'Pending Fees' : 'Active',
              guardian: (r.Guardian || r.guardian || '').trim(),
              phone: (r.Phone || r.phone || '').trim(),
            };
          });
        if (parsed.length === 0) {
          setImportError('CSV must include a "Name" column with at least one learner.');
          setImportRows([]);
          return;
        }
        setImportRows(parsed);
      } catch {
        setImportError('Could not parse CSV file. Please check the template format.');
        setImportRows([]);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (importRows.length === 0) return;
    const count = importStudents(importRows);
    showToast(`✅ Imported ${count} learner(s) successfully!`);
    setImportRows([]);
    setImportError('');
    setShowImport(false);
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
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Learner Records (CBC)</h2>
            <p className="text-slate-600 mt-1">
              Manage Junior School (Grades 7–9) & Senior School (Grades 10–12) admissions, pathways, and guardians.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={handleExportCSV}
              className="bg-slate-100 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-slate-200 transition"
            >
              ⬇️ Export CSV
            </button>
            {canEdit && (
              <>
                <button
                  onClick={() => {
                    setImportRows([]);
                    setImportError('');
                    setShowImport(true);
                  }}
                  className="bg-teal-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-teal-700 transition"
                >
                  ⬆️ Import CSV
                </button>
                <button
                  onClick={() => {
                    setShowAdd(true);
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-800 transition"
                >
                  + New Admission
                </button>
                <button
                  onClick={() => setShowPromoteAll(true)}
                  className="bg-green-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-green-700 transition"
                >
                  🎓 Promote Grade
                </button>
              </>
            )}
          </div>
        </div>

        {/* Grade Cards Grouped by School Level */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="bg-teal-50/60 border border-teal-200 rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-teal-700 mb-3">
              🎒 Junior School (JSS — Grades 7–9)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {JUNIOR_GRADES.map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setFilterGrade(filterGrade === g ? 'All' : g);
                    setFilterLevel('All');
                  }}
                  className={`rounded-xl p-3 border-2 transition text-left ${
                    filterGrade === g
                      ? 'border-teal-600 bg-white shadow-sm'
                      : 'border-teal-100 bg-white/80 hover:border-teal-300'
                  }`}
                >
                  <p className="font-bold text-slate-900 text-sm">{g}</p>
                  <p className="text-2xl font-bold text-teal-700 mt-1">{counts[g] || 0}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-700 mb-3">
              🎓 Senior School (SSS — Grades 10–12)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SENIOR_GRADES.map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setFilterGrade(filterGrade === g ? 'All' : g);
                    setFilterLevel('All');
                  }}
                  className={`rounded-xl p-3 border-2 transition text-left ${
                    filterGrade === g
                      ? 'border-indigo-600 bg-white shadow-sm'
                      : 'border-indigo-100 bg-white/80 hover:border-indigo-300'
                  }`}
                >
                  <p className="font-bold text-slate-900 text-sm">{g}</p>
                  <p className="text-2xl font-bold text-indigo-700 mt-1">{counts[g] || 0}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Search by name, admission no., or KEMIS/KNEC assessment no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={filterLevel}
            onChange={(e) => {
              setFilterLevel(e.target.value as 'All' | SchoolLevel);
              setFilterGrade('All');
            }}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="All">All Levels</option>
            <option value="Junior School">Junior School (G7–9)</option>
            <option value="Senior School">Senior School (G10–12)</option>
          </select>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="All">All Grades</option>
            {ALL_GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <select
            value={filterPathway}
            onChange={(e) => setFilterPathway(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="All">All Pathways</option>
            {PATHWAYS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                <th className="text-left p-3 font-semibold text-slate-700">Adm / Assessment No.</th>
                <th className="text-left p-3 font-semibold text-slate-700">Level & Grade</th>
                <th className="text-left p-3 font-semibold text-slate-700">Pathway</th>
                <th className="text-left p-3 font-semibold text-slate-700">Fee Balance</th>
                <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No learners found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                    <td className="p-3 font-medium text-slate-900">{s.name}</td>
                    <td className="p-3">
                      <p className="text-slate-700">{s.admission}</p>
                      {s.assessmentNo && <p className="text-xs text-slate-400">{s.assessmentNo}</p>}
                    </td>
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
                      <span className="text-slate-700">{s.grade} {s.stream}</span>
                    </td>
                    <td className="p-3">
                      {s.pathway ? (
                        <div>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${PATHWAY_META[s.pathway].badge}`}>
                            {s.pathway}
                          </span>
                          {s.pathwayTrack && <p className="text-xs text-slate-500 mt-0.5">{s.pathwayTrack}</p>}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Core JSS</span>
                      )}
                    </td>
                    <td className="p-3 font-semibold text-slate-900">
                      {s.feeBalance === 0 ? <span className="text-green-600">Paid ✓</span> : `KES ${s.feeBalance.toLocaleString()}`}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(s.status)}`}>{s.status}</span>
                    </td>
                    {canEdit && (
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(s)}
                            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-lg font-semibold transition"
                          >
                            Edit
                          </button>
                          {s.grade !== 'Grade 12' && (
                            <button
                              onClick={() => handlePromote(s.id)}
                              className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-2 py-1 rounded-lg font-semibold transition"
                            >
                              {s.grade === 'Grade 9' ? 'To Senior' : 'Promote'}
                            </button>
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
        <p className="text-xs text-slate-500 mt-2">
          Showing {filtered.length} of {students.length} learners
        </p>
      </div>

      {/* Add/Edit Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-900">
                {editingId ? 'Edit Learner' : '+ New CBC Admission'}
              </h3>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-700 text-2xl">
                ×
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Admission No.</label>
                  <input
                    value={form.admission}
                    onChange={(e) => setForm({ ...form, admission: e.target.value })}
                    placeholder="Auto-generated"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Assessment No. (KNEC/KEMIS)</label>
                  <input
                    value={form.assessmentNo}
                    onChange={(e) => setForm({ ...form, assessmentNo: e.target.value })}
                    placeholder="e.g. KJSEA-09-00201"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Grade</label>
                  <select
                    value={form.grade}
                    onChange={(e) => {
                      const nextGrade = e.target.value as GradeLevel;
                      const nextLevel = getSchoolLevel(nextGrade);
                      setForm({
                        ...form,
                        grade: nextGrade,
                        pathway: nextLevel === 'Senior School' ? form.pathway || 'STEM' : form.grade === 'Grade 9' ? form.pathway : '',
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <optgroup label="Junior School (JSS)">
                      {JUNIOR_GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Senior School (SSS)">
                      {SENIOR_GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Stream</label>
                  <select
                    value={form.stream}
                    onChange={(e) => setForm({ ...form, stream: e.target.value as Stream })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {STREAMS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {showPathwayInput && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">
                        {form.grade === 'Grade 9' ? 'Preferred Pathway' : 'Senior School Pathway *'}
                      </label>
                      <select
                        value={form.pathway}
                        onChange={(e) => {
                          const p = e.target.value as Pathway | '';
                          setForm({
                            ...form,
                            pathway: p,
                            pathwayTrack: p ? PATHWAY_TRACKS[p][0] : '',
                          });
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {form.grade === 'Grade 9' && <option value="">Undecided</option>}
                        {PATHWAYS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Pathway Track</label>
                      <select
                        disabled={!form.pathway}
                        value={form.pathwayTrack}
                        onChange={(e) => setForm({ ...form, pathwayTrack: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                      >
                        {form.pathway ? (
                          PATHWAY_TRACKS[form.pathway as Pathway].map((track) => (
                            <option key={track} value={track}>{track}</option>
                          ))
                        ) : (
                          <option value="">Select pathway first</option>
                        )}
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Fee Balance (KES)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.feeBalance}
                    onChange={(e) => setForm({ ...form, feeBalance: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Student['status'] })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Active</option>
                    <option>Pending Fees</option>
                    <option>Suspended</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Guardian Name</label>
                  <input
                    value={form.guardian}
                    onChange={(e) => setForm({ ...form, guardian: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Guardian Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="07XX-XXXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-3 rounded-xl font-bold hover:bg-indigo-800 transition">
                  {editingId ? 'Save Changes' : 'Admit Learner'}
                </button>
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-200 transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promote All Modal */}
      {showPromoteAll && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-slate-900 mb-2">🎓 Promote Entire Grade</h3>
            <p className="text-slate-600 text-sm mb-4">
              Select the grade to promote learners to the next CBC level.
            </p>
            <div className="space-y-2 mb-6">
              {ALL_GRADES.slice(0, -1).map((g) => {
                const next = ALL_GRADES[ALL_GRADES.indexOf(g) + 1];
                const isTransition = g === 'Grade 9';
                return (
                  <button
                    key={g}
                    onClick={() => setPromoteGrade(g)}
                    className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold transition ${
                      promoteGrade === g
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{g} → {next}</span>
                      <span className="text-xs font-normal text-slate-500">{counts[g] || 0} learners</span>
                    </div>
                    {isTransition && (
                      <p className="text-xs font-normal text-teal-700 mt-1">
                        Junior School → Senior School transition (assigns pathway tracks)
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-3">
              <button onClick={handlePromoteAll} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition">
                Confirm Promotion
              </button>
              <button onClick={() => setShowPromoteAll(false)} className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-200 transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Bulk CSV Import Modal */}
      {showImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xl font-bold text-slate-900">⬆️ Bulk CSV Learner Import</h3>
              <button onClick={() => setShowImport(false)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Upload a CSV with columns: <span className="font-mono text-xs">Name, Admission, AssessmentNo, Grade, Stream, Pathway, FeeBalance, Guardian, Phone</span>.
            </p>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="mb-4 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-2 rounded-lg transition"
            >
              📄 Download Sample CSV Template
            </button>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleCSVFile}
              className="block w-full text-sm text-slate-600 border border-slate-300 rounded-xl p-2 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-700 file:text-white file:text-xs file:font-semibold hover:file:bg-indigo-800"
            />
            {importError && (
              <p className="mt-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">{importError}</p>
            )}
            {importRows.length > 0 && (
              <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3">
                <p className="text-sm font-bold text-green-800">Ready to import {importRows.length} learner(s)</p>
                <ul className="mt-2 max-h-36 overflow-y-auto text-xs text-green-900 space-y-1">
                  {importRows.slice(0, 6).map((r, i) => (
                    <li key={i}>• {r.name} — {r.grade} {r.stream} ({r.admission})</li>
                  ))}
                  {importRows.length > 6 && <li className="text-green-700">...and {importRows.length - 6} more</li>}
                </ul>
              </div>
            )}
            <div className="flex gap-3 mt-5">
              <button
                disabled={importRows.length === 0}
                onClick={handleConfirmImport}
                className="flex-1 bg-indigo-700 disabled:opacity-40 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-800 transition"
              >
                Import {importRows.length > 0 ? `${importRows.length} Learner(s)` : ''}
              </button>
              <button
                onClick={() => setShowImport(false)}
                className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
