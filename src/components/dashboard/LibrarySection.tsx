'use client';

export default function LibrarySection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">📚 Library Management</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-slate-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-slate-900">Books Available</h3>
          <p className="text-5xl font-bold text-indigo-700 mt-4">12,430</p>
          <p className="text-slate-600 mt-2">In inventory</p>
        </div>

        <div className="border border-slate-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-slate-900">Borrowed Books</h3>
          <p className="text-5xl font-bold text-orange-500 mt-4">1,294</p>
          <p className="text-slate-600 mt-2">Currently out</p>
        </div>

        <div className="border border-slate-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-slate-900">Late Returns</h3>
          <p className="text-5xl font-bold text-red-600 mt-4">94</p>
          <p className="text-slate-600 mt-2">Overdue</p>
        </div>
      </div>
    </div>
  );
}