'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  CBC_META,
  getCBCCompetency,
  PATHWAY_META,
} from '@/store/schoolStore';

const TERMS = ['All Terms', 'Term 1 2026', 'Term 2 2026', 'Term 3 2026'];

interface ReportCardsSectionProps {
  lockedStudentId?: string;
}

export default function ReportCardsSection({ lockedStudentId }: ReportCardsSectionProps) {
  const { students, exams, attendance, cslProjects, payments, schoolProfile, welfareRecords, clubs } = useSchoolStore();
  const [selectedStudentId, setSelectedStudentId] = useState(
    lockedStudentId || students[0]?.id || ''
  );
  const [selectedTerm, setSelectedTerm] = useState('Term 2 2026');

  const activeId = lockedStudentId || selectedStudentId;
  const student = students.find((s) => s.id === activeId);

  if (!student) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-8 text-center text-slate-500">
        No learner record found to generate a report card.
      </div>
    );
  }

  const studentExams = exams.filter(
    (e) => e.studentId === student.id && (selectedTerm === 'All Terms' || e.term === selectedTerm)
  );
  const avgScore =
    studentExams.length > 0
      ? Math.round(studentExams.reduce((sum, e) => sum + e.score, 0) / studentExams.length)
      : 0;
  const overallCompetency = getCBCCompetency(avgScore);
  const overallMeta = CBC_META[overallCompetency];

  const studentAttendance = attendance.filter((a) => a.studentId === student.id);
  const presentCount = studentAttendance.filter((a) => a.status === 'Present').length;
  const lateCount = studentAttendance.filter((a) => a.status === 'Late').length;
  const absentCount = studentAttendance.filter((a) => a.status === 'Absent').length;
  const attRate =
    studentAttendance.length > 0 ? Math.round((presentCount / studentAttendance.length) * 100) : 100;

  const studentCSL = cslProjects.filter((c) => c.studentId === student.id);
  const totalCSLHours = studentCSL.reduce((sum, c) => sum + c.hours, 0);

  const studentPaid = payments
    .filter((p) => p.studentId === student.id)
    .reduce((sum, p) => sum + p.amount, 0);

  const studentWelfare = welfareRecords.filter((w) => w.studentId === student.id);
  const netPoints = studentWelfare.reduce((sum, w) => sum + w.points, 0);
  const studentClubs = clubs.filter((c) => c.memberIds.includes(student.id));

  const getRemark = (code: string) => {
    if (code === 'EE') return 'Consistently demonstrates exceptional mastery & creativity.';
    if (code === 'ME') return 'Good steady progress; meets expected CBC competency standards.';
    if (code === 'AE') return 'Developing well; targeted practice recommended in key strands.';
    return 'Needs additional remedial support and guided mentorship.';
  };

  return (
    <div className="space-y-6">
      {/* Controls bar */}
      <div className="no-print bg-white rounded-2xl shadow-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">📄 CBC Report Card & Portfolio</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Official Junior & Senior School competency report ready to print or save as PDF.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {!lockedStudentId && (
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.grade})
                </option>
              ))}
            </select>
          )}
          <select
            value={selectedTerm}
            onChange={(e) => setSelectedTerm(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {TERMS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <button
            onClick={() => window.print()}
            className="bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-indigo-800 transition shadow"
          >
            🖨️ Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="print-area bg-white rounded-2xl shadow-md border border-slate-200 p-6 md:p-10 max-w-4xl mx-auto space-y-8">
        {/* Letterhead */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-indigo-700 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-700 text-white flex items-center justify-center text-3xl font-bold shrink-0">
              {schoolProfile.logoEmoji}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 uppercase tracking-tight">
                {schoolProfile.name}
              </h1>
              <p className="text-sm font-semibold text-indigo-700">
                {schoolProfile.motto}
              </p>
              <p className="text-xs text-slate-500">
                {schoolProfile.location} • CBC 2-6-3-3-3 Report & Portfolio
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-900 text-sm">{selectedTerm}</p>
            <p>Issued: {new Date().toLocaleDateString('en-KE')}</p>
            <p className="uppercase font-semibold text-teal-700">{student.level}</p>
          </div>
        </div>

        {/* Learner Details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200 text-sm">
          <div>
            <p className="text-xs text-slate-500 font-semibold">Learner Name</p>
            <p className="font-bold text-slate-900 mt-0.5">{student.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Admission / Assessment No.</p>
            <p className="font-bold text-slate-900 mt-0.5">{student.admission}</p>
            {student.assessmentNo && <p className="text-[11px] text-slate-500">{student.assessmentNo}</p>}
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Grade & Stream</p>
            <p className="font-bold text-slate-900 mt-0.5">{student.grade} {student.stream}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">
              {student.level === 'Senior School' ? 'Pathway & Track' : 'Preferred Pathway'}
            </p>
            {student.pathway ? (
              <div className="mt-0.5">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${PATHWAY_META[student.pathway].badge}`}>
                  {student.pathway}
                </span>
                {student.pathwayTrack && <p className="text-[11px] text-slate-500 mt-0.5">{student.pathwayTrack}</p>}
              </div>
            ) : (
              <p className="font-semibold text-slate-600 mt-0.5">Core JSS</p>
            )}
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="border border-slate-200 rounded-xl p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">Overall Mean</p>
            <p className="text-3xl font-extrabold text-indigo-700 mt-1">{studentExams.length ? `${avgScore}%` : '—'}</p>
          </div>
          <div className="border border-slate-200 rounded-xl p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">CBC Performance</p>
            <p className="mt-2">
              {studentExams.length ? (
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${overallMeta.badge}`}>
                  {overallMeta.label}
                </span>
              ) : (
                <span className="text-slate-400 text-sm">Pending</span>
              )}
            </p>
          </div>
          <div className="border border-slate-200 rounded-xl p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">Attendance Rate</p>
            <p className="text-3xl font-extrabold text-teal-700 mt-1">{attRate}%</p>
          </div>
          <div className="border border-slate-200 rounded-xl p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">CSL Hours</p>
            <p className="text-3xl font-extrabold text-emerald-700 mt-1">{totalCSLHours}h</p>
          </div>
        </div>

        {/* Assessment Table */}
        <div>
          <h3 className="font-bold text-slate-900 mb-3 text-base">Academic Competency Breakdown</h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="text-left p-3 font-semibold text-slate-700">Learning Area / Subject</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Assessment Type</th>
                  <th className="text-center p-3 font-semibold text-slate-700">Score</th>
                  <th className="text-center p-3 font-semibold text-slate-700">CBC Level</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Remark</th>
                </tr>
              </thead>
              <tbody>
                {studentExams.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      No assessment scores recorded for {selectedTerm}.
                    </td>
                  </tr>
                ) : (
                  studentExams.map((e) => {
                    const meta = CBC_META[e.competency];
                    return (
                      <tr key={e.id} className="border-t border-slate-200">
                        <td className="p-3 font-semibold text-slate-900">{e.subject}</td>
                        <td className="p-3 text-xs text-slate-600">{e.examType}</td>
                        <td className="p-3 text-center font-bold text-slate-900">{e.score}%</td>
                        <td className="p-3 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${meta.badge}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="p-3 text-xs text-slate-600">{getRemark(e.competency)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-3 mt-3 text-[11px] text-slate-600">
            {(['EE', 'ME', 'AE', 'BE'] as const).map((code) => (
              <span key={code} className="flex items-center gap-1">
                <span className={`px-1.5 py-0.5 rounded font-bold ${CBC_META[code].badge}`}>{code}</span>
                <span>{CBC_META[code].full} ({CBC_META[code].range})</span>
              </span>
            ))}
          </div>
        </div>

        {/* CSL & Attendance & Fees */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-xl p-4">
            <h4 className="font-bold text-slate-900 text-sm mb-2">🤝 Community Service Learning (CSL) Portfolio</h4>
            {studentCSL.length === 0 ? (
              <p className="text-xs text-slate-500">No CSL projects logged yet.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {studentCSL.map((c) => (
                  <li key={c.id} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                    <div>
                      <p className="font-semibold text-slate-900">{c.title}</p>
                      <p className="text-slate-500">{c.category} • {c.hours} hrs</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">
                      {c.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">✅ Attendance Summary</h4>
              <p className="text-slate-600">
                Present: <strong>{presentCount}</strong> • Late: <strong>{lateCount}</strong> • Absent: <strong>{absentCount}</strong>
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">💰 Fee Statement Snapshot (Paybill {schoolProfile.paybill})</h4>
              <div className="flex justify-between text-slate-600">
                <span>Total Paid:</span>
                <span className="font-bold text-green-700">KES {studentPaid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 mt-1">
                <span>Current Balance:</span>
                <span className={`font-bold ${student.feeBalance === 0 ? 'text-green-700' : 'text-red-600'}`}>
                  {student.feeBalance === 0 ? 'Cleared ✓' : `KES ${student.feeBalance.toLocaleString()}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Conduct, Welfare & Co-Curricular Clubs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-slate-900 text-sm">🛡️ Conduct & Merit Summary</h4>
              <span className={`px-2 py-0.5 rounded-full font-bold ${netPoints >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {netPoints >= 0 ? `+${netPoints}` : netPoints} pts
              </span>
            </div>
            {studentWelfare.length === 0 ? (
              <p className="text-slate-500">No conduct or merit entries recorded.</p>
            ) : (
              <ul className="space-y-1.5">
                {studentWelfare.slice(0, 3).map((w) => (
                  <li key={w.id} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                    <span className="font-semibold text-slate-800">{w.title} ({w.type})</span>
                    <span className={w.points >= 0 ? 'text-green-700 font-bold' : 'text-red-600 font-bold'}>
                      {w.points >= 0 ? `+${w.points}` : w.points}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border border-slate-200 rounded-xl p-4">
            <h4 className="font-bold text-slate-900 text-sm mb-2">🏆 Clubs & Sports Participation</h4>
            {studentClubs.length === 0 ? (
              <p className="text-slate-500">No clubs or sports assigned yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {studentClubs.map((c) => (
                  <span key={c.id} className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                    {c.name} ({c.category})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Remarks & Signatures */}
        <div className="border-t border-slate-200 pt-5 space-y-4">
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm">
            <p className="font-bold text-indigo-900 mb-1">Class Teacher&apos;s Holistic Remark</p>
            <p className="text-slate-700 text-xs">{getRemark(overallCompetency)}</p>
          </div>
          <div className="grid grid-cols-3 gap-6 pt-6 text-center text-xs text-slate-600">
            <div>
              <div className="border-t border-slate-400 pt-2">Class Teacher Signature</div>
            </div>
            <div>
              <div className="border-t border-slate-400 pt-2">Principal / Head of School</div>
            </div>
            <div>
              <div className="border-t border-slate-400 pt-2">Parent / Guardian Signature</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
