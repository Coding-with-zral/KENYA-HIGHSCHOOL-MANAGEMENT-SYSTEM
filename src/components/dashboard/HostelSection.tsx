'use client';

export default function HostelSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">🏢 Hostel Management</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
          <h3 className="font-bold text-lg text-slate-900 mb-3">Room Allocation</h3>
          <p className="text-slate-600 leading-relaxed">
            Assign students to dormitories, manage beds, and track hostel occupancy in real time.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[{ name: 'Boys A', rooms: 48 }, { name: 'Boys B', rooms: 52 }, { name: 'Girls', rooms: 60 }].map((hostel, idx) => (
              <div key={idx} className="bg-white rounded-lg p-2 text-center border border-slate-200">
                <p className="font-semibold text-sm">{hostel.name}</p>
                <p className="text-lg font-bold text-indigo-700">{hostel.rooms}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
          <h3 className="font-bold text-lg text-slate-900 mb-3">Hostel Attendance</h3>
          <p className="text-slate-600 leading-relaxed">
            Digital hostel roll-call with biometric and QR code support for accurate tracking.
          </p>
          <div className="mt-4 space-y-2">
            {[{ status: 'Present', count: 1840 }, { status: 'Absent', count: 45 }, { status: 'On Leave', count: 28 }].map((item, idx) => (
              <div key={idx} className="flex justify-between bg-white rounded-lg p-3 border border-slate-200">
                <span className="font-semibold">{item.status}</span>
                <span className="font-bold text-indigo-700">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}