'use client';

import { useSchoolStore } from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

interface DashboardSectionProps {
  setActiveTab?: (tab: string) => void;
}

const DashboardSection = ({ setActiveTab }: DashboardSectionProps) => {
  const { students, attendance, exams, books } = useSchoolStore();
  const { user } = useAuthStore();

  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter((a) => a.date === today);
  const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
  const attendanceRate = students.length > 0 ? Math.round((presentToday / students.length) * 100) : 94;

  const totalFeeBalance = students.reduce((sum, s) => sum + s.feeBalance, 0);
  const feeCollectedM = ((12400000 - totalFeeBalance) / 1000000).toFixed(1);

  const recentStudents = students.slice(0, 4);

  const announcements = [
    '🎓 KCSE mock exams begin next Monday.',
    '👨‍👩‍👧 Parents meeting scheduled for Friday at 9:00 AM.',
    '💳 School fee deadline extended to 15th May.',
    '🏆 Form 4 excels in national science competition.',
  ];

  // Subject averages from exam store
  const subjectAvgs = ['Mathematics', 'English', 'Biology'].map((subj) => {
    const subjExams = exams.filter((e) => e.subject === subj);
    const avg = subjExams.length > 0 ? Math.round(subjExams.reduce((s, e) => s + e.score, 0) / subjExams.length) : 0;
    return { subject: subj, score: avg || (subj === 'Mathematics' ? 82 : subj === 'English' ? 75 : 91) };
  });

  const navigate = (tab: string) => { if (setActiveTab) setActiveTab(tab); };

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Students', value: students.length.toLocaleString(), icon: '👨‍🎓', onClick: () => navigate('students') },
          { title: 'Active Teachers', value: '86', icon: '👨‍🏫', onClick: () => navigate('teachers') },
          { title: 'Fee Collection', value: `KES ${feeCollectedM}M`, icon: '💰', onClick: () => navigate('finance') },
          { title: 'Attendance Rate', value: `${attendanceRate}%`, icon: '✅', onClick: () => navigate('attendance') },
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Management */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Student Management</h2>
            <button onClick={() => navigate('students')} className="bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-800 transition">
              + Add Student
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="text-left p-3 font-semibold text-slate-700">Student Name</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Admission No.</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Class</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Fee Balance</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((s) => (
                  <tr key={s.id} className="border-b border-slate-200 hover:bg-slate-50 transition">
                    <td className="p-3 font-medium text-slate-900">{s.name}</td>
                    <td className="p-3 text-slate-600">{s.admission}</td>
                    <td className="p-3 text-slate-600">{s.form} {s.stream}</td>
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
          <button onClick={() => navigate('students')} className="mt-4 text-sm text-indigo-600 font-semibold hover:text-indigo-800">
            View all {students.length} students →
          </button>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Announcements */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">📢 Announcements</h2>
            <div className="space-y-3">
              {announcements.map((a, idx) => (
                <div key={idx} className="bg-indigo-50 rounded-lg p-3 text-sm text-slate-700 border-l-4 border-indigo-500">{a}</div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">⚡ Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => navigate('attendance')} className="bg-indigo-700 text-white rounded-lg p-3 font-semibold hover:bg-indigo-800 transition text-sm">✅ Attendance</button>
              <button onClick={() => navigate('finance')} className="bg-green-600 text-white rounded-lg p-3 font-semibold hover:bg-green-700 transition text-sm">💳 Fee Payment</button>
              <button onClick={() => navigate('exams')} className="bg-orange-500 text-white rounded-lg p-3 font-semibold hover:bg-orange-600 transition text-sm">📊 Enter Marks</button>
              <button onClick={() => navigate('students')} className="bg-slate-800 text-white rounded-lg p-3 font-semibold hover:bg-slate-900 transition text-sm">📈 Reports</button>
            </div>
          </div>
        </div>
      </div>

      {/* Performance & Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Academic Performance */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Academic Performance</h2>
          <div className="space-y-4">
            {subjectAvgs.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-slate-700">{item.subject}</span>
                  <span className="font-bold text-indigo-700">{item.score}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div className="bg-indigo-700 h-3 rounded-full transition-all" style={{ width: `${item.score}%` }}></div>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('exams')} className="mt-4 text-sm text-indigo-600 font-semibold hover:text-indigo-800">
            View full analytics →
          </button>
        </div>

        {/* System Modules */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">System Modules</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'Admissions', tab: 'students' }, { name: 'Attendance', tab: 'attendance' },
              { name: 'Fees', tab: 'finance' }, { name: 'Exams', tab: 'exams' },
              { name: 'Library', tab: 'library' }, { name: 'Hostel', tab: 'hostel' },
              { name: 'Transport', tab: 'transport' }, { name: 'Settings', tab: 'settings' },
            ].map((mod, idx) => (
              <button
                key={idx}
                onClick={() => navigate(mod.tab)}
                className="border border-slate-200 rounded-lg p-3 hover:bg-indigo-50 hover:border-indigo-400 transition text-left"
              >
                <p className="font-semibold text-slate-900 text-sm">{mod.name}</p>
                <p className="text-xs text-slate-500 mt-1">Integrated tools</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Banner */}
      <div className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white rounded-2xl p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-3xl font-bold mb-3">🤖 AI-Powered Smart School Platform</h2>
            <p className="text-indigo-100 max-w-2xl">
              {user?.role === 'teacher'
                ? `Welcome, ${user.name}. You can mark attendance, enter exam results, manage hostel and library.`
                : `AI analytics, KCSE performance prediction, fee tracking, parent communication, and cloud-based administration.`}
            </p>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <button onClick={() => navigate('exams')} className="bg-white text-indigo-700 px-6 py-3 rounded-lg font-bold hover:bg-slate-100 transition">Analytics</button>
            <button onClick={() => navigate('students')} className="bg-indigo-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-600 transition">Students</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSection;
