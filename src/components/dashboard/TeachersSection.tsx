'use client';

export default function TeachersSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">Teacher Management</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { name: 'Mathematics', teachers: 12, subjects: '12 Subjects' },
          { name: 'Sciences', teachers: 15, subjects: '8 Subjects' },
          { name: 'Languages', teachers: 10, subjects: '5 Subjects' },
          { name: 'Humanities', teachers: 14, subjects: '8 Subjects' },
        ].map((dept, idx) => (
          <div key={idx} className="border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition">
            <h3 className="font-bold text-lg text-slate-900">{dept.name} Department</h3>
            <p className="text-3xl font-bold text-indigo-700 mt-2">{dept.teachers}</p>
            <p className="text-slate-600 text-sm mt-2">{dept.subjects}</p>
            <button className="mt-4 w-full bg-indigo-50 text-indigo-700 py-2 rounded-lg font-semibold hover:bg-indigo-100 transition">
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}