'use client';

import { useState, useEffect } from 'react';

const DashboardSection = () => {
  const [stats, setStats] = useState([
    { title: 'Total Students', value: '2,540', icon: '👨‍🎓', color: 'blue' },
    { title: 'Active Teachers', value: '86', icon: '👨‍🏫', color: 'green' },
    { title: 'Fee Collection', value: 'KES 12.4M', icon: '💰', color: 'purple' },
    { title: 'Attendance Rate', value: '94%', icon: '✅', color: 'orange' },
  ]);

  const [students] = useState([
    { name: 'Brian Kiptoo', admission: 'HS2026/001', class: 'Form 4 West', fee: 'KES 12,500', status: 'Active' },
    { name: 'Faith Chebet', admission: 'HS2026/002', class: 'Form 3 North', fee: 'KES 0', status: 'Active' },
    { name: 'Kevin Langat', admission: 'HS2026/003', class: 'Form 2 East', fee: 'KES 8,000', status: 'Pending Fees' },
    { name: 'Grace Kipchoge', admission: 'HS2026/004', class: 'Form 1 South', fee: 'KES 5,000', status: 'Active' },
  ]);

  const [announcements] = useState([
    '🎓 KCSE mock exams begin next Monday.',
    '👨‍👩‍👧 Parents meeting scheduled for Friday at 9:00 AM.',
    '💳 School fee deadline extended to 15th May.',
    '🏆 Form 4 excels in national science competition.',
  ]);

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, idx) => (
          <div key={idx} className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition border-l-4 border-indigo-700">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-500 text-sm font-semibold">{item.title}</p>
                <p className="text-3xl font-bold mt-2 text-slate-900">{item.value}</p>
              </div>
              <span className="text-4xl">{item.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Management */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Student Management</h2>
            <button className="bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-800 transition">
              + Add Student
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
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
                {students.map((student, idx) => (
                  <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 transition">
                    <td className="p-3 font-medium text-slate-900">{student.name}</td>
                    <td className="p-3 text-slate-600">{student.admission}</td>
                    <td className="p-3 text-slate-600">{student.class}</td>
                    <td className="p-3 font-semibold text-slate-900">{student.fee}</td>
                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          student.status === 'Active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Announcements */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">📢 Announcements</h2>
            <div className="space-y-3">
              {announcements.map((announcement, idx) => (
                <div key={idx} className="bg-indigo-50 rounded-lg p-3 text-sm text-slate-700 border-l-4 border-indigo-500">
                  {announcement}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">⚡ Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button className="bg-indigo-700 text-white rounded-lg p-3 font-semibold hover:bg-indigo-800 transition text-sm">✅ Attendance</button>
              <button className="bg-green-600 text-white rounded-lg p-3 font-semibold hover:bg-green-700 transition text-sm">💳 Fee Payment</button>
              <button className="bg-orange-500 text-white rounded-lg p-3 font-semibold hover:bg-orange-600 transition text-sm">📊 Enter Marks</button>
              <button className="bg-slate-800 text-white rounded-lg p-3 font-semibold hover:bg-slate-900 transition text-sm">📈 Reports</button>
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
            {[{ subject: 'Mathematics', score: 82 }, { subject: 'English', score: 75 }, { subject: 'Biology', score: 91 }].map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-slate-700">{item.subject}</span>
                  <span className="font-bold text-indigo-700">{item.score}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className="bg-indigo-700 h-3 rounded-full transition-all"
                    style={{ width: `${item.score}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Modules */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">System Modules</h2>
          <div className="grid grid-cols-2 gap-3">
            {['Admissions', 'Attendance', 'Fees', 'Exams', 'Library', 'Hostel', 'Transport', 'SMS'].map((module, idx) => (
              <div key={idx} className="border border-slate-200 rounded-lg p-3 hover:bg-indigo-50 transition cursor-pointer">
                <p className="font-semibold text-slate-900 text-sm">{module}</p>
                <p className="text-xs text-slate-500 mt-1">Integrated tools</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Section */}
      <div className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white rounded-2xl p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-3xl font-bold mb-3">🤖 AI-Powered Smart School Platform</h2>
            <p className="text-indigo-100 max-w-2xl">
              Includes AI analytics, KCSE performance prediction, fee tracking, parent communication, and cloud-based school administration.
            </p>
          </div>
          <div className="flex gap-3">
            <button className="bg-white text-indigo-700 px-6 py-3 rounded-lg font-bold hover:bg-slate-100 transition">Deploy</button>
            <button className="bg-indigo-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-600 transition">Mobile App</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSection;