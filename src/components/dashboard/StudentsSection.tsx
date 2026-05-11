'use client';

export default function StudentsSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Student Records</h2>
          <p className="text-slate-600 mt-1">Manage admissions, profiles, classes, and guardians.</p>
        </div>
        <button className="bg-indigo-700 text-white px-5 py-3 rounded-lg font-semibold hover:bg-indigo-800">
          + New Admission
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition">
          <h3 className="text-lg font-bold text-slate-900">Total Students</h3>
          <p className="text-5xl font-bold text-indigo-700 mt-4">2,540</p>
          <p className="text-slate-600 mt-2">Registered This Term</p>
        </div>

        <div className="border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition">
          <h3 className="text-lg font-bold text-slate-900">New Admissions</h3>
          <p className="text-5xl font-bold text-green-600 mt-4">184</p>
          <p className="text-slate-600 mt-2">Form 1 Intake</p>
        </div>

        <div className="border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition">
          <h3 className="text-lg font-bold text-slate-900">Transfers</h3>
          <p className="text-5xl font-bold text-orange-500 mt-4">17</p>
          <p className="text-slate-600 mt-2">Recent Transfers</p>
        </div>
      </div>

      {/* Student Classes */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {['Form 1 (280)', 'Form 2 (310)', 'Form 3 (420)', 'Form 4 (1530)'].map((cls, idx) => (
          <div key={idx} className="bg-slate-50 rounded-lg p-4 border border-slate-200 hover:bg-indigo-50 transition cursor-pointer">
            <p className="font-bold text-slate-900">{cls}</p>
            <p className="text-xs text-slate-600 mt-2">Click to manage</p>
          </div>
        ))}
      </div>
    </div>
  );
}