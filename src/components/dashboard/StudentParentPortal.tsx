'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
  useSchoolStore,
  CBC_META,
  getCBCCompetency,
  PATHWAY_META,
  DAYS_OF_WEEK,
  TIME_SLOTS,
} from '@/store/schoolStore';
import ReportCardsSection from '@/components/dashboard/ReportCardsSection';

export default function StudentParentPortal() {
  const { user } = useAuthStore();
  const {
    students,
    exams,
    attendance,
    payments,
    cslProjects,
    routes,
    timetable,
    calendarEvents,
    announcements,
    messages,
    welfareRecords,
    clubs,
    schoolProfile,
    recordPayment,
    sendMessage,
  } = useSchoolStore();

  const isParent = user?.role === 'parent';
  const allowedIds = isParent
    ? user?.linkedStudentIds || []
    : user?.studentId
    ? [user.studentId]
    : [];

  const myLearners = students.filter((s) => allowedIds.includes(s.id));
  const [selectedId, setSelectedId] = useState(myLearners[0]?.id || '');
  const [tab, setTab] = useState<'overview' | 'assessments' | 'report' | 'fees' | 'timetable' | 'messages'>('overview');
  const [showPay, setShowPay] = useState(false);
  const [payAmount, setPayAmount] = useState(5000);
  const [mpesaCode, setMpesaCode] = useState('');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [toast, setToast] = useState('');

  const learner = myLearners.find((s) => s.id === selectedId) || myLearners[0];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  if (!learner) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-8 text-center">
        <p className="text-slate-600 font-semibold">No learner profile is linked to this account yet.</p>
      </div>
    );
  }

  const myExams = exams.filter((e) => e.studentId === learner.id);
  const avgScore =
    myExams.length > 0 ? Math.round(myExams.reduce((sum, e) => sum + e.score, 0) / myExams.length) : 0;
  const overallComp = getCBCCompetency(avgScore);
  const myAttendance = attendance.filter((a) => a.studentId === learner.id);
  const presentCount = myAttendance.filter((a) => a.status === 'Present').length;
  const attRate = myAttendance.length > 0 ? Math.round((presentCount / myAttendance.length) * 100) : 100;
  const myPayments = payments.filter((p) => p.studentId === learner.id);
  const myCSL = cslProjects.filter((c) => c.studentId === learner.id);
  const myCSLHours = myCSL.reduce((sum, c) => sum + c.hours, 0);
  const myRoute = routes.find((r) => r.assignedStudentIds.includes(learner.id));
  const myTimetable = timetable.filter((t) => t.grade === learner.grade);
  const myEvents = calendarEvents.filter((ev) => ev.level === 'All' || ev.level === learner.level);
  const myAnnouncements = announcements.filter(
    (a) => a.audience === 'All' || a.audience === learner.level || (isParent && a.audience === 'Parents')
  );
  const myMessages = messages.filter((m) => m.studentId === learner.id);
  const myWelfare = welfareRecords.filter((w) => w.studentId === learner.id);
  const myClubs = clubs.filter((c) => c.memberIds.includes(learner.id));
  const netMerit = myWelfare.reduce((sum, w) => sum + w.points, 0);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgSubject.trim() || !msgBody.trim()) return;
    sendMessage({
      studentId: learner.id,
      studentName: learner.name,
      senderName: user?.name || (isParent ? 'Parent' : learner.name),
      senderRole: isParent ? 'parent' : 'student',
      subject: msgSubject.trim(),
      body: msgBody.trim(),
      date: new Date().toISOString().split('T')[0],
    });
    setMsgSubject('');
    setMsgBody('');
    showToast('✅ Message sent to class teacher & administration');
  };

  const handleParentPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (payAmount <= 0) return;
    const ref = mpesaCode.trim() || `UB${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    recordPayment({
      studentId: learner.id,
      studentName: learner.name,
      grade: learner.grade,
      amount: Number(payAmount),
      method: 'M-Pesa',
      reference: ref,
      date: new Date().toISOString().split('T')[0],
      term: 'Term 2 2026',
      recordedBy: user?.name || 'Parent Portal',
    });
    setShowPay(false);
    setMpesaCode('');
    showToast(`✅ M-Pesa payment of KES ${Number(payAmount).toLocaleString()} submitted (Ref: ${ref})`);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="no-print fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Portal Welcome Banner */}
      <div className="no-print bg-gradient-to-r from-indigo-700 to-teal-700 text-white rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
              {isParent ? '👨‍👩‍👧 Parent Portal (Private Family View)' : '👨‍🎓 Student Portal (Personal View)'}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold mt-2">{learner.name}</h2>
            <p className="text-indigo-100 text-sm mt-1">
              {learner.level} • {learner.grade} {learner.stream} • {learner.admission}
              {learner.pathway ? ` • ${learner.pathway}` : ''}
            </p>
          </div>

          {isParent && myLearners.length > 1 && (
            <div className="bg-white/15 backdrop-blur rounded-xl p-2 flex flex-wrap gap-2">
              {myLearners.map((child) => (
                <button
                  key={child.id}
                  onClick={() => {
                    setSelectedId(child.id);
                    setPayAmount(child.feeBalance > 0 ? child.feeBalance : 5000);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                    learner.id === child.id
                      ? 'bg-white text-indigo-800 shadow'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {child.name} ({child.grade.replace('Grade ', 'G')})
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Portal Sub-navigation */}
      <div className="no-print bg-white rounded-2xl shadow-md p-2 flex flex-wrap gap-2">
        {[
          { id: 'overview', label: '📊 Overview' },
          { id: 'assessments', label: '📝 My Assessments' },
          { id: 'report', label: '📄 Report Card' },
          { id: 'fees', label: '💰 Fees & M-Pesa' },
          { id: 'timetable', label: '🗓️ Timetable & CSL' },
          { id: 'messages', label: `💬 Messages (${myMessages.length})` },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === item.id ? 'bg-indigo-700 text-white shadow' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-indigo-700">
              <p className="text-xs font-semibold text-slate-500">Mean Score / CBC</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {myExams.length ? `${avgScore}%` : '—'}
              </p>
              {myExams.length > 0 && (
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-bold ${CBC_META[overallComp].badge}`}>
                  {overallComp} — {CBC_META[overallComp].label}
                </span>
              )}
            </div>
            <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-teal-600">
              <p className="text-xs font-semibold text-slate-500">Attendance Rate</p>
              <p className="text-3xl font-bold text-teal-700 mt-2">{attRate}%</p>
              <p className="text-xs text-slate-500 mt-1">{presentCount} present logged</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-amber-500">
              <p className="text-xs font-semibold text-slate-500">Fee Balance</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {learner.feeBalance === 0 ? 'Paid ✓' : `KES ${learner.feeBalance.toLocaleString()}`}
              </p>
              <button onClick={() => setTab('fees')} className="text-xs text-indigo-600 font-semibold mt-1 hover:underline">
                View fee statement →
              </button>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-green-600">
              <p className="text-xs font-semibold text-slate-500">CSL Service Hours</p>
              <p className="text-3xl font-bold text-green-700 mt-2">{myCSLHours}h</p>
              <p className="text-xs text-slate-500 mt-1">{myCSL.length} project(s)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Pathway & School Info</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">School Level</p>
                  <p className="font-bold text-slate-900 mt-0.5">{learner.level}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">Assessment No.</p>
                  <p className="font-bold text-slate-900 mt-0.5">{learner.assessmentNo || learner.admission}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">Pathway</p>
                  {learner.pathway ? (
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-bold ${PATHWAY_META[learner.pathway].badge}`}>
                      {learner.pathway}
                    </span>
                  ) : (
                    <p className="font-semibold text-slate-600 mt-0.5">Core JSS</p>
                  )}
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">Transport Route</p>
                  <p className="font-bold text-slate-900 mt-0.5 text-xs">
                    {myRoute ? `${myRoute.busPlate} — ${myRoute.name.split('—')[0]}` : 'Day / Boarding'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setTab('report')}
                className="w-full bg-indigo-700 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-800 transition text-sm"
              >
                📄 Open Printable CBC Report Card
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-md p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-3">📅 Upcoming School Dates</h3>
              <div className="space-y-2.5">
                {myEvents.slice(0, 4).map((ev) => (
                  <div key={ev.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-xs font-bold text-indigo-700 bg-indigo-100 px-2 py-1 rounded-lg shrink-0">
                      {ev.date}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900">{ev.title}</p>
                      <p className="text-xs text-slate-500 truncate">{ev.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-md p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-slate-900">🛡️ Conduct & Merits</h3>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${netMerit >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {netMerit >= 0 ? `+${netMerit}` : netMerit} pts
                </span>
              </div>
              {myWelfare.length === 0 ? (
                <p className="text-sm text-slate-500">No conduct or merit records logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {myWelfare.slice(0, 3).map((w) => (
                    <div key={w.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-sm">
                      <div>
                        <p className="font-bold text-slate-900">{w.title}</p>
                        <p className="text-xs text-slate-500">{w.type} • {w.date}</p>
                      </div>
                      <span className={`font-bold text-xs ${w.points >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                        {w.points >= 0 ? `+${w.points}` : w.points}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-3">🏆 My Clubs & Sports</h3>
              {myClubs.length === 0 ? (
                <p className="text-sm text-slate-500">Not enrolled in any clubs or sports yet.</p>
              ) : (
                <div className="space-y-2">
                  {myClubs.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 flex justify-between items-center text-sm">
                      <div>
                        <p className="font-bold text-indigo-900">{c.name}</p>
                        <p className="text-xs text-slate-600">{c.category} • {c.meetingDay}</p>
                      </div>
                      <span className="text-xs text-slate-500">{c.patron}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: My Assessments */}
      {tab === 'assessments' && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-xl font-bold text-slate-900 mb-4">My CBC Assessment Results</h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 font-semibold text-slate-700">Learning Area</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Assessment</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Term</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Score</th>
                  <th className="text-left p-3 font-semibold text-slate-700">CBC Level</th>
                </tr>
              </thead>
              <tbody>
                {myExams.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center text-slate-500">No assessment results posted yet.</td></tr>
                ) : (
                  myExams.map((e) => (
                    <tr key={e.id} className="border-t border-slate-100">
                      <td className="p-3 font-semibold text-slate-900">{e.subject}</td>
                      <td className="p-3 text-slate-600 text-xs">{e.examType}</td>
                      <td className="p-3 text-slate-600 text-xs">{e.term}</td>
                      <td className="p-3 font-bold text-slate-900">{e.score}%</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${CBC_META[e.competency].badge}`}>
                          {e.competency} — {CBC_META[e.competency].full}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Printable Report Card */}
      {tab === 'report' && <ReportCardsSection key={learner.id} lockedStudentId={learner.id} />}

      {/* Tab 4: Fees & M-Pesa */}
      {tab === 'fees' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Current Balance for {learner.name}</p>
              <p className={`text-4xl font-extrabold mt-1 ${learner.feeBalance === 0 ? 'text-green-600' : 'text-red-600'}`}>
                {learner.feeBalance === 0 ? 'Cleared ✓' : `KES ${learner.feeBalance.toLocaleString()}`}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                M-Pesa Paybill: <strong>{schoolProfile.paybill}</strong> • Account: <strong>{learner.admission}</strong>
              </p>
            </div>
            {isParent && learner.feeBalance > 0 && (
              <button
                onClick={() => {
                  setPayAmount(learner.feeBalance);
                  setShowPay(true);
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl font-bold text-sm transition"
              >
                💳 Submit M-Pesa Payment
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Payment History</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-semibold text-slate-700">Date</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Method</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Reference</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Term</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {myPayments.length === 0 ? (
                    <tr><td colSpan={5} className="p-6 text-center text-slate-500">No payments recorded yet.</td></tr>
                  ) : (
                    myPayments.map((p) => (
                      <tr key={p.id} className="border-t border-slate-100">
                        <td className="p-3 text-xs text-slate-600">{p.date}</td>
                        <td className="p-3 font-semibold text-slate-800">{p.method}</td>
                        <td className="p-3 font-mono text-xs text-slate-600">{p.reference}</td>
                        <td className="p-3 text-xs text-slate-600">{p.term}</td>
                        <td className="p-3 font-bold text-green-700">KES {p.amount.toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Timetable & CSL */}
      {tab === 'timetable' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Weekly Timetable — {learner.grade}</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs min-w-[650px]">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-bold text-slate-700">Time</th>
                    {DAYS_OF_WEEK.map((d) => <th key={d} className="text-left p-3 font-bold text-slate-700">{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {TIME_SLOTS.map((time) => (
                    <tr key={time} className="border-t border-slate-200">
                      <td className="p-3 font-bold text-slate-600 bg-slate-50">{time}</td>
                      {DAYS_OF_WEEK.map((day) => {
                        const slot = myTimetable.find((s) => s.day === day && s.time === time);
                        return (
                          <td key={day} className="p-2 border-l border-slate-100">
                            {slot ? (
                              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-2">
                                <p className="font-bold text-indigo-900">{slot.subject}</p>
                                <p className="text-[10px] text-slate-500">{slot.room}</p>
                              </div>
                            ) : (
                              <span className="text-slate-300">—</span>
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

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">🤝 My CSL Portfolio</h3>
            {myCSL.length === 0 ? (
              <p className="text-sm text-slate-500">No CSL projects recorded yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myCSL.map((c) => (
                  <div key={c.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-900">{c.title}</h4>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">{c.status}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{c.category} • {c.hours} hours • {c.date}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 6: Messages & School Notices (Strictly scoped to learner) */}
      {tab === 'messages' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-md p-6 space-y-5">
            <h3 className="text-lg font-bold text-slate-900">💬 Message Teacher / School</h3>
            <form onSubmit={handleSendMessage} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <input
                  required
                  value={msgSubject}
                  onChange={(e) => setMsgSubject(e.target.value)}
                  placeholder={`e.g. Question about ${learner.name}'s ${learner.grade} progress`}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                <textarea
                  required
                  rows={3}
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="Write your note to the class teacher or principal..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-700 hover:bg-indigo-800 text-white py-2.5 rounded-xl font-bold text-sm transition"
              >
                Send Message
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h4 className="font-bold text-sm text-slate-900">Conversation History ({learner.name})</h4>
              {myMessages.length === 0 ? (
                <p className="text-xs text-slate-500">No messages for {learner.name} yet.</p>
              ) : (
                myMessages.map((m) => (
                  <div key={m.id} className="rounded-xl p-3 border border-slate-200 bg-slate-50 text-sm">
                    <div className="flex justify-between items-center gap-2">
                      <p className="font-bold text-slate-900 text-xs">{m.subject}</p>
                      <span className="text-[11px] text-slate-400">{m.date}</span>
                    </div>
                    <p className="text-xs text-indigo-700 font-semibold mt-0.5">{m.senderName} ({m.senderRole})</p>
                    <p className="text-xs text-slate-700 mt-1">{m.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">📢 School Notices</h3>
            {myAnnouncements.length === 0 ? (
              <p className="text-sm text-slate-500">No active school announcements.</p>
            ) : (
              <div className="space-y-3">
                {myAnnouncements.map((a) => (
                  <div key={a.id} className="p-4 rounded-xl bg-indigo-50 border-l-4 border-indigo-600">
                    <div className="flex justify-between items-start gap-2">
                      <p className="font-bold text-sm text-slate-900">{a.pinned ? '📌 ' : ''}{a.title}</p>
                      <span className="text-[11px] text-slate-500 shrink-0">{a.date}</span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{a.body}</p>
                    <p className="text-[11px] text-indigo-700 font-semibold mt-2">
                      Audience: {a.audience} • By {a.author}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Parent M-Pesa Payment Modal */}
      {showPay && (
        <div className="no-print fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-2">💳 Submit M-Pesa Payment</h3>
            <p className="text-xs text-slate-500 mb-4">
              Paybill <strong>{schoolProfile.paybill}</strong> • Account <strong>{learner.admission}</strong>
            </p>
            <form onSubmit={handleParentPay} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (KES)</label>
                <input required type="number" min={1} value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">M-Pesa Confirmation Code (optional)</label>
                <input placeholder="e.g. UB7K9L2M1P" value={mpesaCode} onChange={(e) => setMpesaCode(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-green-600 text-white py-2.5 rounded-xl font-bold hover:bg-green-700">Confirm</button>
                <button type="button" onClick={() => setShowPay(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold hover:bg-slate-200">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
