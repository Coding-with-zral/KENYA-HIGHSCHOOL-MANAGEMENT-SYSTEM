'use client';

import { useAuthStore } from '@/store/authStore';

interface NavigationTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const ALL_TABS = [
  { name: 'dashboard', icon: '📊', label: 'Dashboard', roles: ['admin', 'principal', 'teacher', 'accountant', 'librarian', 'warden', 'driver'] },
  { name: 'students', icon: '👨‍🎓', label: 'Students', roles: ['admin', 'principal', 'teacher'] },
  { name: 'teachers', icon: '👨‍🏫', label: 'Teachers', roles: ['admin', 'principal'] },
  { name: 'finance', icon: '💰', label: 'Finance', roles: ['admin', 'principal', 'accountant'] },
  { name: 'attendance', icon: '✅', label: 'Attendance', roles: ['admin', 'principal', 'teacher'] },
  { name: 'exams', icon: '📝', label: 'Exams', roles: ['admin', 'principal', 'teacher'] },
  { name: 'library', icon: '📚', label: 'Library', roles: ['admin', 'principal', 'teacher', 'librarian'] },
  { name: 'hostel', icon: '🏢', label: 'Hostel', roles: ['admin', 'principal', 'teacher', 'warden'] },
  { name: 'transport', icon: '🚌', label: 'Transport', roles: ['admin', 'principal', 'driver'] },
  { name: 'settings', icon: '⚙️', label: 'Settings', roles: ['admin'] },
];

export default function NavigationTabs({ activeTab, setActiveTab }: NavigationTabsProps) {
  const { user } = useAuthStore();
  const role = user?.role || 'teacher';

  const visibleTabs = ALL_TABS.filter((t) => t.roles.includes(role));

  return (
    <div className="bg-white rounded-2xl shadow-md p-3 overflow-x-auto sticky top-[88px] z-40">
      <div className="flex gap-2 min-w-max">
        {visibleTabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => setActiveTab(tab.name)}
            className={`px-4 py-2.5 rounded-xl font-semibold transition whitespace-nowrap flex items-center gap-2 text-sm ${
              activeTab === tab.name
                ? 'bg-indigo-700 text-white shadow-lg'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
