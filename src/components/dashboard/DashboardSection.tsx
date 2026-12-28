'use client';

import {
  useSchoolStore,
  ALL_GRADES,
  PATHWAYS,
  PATHWAY_META,
  getCBCCompetency,
  getSchoolLevel,
  CBC_META,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';
import { GradeEnrollmentChart, PathwayDonutChart } from '@/components/dashboard/AnalyticsCharts';

interface DashboardSectionProps {
  setActiveTab?: (tab: string) => void;
}

const DashboardSection = ({ setActiveTab }: DashboardSectionProps) => {
  const { students, teachers, attendance, exams, cslProjects, payments, announcements, schoolProfile } = useSchoolStore();
  const { user } = useAuthStore();

  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter((a) => a.date === today);
  const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
  const attendanceRate = students.length > 0 ? Math.round((presentToday / students.length) * 100) : 94;

  const juniorStudents = students.filter((s) => s.level === 'Junior School');
  const seniorStudents = students.filter((s) => s.level === 'Senior School');
  const grade9Count = students.filter((s) => s.grade === 'Grade 9').length;

  const totalFeeCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const feeCollectedLabel =
    totalFeeCollected >= 1000000
      ? `KES ${(totalFeeCollected / 1000000).toFixed(2)}M`
      : `KES ${Math.round(totalFeeCollected / 1000).toLocaleString()}K`;

  const recentStudents = students.slice(0, 5);
  const cslApproved = cslProjects.filter((p) => p.status === 'Approved').length;

  const topAnnouncements = [...announcements]
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
    .slice(0, 4);

  const gradeChartData = ALL_GRADES.map((g) => ({
    grade: g.replace('Grade ', 'G'),
    learners: students.filter((s) => s.grade === g).length,
    level: getSchoolLevel(g),
  }));

  const pathwayChartData = PATHWAYS.map((p) => ({
    name: p,
    value: seniorStudents.filter((s) => s.pathway === p).length,
  }));

  // CBC competency averages across core areas
  const trackedAreas = ['Core Mathematics', 'Integrated Science', 'Pre-Technical Studies', 'English'];
  const subjectAvgs = trackedAreas.map((subj) => {
    const subjExams = exams.filter((e) => e.subject === subj);
    const avg = subjExams.length > 0 ? Math.round(subjExams.reduce((s, e) => s + e.score, 0) / subjExams.length) : 0;
    const score = avg || 72;
    return { subject: subj, score, competency: getCBCCompetency(score) };
  });

  const navigate = (tab: string) => {
    if (setActiveTab) setActiveTab(tab);
  };

  const isStudent = user?.role === 'student';

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Learners', value: students.length.toLocaleString(), icon: '👨‍🎓', onClick: () => !isStudent && navigate('students') },
          { title: 'Junior School (G7–9)', value: juniorStudents.length.toLocaleString(), icon: '🎒', onClick: () => !isStudent && navigate('curriculum') },
          { title: 'Senior School (G10–12)', value: seniorStudents.length.toLocaleString(), icon: '🎓', onClick: () => !isStudent && navigate('curriculum') },
          { title: 'Fee Collection', value: feeCollectedLabel, icon: '💰', onClick: () => !isStudent && navigate('finance') },
        ].map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition border-l-4 border-indigo-700 text-left group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-500 text-sm font-semibold">{item.title}</p>
                <p className="text-3xl font-bold mt-2 text-slate-900 group-hover:text-indigo-700 transition">{item.value}</p>
              </div>
              <span className="text-4xl">{item.icon}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Junior vs Senior School CBC Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-teal-500">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-teal-700 bg-teal-100 px-2.5 py-1 rounded-full">
                Junior School (JSS)
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">Grades 7, 8 & 9</h2>
              <p className="text-sm text-slate-500 mt-1">
                9 Core Learning Areas • KJSEA Transition Assessment
              </p>
            </div>
            <span className="text-3xl font-bold text-teal-700">{juniorStudents.length}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4 text-center">
            {(['Grade 7', 'Grade 8', 'Grade 9'] as const).map((g) => (
              <div key={g} className="bg-teal-50 rounded-xl p-3 border border-teal-100">
                <p className="text-xs font-semibold text-teal-700">{g}</p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {students.filter((s) => s.grade === g).length}
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">
            {grade9Count} learners preparing for Grade 9 KJSEA & Senior School placement.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-indigo-600">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-full">
                Senior School (SSS)
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">Grades 10, 11 & 12 Pathways</h2>
              <p className="text-sm text-slate-500 mt-1">
                Attendance Today: {attendanceRate}% • Approved CSL: {cslApproved}/{cslProjects.length}
              </p>
            </div>
            <span className="text-3xl font-bold text-indigo-700">{seniorStudents.length}</span>
          </div>
          <div className="space-y-2.5 mt-4">
            {PATHWAYS.map((p) => {
              const count = seniorStudents.filter((s) => s.pathway === p).length;
              const pct = seniorStudents.length > 0 ? Math.round((count / seniorStudents.length) * 100) : 0;
              const meta = PATHWAY_META[p];
              return (
                <div key={p}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-700">{meta.icon} {p}</span>
                    <span className="text-slate-600">{count} learners ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5">
                    <div className={`${meta.bar} h-2.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          {!isStudent && (
            <button onClick={() => navigate('curriculum')} className="mt-4 text-sm text-indigo-600 font-semibold hover:text-indigo-800">
              Manage pathways & Grade 9 placement →
            </button>
          )}
        </div>
      </div>

      {/* Interactive Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Enrollment by Grade (JSS vs SSS)</h2>
              <p className="text-xs text-slate-500">Teal: Junior School (G7–9) • Indigo: Senior School (G10–12)</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">{teachers.length} teachers</span>
          </div>
          <GradeEnrollmentChart data={gradeChartData} />
        </div>
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Senior Pathway Mix</h2>
          <p className="text-xs text-slate-500 mb-2">Grades 10–12 specialization</p>
          <PathwayDonutChart data={pathwayChartData} />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Management */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Learner Management</h2>
            {!isStudent && (
              <button onClick={() => navigate('students')} className="bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-800 transition">
                + Add Learner
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Level & Grade</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Pathway</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Fee Balance</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((s) => (
                  <tr key={s.id} className="border-b border-slate-200 hover:bg-slate-50 transition">
                    <td className="p-3">
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.admission}</p>
                    </td>
                    <td className="p-3">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full mr-1 ${s.level === 'Junior School' ? 'bg-teal-100 text-teal-700' : 'bg-indigo-100 text-indigo-700'}`}>
                        {s.level === 'Junior School' ? 'JSS' : 'SSS'}
                      </span>
                      <span className="text-slate-700">{s.grade} {s.stream}</span>
                    </td>
                    <td className="p-3">
                      {s.pathway ? (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${PATHWAY_META[s.pathway].badge}`}>
                          {s.pathway}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Core JSS</span>
                      )}
                    </td>
                    <td className="p-3 font-semibold text-slate-900">
                      {s.feeBalance === 0 ? <span className="text-green-600 text-xs">✓ Paid</span> : `KES ${s.feeBalance.toLocaleString()}`}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!isStudent && (
            <button onClick={() => navigate('students')} className="mt-4 text-sm text-indigo-600 font-semibold hover:text-indigo-800">
              View all {students.length} learners →
            </button>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Announcements */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">📢 Announcements</h2>
              {!isStudent && (
                <button onClick={() => navigate('comms')} className="text-xs font-semibold text-indigo-600 hover:underline">
                  Manage →
                </button>
              )}
            </div>
            <div className="space-y-3">
              {topAnnouncements.length === 0 ? (
                <p className="text-sm text-slate-500">No announcements posted yet.</p>
              ) : (
                topAnnouncements.map((a) => (
                  <div key={a.id} className="bg-indigo-50 rounded-lg p-3 text-sm text-slate-700 border-l-4 border-indigo-500">
                    <p className="font-bold text-slate-900 text-xs">{a.pinned ? '📌 ' : ''}{a.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{a.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Actions */}
          {!isStudent && (
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">⚡ Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => navigate('curriculum')} className="bg-indigo-700 text-white rounded-lg p-3 font-semibold hover:bg-indigo-800 transition text-sm">🧭 Pathways</button>
                <button onClick={() => navigate('reports')} className="bg-teal-600 text-white rounded-lg p-3 font-semibold hover:bg-teal-700 transition text-sm">📄 Report Cards</button>
                <button onClick={() => navigate('comms')} className="bg-orange-500 text-white rounded-lg p-3 font-semibold hover:bg-orange-600 transition text-sm">📣 Comms & SMS</button>
                <button onClick={() => navigate('finance')} className="bg-green-600 text-white rounded-lg p-3 font-semibold hover:bg-green-700 transition text-sm">💳 M-Pesa Fees</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Performance & Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Academic Performance */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">CBC Competency Performance</h2>
          <div className="space-y-4">
            {subjectAvgs.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between mb-1 items-center">
                  <span className="font-medium text-slate-700">{item.subject}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-indigo-700">{item.score}%</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${CBC_META[item.competency].badge}`}>
                      {item.competency}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div className={`${CBC_META[item.competency].bar} h-3 rounded-full transition-all`} style={{ width: `${item.score}%` }}></div>
                </div>
              </div>
            ))}
          </div>
          {!isStudent && (
            <button onClick={() => navigate('exams')} className="mt-4 text-sm text-indigo-600 font-semibold hover:text-indigo-800">
              View full CBC analytics →
            </button>
          )}
        </div>

        {/* System Modules */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">System Modules</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'CBC Pathways', tab: 'curriculum' }, { name: 'Learners', tab: 'students' },
              { name: 'Communications', tab: 'comms' }, { name: 'Welfare & Clubs', tab: 'welfare' },
              { name: 'Fees & M-Pesa', tab: 'finance' }, { name: 'CBC Assessments', tab: 'exams' },
              { name: 'Teachers & Staff', tab: 'teachers' }, { name: 'Settings', tab: 'settings' },
            ].map((mod, idx) => (
              <button
                key={idx}
                onClick={() => !isStudent && navigate(mod.tab)}
                className="border border-slate-200 rounded-lg p-3 hover:bg-indigo-50 hover:border-indigo-400 transition text-left"
              >
                <p className="font-semibold text-slate-900 text-sm">{mod.name}</p>
                <p className="text-xs text-slate-500 mt-1">Integrated tools</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CBC Banner */}
      <div className="bg-gradient-to-r from-indigo-700 to-teal-700 text-white rounded-2xl p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-3xl font-bold mb-3">{schoolProfile.logoEmoji} {schoolProfile.name}</h2>
            <p className="text-indigo-100 max-w-2xl">
              {user?.role === 'teacher'
                ? `Welcome, ${user.name}. Record formative SBA scores, assign CBC competency levels (EE–BE), track CSL hours, and guide Grade 9 pathway placement.`
                : `${schoolProfile.motto} • ${schoolProfile.term}. Unified management for Junior School (Grades 7–9 & KJSEA) and Senior School (Grades 10–12).`}
            </p>
          </div>
          {!isStudent && (
            <div className="flex gap-3 flex-shrink-0">
              <button onClick={() => navigate('curriculum')} className="bg-white text-indigo-700 px-6 py-3 rounded-lg font-bold hover:bg-slate-100 transition">CBC Pathways</button>
              <button onClick={() => navigate('exams')} className="bg-indigo-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-600 transition">Assessments</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardSection;
