'use client';

import { useAuthStore } from '@/store/authStore';
import { useSchoolStore } from '@/store/schoolStore';

interface SidebarNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const STAFF_TABS = [
  { name: 'dashboard', icon: '📊', label: 'Dashboard', roles: ['admin', 'principal', 'teacher', 'accountant', 'librarian', 'warden', 'driver'] },
  { name: 'curriculum', icon: '🧭', label: 'CBC Pathways', roles: ['admin', 'principal', 'teacher'] },
  { name: 'students', icon: '👨‍🎓', label: 'Learners', roles: ['admin', 'principal', 'teacher'] },
  { name: 'teachers', icon: '👨‍🏫', label: 'Faculty & Staff', roles: ['admin', 'principal'] },
  { name: 'exams', icon: '📝', label: 'CBC Assessments', roles: ['admin', 'principal', 'teacher'] },
  { name: 'reports', icon: '📄', label: 'Report Cards', roles: ['admin', 'principal', 'teacher'] },
  { name: 'timetable', icon: '🗓️', label: 'Timetable & Events', roles: ['admin', 'principal', 'teacher'] },
  { name: 'attendance', icon: '✅', label: 'Attendance', roles: ['admin', 'principal', 'teacher'] },
  { name: 'comms', icon: '📣', label: 'Communications', roles: ['admin', 'principal', 'teacher', 'accountant'] },
  { name: 'welfare', icon: '🏅', label: 'Welfare & Clubs', roles: ['admin', 'principal', 'teacher', 'warden'] },
  { name: 'finance', icon: '💰', label: 'Finance & M-Pesa', roles: ['admin', 'principal', 'accountant'] },
  { name: 'library', icon: '📚', label: 'Library', roles: ['admin', 'principal', 'teacher', 'librarian'] },
  { name: 'hostel', icon: '🏢', label: 'Hostel', roles: ['admin', 'principal', 'teacher', 'warden'] },
  { name: 'transport', icon: '🚌', label: 'Transport', roles: ['admin', 'principal', 'driver'] },
  { name: 'settings', icon: '⚙️', label: 'Settings & Users', roles: ['admin'] },
];

export default function SidebarNav({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
}: SidebarNavProps) {
  const { user } = useAuthStore();
  const { students, schoolProfile } = useSchoolStore();
  const role = user?.role || 'teacher';

  const visibleTabs = STAFF_TABS.filter((t) => t.roles.includes(role));
  const jssCount = students.filter((s) => s.level === 'Junior School').length;
  const sssCount = students.filter((s) => s.level === 'Senior School').length;

  const handleSelect = (tabName: string) => {
    setActiveTab(tabName);
    setMobileOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-700 to-teal-600 flex items-center justify-center text-white text-xl shadow-md shrink-0">
            {schoolProfile.logoEmoji}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white leading-tight text-sm truncate">{schoolProfile.name}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{schoolProfile.term}</p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-500 hover:text-slate-800 dark:hover:text-white text-xl px-1"
          aria-label="Close navigation menu"
        >
          ×
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleTabs.map((tab) => {
          const active = activeTab === tab.name;
          return (
            <button
              key={tab.name}
              onClick={() => handleSelect(tab.name)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition text-left ${
                active
                  ? 'bg-indigo-700 text-white shadow-md shadow-indigo-700/20'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="text-base">{tab.icon}</span>
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Enrollment Split
          </p>
          <div className="flex justify-between text-xs font-semibold mb-1">
            <span className="text-teal-700 dark:text-teal-400">JSS (G7–9)</span>
            <span className="text-slate-900 dark:text-white">{jssCount}</span>
          </div>
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-indigo-700 dark:text-indigo-400">SSS (G10–12)</span>
            <span className="text-slate-900 dark:text-white">{sssCount}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30">
        {navContent}
      </aside>
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">{navContent}</div>
        </div>
      )}
    </>
  );
}
