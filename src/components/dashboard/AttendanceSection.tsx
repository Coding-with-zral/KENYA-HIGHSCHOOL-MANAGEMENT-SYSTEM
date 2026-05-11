'use client';

export default function AttendanceSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">Attendance Monitoring</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-slate-200 rounded-2xl p-6">
          <h3 className="font-bold text-xl text-slate-900 mb-4">Today's Attendance</h3>
          <div className="space-y-4">
            {[{ class: 'Form 4', rate: 94 }, { class: 'Form 3', rate: 91 }, { class: 'Form 2', rate: 88 }, { class: 'Form 1', rate: 92 }].map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium text-slate-700">{item.class}</span>
                  <span className="font-bold text-indigo-700">{item.rate}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div className="bg-green-600 h-3 rounded-full" style={{ width: `${item.rate}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-slate-200 rounded-2xl p-6">
          <h3 className="font-bold text-xl text-slate-900 mb-4">🤖 AI Insights</h3>
          <div className="space-y-3 text-slate-700">
            <p>✅ Form 4 attendance improved by 8% preparing for KCSE.</p>
            <p>⚠️ 12 students with repeated absences need follow-up.</p>
            <p>📊 Monthly attendance trend: +2.5% improvement.</p>
            <p>🎯 Target for next week: 96% attendance rate.</p>
          </div>
        </div>
      </div>
    </div>
  );
}