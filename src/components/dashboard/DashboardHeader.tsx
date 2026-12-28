'use client';

import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useSchoolStore } from '@/store/schoolStore';
import { useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';

interface DashboardHeaderProps {
  onMenuClick?: () => void;
  setActiveTab?: (tab: string) => void;
  title?: string;
  subtitle?: string;
  showMenuButton?: boolean;
}

export default function DashboardHeader({
  onMenuClick,
  setActiveTab,
  title,
  subtitle,
  showMenuButton = true,
}: DashboardHeaderProps) {
  const { user, logout } = useAuthStore();
  const { dark, toggleDark } = useThemeStore();
  const { schoolProfile, students, teachers, books, routes, announcements, cslProjects, messages } = useSchoolStore();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const isRestrictedPortal = user?.role === 'student' || user?.role === 'parent';

  const headerTitle = title || schoolProfile.name;
  const headerSubtitle = subtitle || `${schoolProfile.term} • Junior School (G7–9) & Senior School (G10–12)`;

  const pendingFeesCount = students.filter((s) => s.feeBalance > 0).length;
  const maintenanceBuses = routes.filter((r) => r.status === 'Maintenance').length;
  const pendingCSL = cslProjects.filter((p) => p.status === 'Submitted').length;
  const unreadInbox = messages.filter((m) => !m.read && (m.senderRole === 'parent' || m.senderRole === 'student')).length;

  const notifications = isRestrictedPortal
    ? [
        { icon: '🧭', text: `${schoolProfile.term} CBC assessment schedules are live.` },
        { icon: '🤝', text: 'Community Service Learning logs are due on 20th July.' },
        { icon: '💳', text: `M-Pesa Paybill ${schoolProfile.paybill} is active for fees.` },
      ]
    : [
        { icon: '💰', text: `${pendingFeesCount} learners currently have outstanding fee balances.` },
        { icon: '✉️', text: `${unreadInbox} unread family message(s) in Communications inbox.` },
        { icon: '🤝', text: `${pendingCSL} CSL project portfolio(s) awaiting faculty approval.` },
        ...(maintenanceBuses > 0
          ? [{ icon: '🚌', text: `${maintenanceBuses} transport bus(es) currently under maintenance.` }]
          : []),
      ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || isRestrictedPortal) return [];
    const items: { label: string; sub: string; icon: string; tab: string }[] = [];

    students
      .filter((s) => s.name.toLowerCase().includes(q) || s.admission.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((s) => items.push({ label: s.name, sub: `${s.grade} • ${s.admission}`, icon: '👨‍🎓', tab: 'students' }));

    teachers
      .filter((t) => t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((t) => items.push({ label: t.name, sub: `Teacher • ${t.subject}`, icon: '👨‍🏫', tab: 'teachers' }));

    books
      .filter((b) => b.title.toLowerCase().includes(q) || b.subject.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((b) => items.push({ label: b.title, sub: `Library • ${b.subject}`, icon: '📚', tab: 'library' }));

    routes
      .filter((r) => r.name.toLowerCase().includes(q) || r.busPlate.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((r) => items.push({ label: r.name, sub: `Bus ${r.busPlate}`, icon: '🚌', tab: 'transport' }));

    announcements
      .filter((a) => a.title.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((a) => items.push({ label: a.title, sub: `Notice • ${a.audience}`, icon: '📢', tab: 'comms' }));

    return items.slice(0, 8);
  }, [searchQuery, isRestrictedPortal, students, teachers, books, routes, announcements]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getRoleIcon = (role?: string) => {
    const icons: Record<string, string> = {
      admin: '👨‍💼',
      principal: '🎓',
      teacher: '👨‍🏫',
      student: '👨‍🎓',
      parent: '👨‍👩‍👧',
      accountant: '💼',
      librarian: '📚',
      warden: '🏢',
      driver: '🚌',
    };
    return icons[role?.toLowerCase() || 'admin'] || '👤';
  };

  return (
    <>
      <header className="no-print bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 md:px-6 py-3.5 sticky top-0 z-40">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {showMenuButton && (
              <button
                onClick={onMenuClick}
                className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
                aria-label="Open menu"
              >
                <span className="text-lg">☰</span>
              </button>
            )}
            <div className="min-w-0">
              <h1 className="text-base md:text-xl font-bold text-slate-900 dark:text-white truncate">{headerTitle}</h1>
              <p className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 truncate">{headerSubtitle}</p>
            </div>
          </div>

          {/* Global Quick Search (Staff) */}
          {!isRestrictedPortal && (
            <div className="hidden md:block relative flex-1 max-w-sm mx-4">
              <input
                type="text"
                placeholder="🔍 Quick search learners, staff, books, routes..."
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {searchOpen && searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-2 z-50">
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-slate-500 p-3 text-center">No matching records found.</p>
                  ) : (
                    searchResults.map((item, idx) => (
                      <button
                        key={idx}
                        onMouseDown={() => {
                          if (setActiveTab) setActiveTab(item.tab);
                          setSearchQuery('');
                          setSearchOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-slate-800 text-left transition"
                      >
                        <span className="text-base">{item.icon}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.label}</p>
                          <p className="text-[11px] text-slate-500 truncate">{item.sub}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDark}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 transition text-sm font-semibold flex items-center gap-1.5"
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle dark mode"
            >
              <span>{dark ? '☀️' : '🌙'}</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setDropdownOpen(false);
                }}
                className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                aria-label="Notifications"
              >
                <span className="text-base">🔔</span>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-50">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-sm">Notifications</p>
                    <button onClick={() => setNotifOpen(false)} className="text-xs text-slate-400 hover:text-slate-700">
                      Close
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {notifications.map((n, idx) => (
                      <div
                        key={idx}
                        className="flex gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <span className="text-sm">{n.icon}</span>
                        <span>{n.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setDropdownOpen(!dropdownOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white px-3 py-2 rounded-xl transition shadow-sm"
              >
                <span className="text-base">{getRoleIcon(user?.role)}</span>
                <span className="hidden sm:inline text-sm font-semibold max-w-[110px] truncate">{user?.name || 'User'}</span>
                <span className="hidden xl:inline text-[11px] bg-white/20 px-2 py-0.5 rounded-full capitalize">{user?.role}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-700">
                    <p className="font-bold text-sm">{user?.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => { setShowProfile(true); setDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm"
                  >
                    👤 My Profile
                  </button>
                  {!isRestrictedPortal && user?.role === 'admin' && setActiveTab && (
                    <button
                      onClick={() => { setActiveTab('settings'); setDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm"
                    >
                      ⚙️ Settings & Users
                    </button>
                  )}
                  <button
                    onClick={() => { toggleDark(); setDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm"
                  >
                    {dark ? '☀️ Light Mode' : '🌙 Dark Mode'}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-sm border-t border-slate-200 dark:border-slate-700 mt-1"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Profile Modal */}
      {showProfile && (
        <div className="no-print fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 w-full max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-2xl">
                {getRoleIcon(user?.role)}
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">{user?.name}</h3>
                <p className="text-xs text-slate-500 capitalize">{user?.role} Account</p>
              </div>
            </div>
            <div className="space-y-2 text-sm bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
              <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="font-medium">{user?.email}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">School</span><span className="font-medium">{schoolProfile.name}</span></div>
              {user?.subject && <div className="flex justify-between"><span className="text-slate-500">Subject</span><span className="font-medium">{user.subject}</span></div>}
            </div>
            <button onClick={() => setShowProfile(false)} className="w-full mt-4 bg-indigo-700 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-800 transition">
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}