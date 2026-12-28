'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  ALL_GRADES,
  DAYS_OF_WEEK,
  TIME_SLOTS,
  ALL_SUBJECTS,
  GradeLevel,
  DayOfWeek,
  CalendarEvent,
  getSchoolLevel,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

export default function TimetableSection() {
  const { user } = useAuthStore();
  const {
    timetable,
    calendarEvents,
    addTimetableSlot,
    removeTimetableSlot,
    addCalendarEvent,
    removeCalendarEvent,
  } = useSchoolStore();

  const [subView, setSubView] = useState<'timetable' | 'calendar'>('timetable');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('Grade 12');
  const [eventFilter, setEventFilter] = useState<'All' | 'Junior School' | 'Senior School'>('All');
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [toast, setToast] = useState('');

  const [slotForm, setSlotForm] = useState({
    day: 'Monday' as DayOfWeek,
    time: TIME_SLOTS[0],
    grade: 'Grade 12' as GradeLevel,
    subject: 'Core Mathematics',
    teacher: 'John Kipchoge',
    room: 'Room 12W',
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    date: '2026-07-15',
    category: 'Assessment' as CalendarEvent['category'],
    level: 'All' as CalendarEvent['level'],
    description: '',
  });

  const canEdit = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'teacher';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const gradeSlots = timetable.filter((t) => t.grade === selectedGrade);
  const filteredEvents = calendarEvents.filter(
    (ev) => eventFilter === 'All' || ev.level === 'All' || ev.level === eventFilter
  );

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    addTimetableSlot({ ...slotForm, grade: selectedGrade });
    showToast(`🗓️ Added ${slotForm.subject} to ${selectedGrade} timetable`);
    setShowAddSlot(false);
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    addCalendarEvent(eventForm);
    showToast(`📅 Added "${eventForm.title}" to term calendar`);
    setEventForm({
      title: '',
      date: '2026-07-15',
      category: 'Assessment',
      level: 'All',
      description: '',
    });
    setShowAddEvent(false);
  };

  const catBadge = (cat: CalendarEvent['category']) => {
    if (cat === 'Assessment') return 'bg-red-100 text-red-700';
    if (cat === 'CSL') return 'bg-emerald-100 text-emerald-700';
    if (cat === 'Parents') return 'bg-blue-100 text-blue-700';
    if (cat === 'Sports') return 'bg-amber-100 text-amber-700';
    if (cat === 'Holiday') return 'bg-purple-100 text-purple-700';
    return 'bg-indigo-100 text-indigo-700';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">🗓️ Class Timetable & Term Calendar</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Weekly learning schedules & key Kenyan academic dates for Junior and Senior School.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSubView('timetable')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                subView === 'timetable' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🕒 Weekly Timetable
            </button>
            <button
              onClick={() => setSubView('calendar')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                subView === 'calendar' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              📅 Term Calendar
            </button>
          </div>
        </div>

        {/* Weekly Timetable View */}
        {subView === 'timetable' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value as GradeLevel)}
                  className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {ALL_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g} ({getSchoolLevel(g) === 'Junior School' ? 'JSS' : 'SSS'})
                    </option>
                  ))}
                </select>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  getSchoolLevel(selectedGrade) === 'Junior School'
                    ? 'bg-teal-100 text-teal-700'
                    : 'bg-indigo-100 text-indigo-700'
                }`}>
                  {getSchoolLevel(selectedGrade)}
                </span>
              </div>
              {canEdit && (
                <button
                  onClick={() => setShowAddSlot(true)}
                  className="bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-800 transition"
                >
                  + Add Lesson
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs min-w-[700px]">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-bold text-slate-700 w-32">Time</th>
                    {DAYS_OF_WEEK.map((day) => (
                      <th key={day} className="text-left p-3 font-bold text-slate-700">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TIME_SLOTS.map((time) => (
                    <tr key={time} className="border-t border-slate-200">
                      <td className="p-3 font-bold text-slate-600 bg-slate-50 whitespace-nowrap">
                        {time}
                      </td>
                      {DAYS_OF_WEEK.map((day) => {
                        const slot = gradeSlots.find((s) => s.day === day && s.time === time);
                        return (
                          <td key={day} className="p-2 align-top border-l border-slate-100">
                            {slot ? (
                              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-2.5 relative group">
                                <p className="font-bold text-indigo-900">{slot.subject}</p>
                                <p className="text-[11px] text-slate-600 mt-0.5">{slot.teacher}</p>
                                <p className="text-[10px] text-indigo-600 font-semibold mt-0.5">{slot.room}</p>
                                {canEdit && (
                                  <button
                                    onClick={() => removeTimetableSlot(slot.id)}
                                    className="absolute top-1 right-1.5 text-slate-400 hover:text-red-600 text-xs font-bold opacity-70 group-hover:opacity-100"
                                    title="Remove lesson"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="h-14 flex items-center justify-center text-slate-300">
                                —
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Term Calendar View */}
        {subView === 'calendar' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex gap-2">
                {(['All', 'Junior School', 'Senior School'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setEventFilter(lvl)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      eventFilter === lvl ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              {canEdit && (
                <button
                  onClick={() => setShowAddEvent(true)}
                  className="bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-800 transition"
                >
                  + Add Event
                </button>
              )}
            </div>

            <div className="space-y-3">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 border border-slate-200 rounded-2xl p-4 bg-slate-50/50 hover:border-indigo-300 transition"
                >
                  <div className="bg-indigo-700 text-white rounded-xl px-4 py-2.5 text-center shrink-0 min-w-[92px]">
                    <p className="text-[10px] uppercase font-semibold opacity-80">
                      {new Date(ev.date + 'T00:00:00').toLocaleDateString('en-KE', { month: 'short' })}
                    </p>
                    <p className="text-2xl font-extrabold leading-tight">
                      {new Date(ev.date + 'T00:00:00').getDate()}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${catBadge(ev.category)}`}>
                        {ev.category}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                        {ev.level}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900">{ev.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{ev.description}</p>
                  </div>
                  {canEdit && (
                    <button
                      onClick={() => removeCalendarEvent(ev.id)}
                      className="text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg font-semibold self-start sm:self-center"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Lesson Modal */}
      {showAddSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add Lesson — {selectedGrade}</h3>
            <form onSubmit={handleAddSlot} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select value={slotForm.day} onChange={(e) => setSlotForm({ ...slotForm, day: e.target.value as DayOfWeek })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  {DAYS_OF_WEEK.map((d) => <option key={d}>{d}</option>)}
                </select>
                <select value={slotForm.time} onChange={(e) => setSlotForm({ ...slotForm, time: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <select value={slotForm.subject} onChange={(e) => setSlotForm({ ...slotForm, subject: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                {ALL_SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
              <input required placeholder="Teacher Name" value={slotForm.teacher} onChange={(e) => setSlotForm({ ...slotForm, teacher: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <input required placeholder="Room / Lab" value={slotForm.room} onChange={(e) => setSlotForm({ ...slotForm, room: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold">Add Lesson</button>
                <button type="button" onClick={() => setShowAddSlot(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Calendar Event Modal */}
      {showAddEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add Term Calendar Event</h3>
            <form onSubmit={handleAddEvent} className="space-y-3">
              <input required placeholder="Event Title *" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                <select value={eventForm.category} onChange={(e) => setEventForm({ ...eventForm, category: e.target.value as CalendarEvent['category'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option>Assessment</option>
                  <option>Term Date</option>
                  <option>CSL</option>
                  <option>Parents</option>
                  <option>Sports</option>
                  <option>Holiday</option>
                </select>
              </div>
              <select value={eventForm.level} onChange={(e) => setEventForm({ ...eventForm, level: e.target.value as CalendarEvent['level'] })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                <option value="All">All Levels (JSS & SSS)</option>
                <option value="Junior School">Junior School (G7–9)</option>
                <option value="Senior School">Senior School (G10–12)</option>
              </select>
              <textarea placeholder="Description" rows={3} value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold">Save Event</button>
                <button type="button" onClick={() => setShowAddEvent(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
