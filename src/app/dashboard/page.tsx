'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SidebarNav from '@/components/dashboard/SidebarNav';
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
import CurriculumSection from '@/components/dashboard/CurriculumSection';
import ReportCardsSection from '@/components/dashboard/ReportCardsSection';
import TimetableSection from '@/components/dashboard/TimetableSection';
import CommunicationsSection from '@/components/dashboard/CommunicationsSection';
import WelfareClubsSection from '@/components/dashboard/WelfareClubsSection';
import StudentParentPortal from '@/components/dashboard/StudentParentPortal';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!user) router.push('/login');
  }, [user, router]);

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-700 mx-auto mb-4"></div>
          <p className="text-slate-700 dark:text-slate-300 text-lg font-semibold">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  const isPortalRole = user.role === 'student' || user.role === 'parent';

  if (isPortalRole) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
        <DashboardHeader
          showMenuButton={false}
          title={user.role === 'parent' ? 'Parent & Guardian Portal' : 'Learner Portal'}
          subtitle="Private CBC Progress, Report Cards, Fees & Timetable"
        />
        <main className="p-4 md:p-6 max-w-7xl mx-auto">
          <p role="note" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Demo only • Sample data and browser-local changes. Do not enter real student, staff, or financial information.</p>
          <StudentParentPortal />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex">
      <SidebarNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          onMenuClick={() => setMobileOpen(true)}
          setActiveTab={setActiveTab}
        />

        <main className="p-4 md:p-6 space-y-6 max-w-7xl w-full mx-auto">
          <p role="note" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Demo only • Sample data and browser-local changes. Do not enter real student, staff, or financial information.</p>
          {activeTab === 'dashboard' && <DashboardSection setActiveTab={setActiveTab} />}
          {activeTab === 'curriculum' && <CurriculumSection />}
          {activeTab === 'students' && <StudentsSection />}
          {activeTab === 'teachers' && <TeachersSection />}
          {activeTab === 'finance' && <FinanceSection />}
          {activeTab === 'attendance' && <AttendanceSection />}
          {activeTab === 'exams' && <ExamsSection />}
          {activeTab === 'reports' && <ReportCardsSection />}
          {activeTab === 'timetable' && <TimetableSection />}
          {activeTab === 'library' && <LibrarySection />}
          {activeTab === 'hostel' && <HostelSection />}
          {activeTab === 'transport' && <TransportSection />}
          {activeTab === 'comms' && <CommunicationsSection />}
          {activeTab === 'welfare' && <WelfareClubsSection />}
          {activeTab === 'settings' && <SettingsSection />}
        </main>
      </div>
    </div>
  );
}
