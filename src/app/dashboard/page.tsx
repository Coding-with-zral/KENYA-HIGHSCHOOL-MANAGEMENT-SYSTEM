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
    if (!user) {
      router.push('/login');
    }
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

  return (
    <div className="min-h-screen bg-slate-100">
      <DashboardHeader />
      
      <main className="p-6 space-y-8 max-w-7xl mx-auto">
        <NavigationTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        
        {activeTab === 'dashboard' && <DashboardSection />}
        {activeTab === 'students' && <StudentsSection />}
        {activeTab === 'teachers' && <TeachersSection />}
        {activeTab === 'finance' && <FinanceSection />}
        {activeTab === 'attendance' && <AttendanceSection />}
        {activeTab === 'exams' && <ExamsSection />}
        {activeTab === 'library' && <LibrarySection />}
        {activeTab === 'hostel' && <HostelSection />}
        {activeTab === 'transport' && <TransportSection />}
        {activeTab === 'settings' && <SettingsSection />}
      </main>
    </div>
  );
}