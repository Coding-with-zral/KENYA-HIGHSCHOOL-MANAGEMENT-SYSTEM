'use client';

interface NavigationTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function NavigationTabs({ activeTab, setActiveTab }: NavigationTabsProps) {
  const tabs = [
    { name: 'dashboard', icon: '📊', label: 'Dashboard' },
    { name: 'students', icon: '👨‍🎓', label: 'Students' },
    { name: 'teachers', icon: '👨‍🏫', label: 'Teachers' },
    { name: 'finance', icon: '💰', label: 'Finance' },
    { name: 'attendance', icon: '✅', label: 'Attendance' },
    { name: 'exams', icon: '📝', label: 'Exams' },
    { name: 'library', icon: '📚', label: 'Library' },
    { name: 'hostel', icon: '🏢', label: 'Hostel' },
    { name: 'transport', icon: '🚌', label: 'Transport' },
    { name: 'settings', icon: '⚙️', label: 'Settings' },
  ];

  return (
    <div className="bg-white rounded-3xl shadow-md p-4 overflow-x-auto sticky top-20 z-40">
      <div className="flex gap-3 min-w-max">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => setActiveTab(tab.name)}
            className={`px-4 py-3 rounded-xl font-semibold transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === tab.name
                ? 'bg-indigo-700 text-white shadow-lg'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}