'use client';

export default function ExamsSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">Examinations & KCSE Analytics</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {['Mid-Term Exams', 'End-Term Exams', 'KCSE Prediction AI', 'Report Cards', 'Subject Analysis', 'Ranking Engine'].map((exam, idx) => (
          <div key={idx} className="border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition cursor-pointer">
            <h3 className="font-bold text-lg text-slate-900">{exam}</h3>
            <p className="text-slate-600 mt-3">Advanced academic monitoring and analytics tools.</p>
            <button className="mt-4 w-full bg-indigo-50 text-indigo-700 py-2 rounded-lg font-semibold hover:bg-indigo-100">
              Access →
            </button>
          </div>
        ))}
      </div>

      {/* KCSE Predictions */}
      <div className="mt-8 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-6 border border-indigo-200">
        <h3 className="font-bold text-lg text-slate-900 mb-4">🎯 Form 4 KCSE Predictions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[{ grade: 'A', count: 34 }, { grade: 'B+', count: 78 }, { grade: 'B', count: 145 }, { grade: 'C+', count: 89 }].map((item, idx) => (
            <div key={idx} className="bg-white rounded-lg p-4 border border-indigo-200">
              <p className="font-bold text-xl text-indigo-700">{item.grade}</p>
              <p className="text-2xl font-bold text-slate-900 mt-2">{item.count}</p>
              <p className="text-slate-600 text-sm mt-1">Students</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}