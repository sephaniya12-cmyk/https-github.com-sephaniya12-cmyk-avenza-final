import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MedicalRecordLibrary } from './components/MedicalRecordLibrary';
import { MedicationManager } from './components/MedicationManager';
import { AppointmentManager } from './components/AppointmentManager';
import { TimelineView } from './components/TimelineView';
import { EmergencyCardModal } from './components/EmergencyCardModal';
import { CaregiverManager } from './components/CaregiverManager';
import { PrivacyAuditView } from './components/PrivacyAuditView';
import { TalkToAvenzaModal } from './components/TalkToAvenzaModal';
import { UserGuide } from './components/UserGuide';
import { AccessibilityDrawer } from './components/AccessibilityDrawer';
import { MedicalRecordUploadModal } from './components/MedicalRecordUploadModal';
import { AuthModal } from './components/AuthModal';
import { ProfileSetupModal } from './components/ProfileSetupModal';
import { EditProfileModal } from './components/EditProfileModal';

const MainLayout: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    user,
    isDemoMode,
    timeline,
    isEditProfileOpen,
    setIsEditProfileOpen,
  } = useApp();

  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const lastTimelineEvent = timeline[0];
  const needsOnboarding = Boolean(user && !isDemoMode && !user.profile?.onboardingCompleted);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-800 selection:bg-teal-500 selection:text-white">
      {/* Top Clean Minimalism Navigation */}
      <Navbar />

      {/* Main Workspace Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto overflow-hidden">
        {/* Sidebar */}
        <Sidebar onOpenUpload={() => setIsUploadOpen(true)} />

        {/* Dynamic Center Stage */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 overflow-y-auto max-w-5xl">
          {activeTab === 'dashboard' && <Dashboard onOpenUpload={() => setIsUploadOpen(true)} />}
          {activeTab === 'records' && (
            <MedicalRecordLibrary onOpenUpload={() => setIsUploadOpen(true)} />
          )}
          {activeTab === 'medications' && <MedicationManager />}
          {activeTab === 'appointments' && <AppointmentManager />}
          {activeTab === 'timeline' && <TimelineView />}
          {activeTab === 'emergencyCard' && <EmergencyCardModal />}
          {activeTab === 'caregiver' && <CaregiverManager />}
          {activeTab === 'privacyAudit' && <PrivacyAuditView />}
          {activeTab === 'talkToAvenza' && <TalkToAvenzaModal />}
          {activeTab === 'userGuide' && <UserGuide />}
        </main>
      </div>

      {/* Clean Minimalism Footer Strip */}
      <footer className="h-10 bg-white border-t border-slate-200 px-4 sm:px-8 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0 z-30">
        <span className="truncate max-w-[280px] sm:max-w-none">
          Health Timeline: {lastTimelineEvent ? `Latest event ${lastTimelineEvent.date}` : 'Active'}
        </span>
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => setActiveTab('userGuide')}
            className="hover:text-slate-600 cursor-pointer"
          >
            User Guide
          </button>
          <button
            onClick={() => setActiveTab('emergencyCard')}
            className="hover:text-slate-600 cursor-pointer hidden sm:inline"
          >
            Medical ID
          </button>
          <span className="text-slate-300 hidden sm:inline">•</span>
          <span className="text-teal-600 font-semibold lowercase tracking-normal">
            avenza v2.0
          </span>
        </div>
      </footer>

      {/* Global Modals & Drawers */}
      <MedicalRecordUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
      />
      <AccessibilityDrawer />

      {/* Auth Modal (when not logged in) */}
      {!user && !isDemoMode && <AuthModal />}

      {/* First-time Profile Setup Modal (when authenticated but onboarding not completed) */}
      {needsOnboarding && <ProfileSetupModal isOpen={needsOnboarding} />}

      {/* Edit Profile Modal (when requested by user anywhere in the app) */}
      {isEditProfileOpen && (
        <EditProfileModal
          isOpen={isEditProfileOpen}
          onClose={() => setIsEditProfileOpen(false)}
        />
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
