'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function DashboardHeader() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getRoleIcon = (role?: string) => {
    const icons: Record<string, string> = {
      admin: '👨‍💼',
      principal: '👨‍🏫',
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
    <header className="bg-indigo-700 text-white p-6 shadow-lg sticky top-0 z-50">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 max-w-7xl mx-auto">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kenya High School Management System</h1>
          <p className="text-indigo-100 mt-1 text-sm md:text-base">Smart Digital Platform for Kenyan Secondary Schools</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Notification Bell */}
          <button className="relative p-2 hover:bg-indigo-600 rounded-lg transition">
            <span className="text-xl">🔔</span>
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg transition"
            >
              <span className="text-xl">{getRoleIcon(user?.role)}</span>
              <span className="hidden sm:inline text-sm font-semibold">{user?.name || 'User'}</span>
              <span className="text-xs bg-indigo-500 px-2 py-1 rounded">{user?.role}</span>
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-slate-900 rounded-lg shadow-xl py-2">
                <div className="px-4 py-2 border-b border-slate-200">
                  <p className="font-semibold text-sm">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <button className="w-full text-left px-4 py-2 hover:bg-slate-100 text-sm">👤 Profile</button>
                <button className="w-full text-left px-4 py-2 hover:bg-slate-100 text-sm">⚙️ Settings</button>
                <button className="w-full text-left px-4 py-2 hover:bg-slate-100 text-sm">❓ Help</button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm border-t border-slate-200 mt-2"
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}