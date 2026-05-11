'use client';

export default function TransportSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">🚌 Transport Management</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Bus Tracking', desc: 'Real-time GPS tracking and route monitoring', count: '18 Buses' },
          { title: 'Fuel Monitoring', desc: 'Track fuel consumption and costs', count: '3,240 Litres' },
          { title: 'Route Scheduling', desc: 'Optimize routes and schedules', count: '24 Routes' },
        ].map((item, idx) => (
          <div key={idx} className="border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition">
            <h3 className="font-bold text-lg text-slate-900">{item.title}</h3>
            <p className="text-slate-600 mt-2">{item.desc}</p>
            <p className="text-3xl font-bold text-indigo-700 mt-4">{item.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}