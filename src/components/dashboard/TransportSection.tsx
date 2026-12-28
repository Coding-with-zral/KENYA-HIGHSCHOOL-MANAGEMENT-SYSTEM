'use client';

import { useState } from 'react';
import { useSchoolStore, TransportRoute } from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

export default function TransportSection() {
  const { user } = useAuthStore();
  const {
    routes,
    students,
    addRoute,
    updateRouteStatus,
    logFuel,
    assignStudentToRoute,
    removeStudentFromRoute,
  } = useSchoolStore();

  const [showAddRoute, setShowAddRoute] = useState(false);
  const [assignRouteId, setAssignRouteId] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [fuelRouteId, setFuelRouteId] = useState<string | null>(null);
  const [fuelLitres, setFuelLitres] = useState(40);
  const [toast, setToast] = useState('');

  const [newRoute, setNewRoute] = useState({
    name: '',
    busPlate: '',
    driverName: '',
    driverPhone: '',
    capacity: 45,
    fuelLitres: 100,
    distanceKm: 20,
    status: 'Active' as TransportRoute['status'],
    stopsText: '',
  });

  const canEdit = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'driver';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const activeBuses = routes.filter((r) => r.status === 'Active').length;
  const totalFuel = routes.reduce((sum, r) => sum + r.fuelLitres, 0);
  const totalAssigned = routes.reduce((sum, r) => sum + r.assignedStudentIds.length, 0);

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    const stops = newRoute.stopsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addRoute({
      name: newRoute.name,
      busPlate: newRoute.busPlate.toUpperCase(),
      driverName: newRoute.driverName,
      driverPhone: newRoute.driverPhone,
      capacity: Number(newRoute.capacity),
      fuelLitres: Number(newRoute.fuelLitres),
      distanceKm: Number(newRoute.distanceKm),
      status: newRoute.status,
      stops: stops.length ? stops : ['Main Stage', 'School Gate'],
    });
    showToast(`🚌 Added ${newRoute.name}`);
    setNewRoute({
      name: '',
      busPlate: '',
      driverName: '',
      driverPhone: '',
      capacity: 45,
      fuelLitres: 100,
      distanceKm: 20,
      status: 'Active',
      stopsText: '',
    });
    setShowAddRoute(false);
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignRouteId || !selectedStudentId) return;
    assignStudentToRoute(assignRouteId, selectedStudentId);
    const st = students.find((s) => s.id === selectedStudentId);
    showToast(`✅ ${st?.name || 'Learner'} assigned to bus route`);
    setAssignRouteId(null);
  };

  const handleLogFuel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fuelRouteId) return;
    logFuel(fuelRouteId, Number(fuelLitres));
    showToast(`⛽ Logged +${fuelLitres}L fuel refill`);
    setFuelRouteId(null);
  };

  const statusColor = (status: TransportRoute['status']) => {
    if (status === 'Active') return 'bg-green-100 text-green-700';
    if (status === 'Maintenance') return 'bg-red-100 text-red-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-indigo-700">
          <p className="text-xs font-semibold text-slate-500">Total Routes</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{routes.length}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-green-600">
          <p className="text-xs font-semibold text-slate-500">Active Buses</p>
          <p className="text-3xl font-bold text-green-700 mt-2">{activeBuses}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-amber-500">
          <p className="text-xs font-semibold text-slate-500">Fuel Reserve</p>
          <p className="text-3xl font-bold text-amber-600 mt-2">{totalFuel} L</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-teal-600">
          <p className="text-xs font-semibold text-slate-500">Assigned Learners</p>
          <p className="text-3xl font-bold text-teal-700 mt-2">{totalAssigned}</p>
        </div>
      </div>

      {/* Routes Management */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">🚌 Transport Routes & Fleet</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage bus routes, driver contacts, fuel logs, and Junior/Senior learner assignments.
            </p>
          </div>
          {canEdit && (
            <button
              onClick={() => setShowAddRoute(true)}
              className="bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-800 transition"
            >
              + Add Route
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {routes.map((route) => {
            const occPct = Math.min(100, Math.round((route.assignedStudentIds.length / route.capacity) * 100));
            return (
              <div key={route.id} className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{route.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Plate: <span className="font-mono font-bold text-slate-700">{route.busPlate}</span> • {route.distanceKm} km
                    </p>
                  </div>
                  {canEdit ? (
                    <select
                      value={route.status}
                      onChange={(e) => {
                        updateRouteStatus(route.id, e.target.value as TransportRoute['status']);
                        showToast(`🚌 ${route.busPlate} status updated to ${e.target.value}`);
                      }}
                      className={`text-xs font-bold px-2.5 py-1 rounded-full border-0 ${statusColor(route.status)}`}
                    >
                      <option>Active</option>
                      <option>Standby</option>
                      <option>Maintenance</option>
                    </select>
                  ) : (
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusColor(route.status)}`}>
                      {route.status}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white rounded-xl p-3 border border-slate-200">
                    <p className="text-slate-500">Driver</p>
                    <p className="font-bold text-slate-900 mt-0.5">{route.driverName}</p>
                    <p className="text-slate-500">{route.driverPhone}</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-slate-200">
                    <p className="text-slate-500">Fuel Reserve</p>
                    <p className="font-bold text-amber-600 text-base mt-0.5">{route.fuelLitres} L</p>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setFuelRouteId(route.id);
                          setFuelLitres(40);
                        }}
                        className="text-indigo-600 font-semibold hover:underline mt-0.5"
                      >
                        + Log Refill
                      </button>
                    )}
                  </div>
                </div>

                {/* Stops */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1.5">Stops</p>
                  <div className="flex flex-wrap gap-1.5">
                    {route.stops.map((stop, i) => (
                      <span key={i} className="text-xs bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg">
                        {stop}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Capacity Bar */}
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-600">Assigned Learners</span>
                    <span className="text-slate-900">{route.assignedStudentIds.length} / {route.capacity} ({occPct}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-indigo-600 h-2 rounded-full transition-all" style={{ width: `${occPct}%` }} />
                  </div>
                </div>

                {/* Learner chips */}
                <div className="flex flex-wrap gap-1.5 items-center">
                  {route.assignedStudentIds.map((sid) => {
                    const st = students.find((s) => s.id === sid);
                    if (!st) return null;
                    return (
                      <span key={sid} className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                        {st.name} ({st.grade.replace('Grade ', 'G')})
                        {canEdit && (
                          <button
                            onClick={() => removeStudentFromRoute(route.id, sid)}
                            className="text-indigo-400 hover:text-red-600 font-bold"
                            aria-label="Remove learner"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    );
                  })}
                  {canEdit && (
                    <button
                      onClick={() => setAssignRouteId(route.id)}
                      className="text-xs bg-teal-600 hover:bg-teal-700 text-white px-3 py-1 rounded-full font-semibold"
                    >
                      + Assign Learner
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Route Modal */}
      {showAddRoute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-900 mb-4">+ Add Transport Route</h3>
            <form onSubmit={handleAddRoute} className="space-y-3">
              <input required placeholder="Route Name *" value={newRoute.name} onChange={(e) => setNewRoute({ ...newRoute, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Bus Plate (e.g. KDG 123A) *" value={newRoute.busPlate} onChange={(e) => setNewRoute({ ...newRoute, busPlate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                <input type="number" min={10} placeholder="Capacity" value={newRoute.capacity} onChange={(e) => setNewRoute({ ...newRoute, capacity: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Driver Name *" value={newRoute.driverName} onChange={(e) => setNewRoute({ ...newRoute, driverName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                <input required placeholder="Driver Phone *" value={newRoute.driverPhone} onChange={(e) => setNewRoute({ ...newRoute, driverPhone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" min={0} placeholder="Fuel (L)" value={newRoute.fuelLitres} onChange={(e) => setNewRoute({ ...newRoute, fuelLitres: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                <input type="number" min={1} placeholder="Distance (km)" value={newRoute.distanceKm} onChange={(e) => setNewRoute({ ...newRoute, distanceKm: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <input placeholder="Stops (comma-separated)" value={newRoute.stopsText} onChange={(e) => setNewRoute({ ...newRoute, stopsText: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-800">Save Route</button>
                <button type="button" onClick={() => setShowAddRoute(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold hover:bg-slate-200">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Learner Modal */}
      {assignRouteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Assign Learner to Bus</h3>
            <form onSubmit={handleAssign} className="space-y-4">
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>
                ))}
              </select>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold">Assign</button>
                <button type="button" onClick={() => setAssignRouteId(null)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Fuel Modal */}
      {fuelRouteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">⛽ Log Fuel Refill</h3>
            <form onSubmit={handleLogFuel} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Litres Added</label>
                <input type="number" min={1} value={fuelLitres} onChange={(e) => setFuelLitres(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-amber-500 text-white py-2.5 rounded-xl font-bold hover:bg-amber-600">Save Refill</button>
                <button type="button" onClick={() => setFuelRouteId(null)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}