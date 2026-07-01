'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import NavigationTabs from '@/components/dashboard/NavigationTabs';
import DashboardSection from '@/components/dashboard/DashboardSection';
import StudentsSection from '@/components/dashboard/StudentsSection';
import TeachersSection from '@/components/dashboard/TeachersSection';
import FinanceSection from '@/components/dashboard/FinanceSection';
import AttendanceSection from '@/components/dashboard/AttendanceSection';
import ExamsSection from '@/components/dashboard/ExamsSection';
import LibrarySection from '@/components/dashboard/LibrarySection';
import HostelSection from '@/components/dashboard/HostelSection';
import TransportSection from '@/components/dashboard/TransportSection';
import SettingsSection from '@/components/dashboard/SettingsSection';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!user) router.push('/login');
  }, [user, router]);

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-700 mx-auto mb-4"></div>
          <p className="text-slate-700 text-lg font-semibold">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  // Role-based tab restrictions — students can only see dashboard
  const isStudent = user.role === 'student';

  return (
    <div className="min-h-screen bg-slate-100">
      <DashboardHeader />
      <main className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
        {!isStudent && (
          <NavigationTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        )}

        {(activeTab === 'dashboard' || isStudent) && <DashboardSection setActiveTab={setActiveTab} />}
        {activeTab === 'students' && !isStudent && <StudentsSection />}
        {activeTab === 'teachers' && !isStudent && <TeachersSection />}
        {activeTab === 'finance' && !isStudent && <FinanceSection />}
        {activeTab === 'attendance' && !isStudent && <AttendanceSection />}
        {activeTab === 'exams' && !isStudent && <ExamsSection />}
        {activeTab === 'library' && !isStudent && <LibrarySection />}
        {activeTab === 'hostel' && !isStudent && <HostelSection />}
        {activeTab === 'transport' && !isStudent && <TransportSection />}
        {activeTab === 'settings' && !isStudent && <SettingsSection />}
      </main>
    </div>
  );
}
