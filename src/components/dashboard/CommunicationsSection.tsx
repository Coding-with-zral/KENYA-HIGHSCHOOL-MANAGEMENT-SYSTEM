'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  Announcement,
  ALL_GRADES,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

export default function CommunicationsSection() {
  const { user } = useAuthStore();
  const {
    students,
    announcements,
    smsLogs,
    messages,
    schoolProfile,
    addAnnouncement,
    deleteAnnouncement,
    sendSMS,
    sendMessage,
    markMessageRead,
  } = useSchoolStore();

  const [subView, setSubView] = useState<'announcements' | 'sms' | 'inbox'>('announcements');
  const [toast, setToast] = useState('');

  // Announcement form
  const [annForm, setAnnForm] = useState({
    title: '',
    body: '',
    audience: 'All' as Announcement['audience'],
    pinned: false,
  });

  // SMS composer form
  const [smsAudience, setSmsAudience] = useState('Learners Owing Fees');
  const [smsBody, setSmsBody] = useState('');

  // Reply state
  const [replyStudentId, setReplyStudentId] = useState<string>(students[0]?.id || '');
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');

  const canPost = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'teacher';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const getRecipientCount = (target: string) => {
    if (target === 'All Parents') return students.length;
    if (target === 'Junior School') return students.filter((s) => s.level === 'Junior School').length;
    if (target === 'Senior School') return students.filter((s) => s.level === 'Senior School').length;
    if (target === 'Learners Owing Fees') return students.filter((s) => s.feeBalance > 0).length;
    return students.filter((s) => s.grade === target).length;
  };

  const unreadCount = messages.filter((m) => !m.read && (m.senderRole === 'parent' || m.senderRole === 'student')).length;

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    addAnnouncement({
      title: annForm.title,
      body: annForm.body,
      audience: annForm.audience,
      pinned: annForm.pinned,
      author: user?.name || 'Admin',
      date: new Date().toISOString().split('T')[0],
    });
    setAnnForm({ title: '', body: '', audience: 'All', pinned: false });
    showToast('📢 Announcement published!');
  };

  const handleSendSMS = (e: React.FormEvent) => {
    e.preventDefault();
    const count = getRecipientCount(smsAudience);
    if (!smsBody.trim() || count === 0) return;
    sendSMS({
      audience: smsAudience,
      recipients: count,
      message: smsBody.trim(),
      sentBy: user?.name || 'Admin',
      date: new Date().toISOString().split('T')[0],
    });
    setSmsBody('');
    showToast(`📱 SMS logged for ${count} parent contact(s) (${smsAudience})`);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find((s) => s.id === replyStudentId);
    if (!st || !replyBody.trim()) return;
    sendMessage({
      studentId: st.id,
      studentName: st.name,
      senderName: user?.name || 'Staff',
      senderRole: user?.role === 'principal' ? 'principal' : user?.role === 'admin' ? 'admin' : 'teacher',
      subject: replySubject.trim() || `Update regarding ${st.name}`,
      body: replyBody.trim(),
      date: new Date().toISOString().split('T')[0],
    });
    setReplySubject('');
    setReplyBody('');
    showToast(`✉️ Message sent to ${st.guardian || st.name}'s portal inbox`);
  };

  const smsTemplates = [
    `Reminder: Clear Term fee balance via M-Pesa Paybill ${schoolProfile.paybill} before end of month.`,
    'Dear Parent, Grade 9 KJSEA mock assessments begin next Monday at 8:00 AM.',
    'You are invited to our CBC Pathway Placement & Progress Forum this Friday at 9:00 AM.',
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">📣 Communications & Parent Messaging Hub</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Post school-wide announcements, send targeted parent SMS notices, and reply to family inbox messages.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'announcements', label: '📢 Bulletins' },
              { id: 'sms', label: '📱 SMS Composer' },
              { id: 'inbox', label: `✉️ Inbox${unreadCount ? ` (${unreadCount})` : ''}` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSubView(t.id as typeof subView)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  subView === t.id ? 'bg-indigo-700 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-view 1: Announcements */}
        {subView === 'announcements' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {canPost && (
              <form onSubmit={handlePostAnnouncement} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 h-fit">
                <h3 className="font-bold text-slate-900">Post New Notice</h3>
                <input
                  required
                  placeholder="Headline *"
                  value={annForm.title}
                  onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <select
                  value={annForm.audience}
                  onChange={(e) => setAnnForm({ ...annForm, audience: e.target.value as Announcement['audience'] })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="All">All (School-Wide)</option>
                  <option value="Junior School">Junior School (G7–9)</option>
                  <option value="Senior School">Senior School (G10–12)</option>
                  <option value="Parents">Parents & Guardians</option>
                  <option value="Staff">Staff Only</option>
                </select>
                <textarea
                  required
                  rows={4}
                  placeholder="Write announcement message..."
                  value={annForm.body}
                  onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={annForm.pinned}
                    onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                  />
                  Pin to Dashboard top notices
                </label>
                <button type="submit" className="w-full bg-indigo-700 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-800 text-sm">
                  Publish Announcement
                </button>
              </form>
            )}

            <div className="lg:col-span-2 space-y-3">
              {announcements.map((a) => (
                <div key={a.id} className="border border-slate-200 rounded-2xl p-4 bg-white hover:border-indigo-300 transition">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {a.pinned && <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">📌 Pinned</span>}
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">{a.audience}</span>
                        <span className="text-[11px] text-slate-400">{a.date}</span>
                      </div>
                      <h4 className="font-bold text-slate-900">{a.title}</h4>
                      <p className="text-sm text-slate-600 mt-1">{a.body}</p>
                      <p className="text-[11px] text-slate-400 mt-2">Posted by {a.author}</p>
                    </div>
                    {canPost && (
                      <button
                        onClick={() => deleteAnnouncement(a.id)}
                        className="text-xs text-red-600 hover:bg-red-50 px-2.5 py-1 rounded-lg font-semibold shrink-0"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sub-view 2: SMS Composer */}
        {subView === 'sms' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleSendSMS} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="font-bold text-slate-900">Compose Parent SMS Broadcast</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Africa&apos;s Talking–compatible local broadcast log (no live SMS charges in browser mode).
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
                <select
                  value={smsAudience}
                  onChange={(e) => setSmsAudience(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option>All Parents</option>
                  <option>Learners Owing Fees</option>
                  <option>Junior School</option>
                  <option>Senior School</option>
                  {ALL_GRADES.map((g) => <option key={g}>{g}</option>)}
                </select>
                <p className="text-xs text-indigo-700 font-semibold mt-1">
                  Recipients matched: {getRecipientCount(smsAudience)} guardian phone number(s)
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Quick Templates</label>
                <div className="flex flex-wrap gap-1.5">
                  {smsTemplates.map((tpl, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setSmsBody(tpl)}
                      className="text-[11px] bg-white border border-slate-300 hover:border-indigo-400 text-slate-700 px-2.5 py-1 rounded-lg"
                    >
                      Template {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message ({smsBody.length}/160 chars)</label>
                <textarea
                  required
                  rows={4}
                  maxLength={320}
                  placeholder="Write SMS content..."
                  value={smsBody}
                  onChange={(e) => setSmsBody(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={getRecipientCount(smsAudience) === 0}
                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2.5 rounded-xl font-bold text-sm"
              >
                📱 Queue & Log SMS Broadcast
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="font-bold text-slate-900">Sent Broadcast History</h3>
              {smsLogs.map((log) => (
                <div key={log.id} className="border border-slate-200 rounded-2xl p-4 bg-white">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      ✓ {log.status} • {log.recipients} recipient(s)
                    </span>
                    <span className="text-[11px] text-slate-400">{log.date}</span>
                  </div>
                  <p className="text-xs font-bold text-indigo-700 mb-1">To: {log.audience}</p>
                  <p className="text-sm text-slate-700">{log.message}</p>
                  <p className="text-[11px] text-slate-400 mt-2">Sent by {log.sentBy}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sub-view 3: Two-Way Inbox */}
        {subView === 'inbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleSendReply} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 h-fit">
              <h3 className="font-bold text-slate-900">Send Family Message</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Regarding Learner</label>
                <select
                  value={replyStudentId}
                  onChange={(e) => setReplyStudentId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.grade}) — {s.guardian}</option>
                  ))}
                </select>
              </div>
              <input
                placeholder="Subject"
                value={replySubject}
                onChange={(e) => setReplySubject(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <textarea
                required
                rows={4}
                placeholder="Write message to parent/student portal..."
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button type="submit" className="w-full bg-indigo-700 hover:bg-indigo-800 text-white py-2.5 rounded-xl font-bold text-sm">
                Send Message
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  onClick={() => !m.read && markMessageRead(m.id)}
                  className={`border rounded-2xl p-4 cursor-pointer transition ${
                    !m.read
                      ? 'border-indigo-400 bg-indigo-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${
                        m.senderRole === 'parent' || m.senderRole === 'student'
                          ? 'bg-teal-100 text-teal-700'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {m.senderRole}
                      </span>
                      <span className="font-bold text-sm text-slate-900">{m.senderName}</span>
                      <span className="text-xs text-slate-500">re: {m.studentName}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{m.date} {!m.read && '• Unread'}</span>
                  </div>
                  <p className="font-semibold text-sm text-slate-800">{m.subject}</p>
                  <p className="text-sm text-slate-600 mt-1">{m.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
