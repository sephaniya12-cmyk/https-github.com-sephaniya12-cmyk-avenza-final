import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  MedicalRecord,
  Medication,
  Appointment,
  Caregiver,
  TimelineEvent,
  InAppNotification,
  LanguageCode,
  AccessibilitySettings,
  PatientProfile,
  AuditLog,
  HealthcareProviderShare,
  MedicationConflict,
  MedicationDoseLog,
} from '../types';
import { calculateDeterministicAge } from '../utils/age';
import {
  DEMO_PROFILE,
  DEMO_MEDICATIONS,
  DEMO_APPOINTMENTS,
  DEMO_RECORDS,
  DEMO_CAREGIVERS,
  DEMO_TIMELINE,
  DEMO_NOTIFICATIONS,
  DEMO_AUDIT_LOGS,
  DEMO_PROVIDER_SHARES,
  DEMO_DOSE_LOGS,
} from '../data/demoData';
import { getTranslation, translations } from '../i18n/translations';

interface AppContextType {
  user: User | null;
  token: string | null;
  isDemoMode: boolean;
  activeTab: string;
  language: LanguageCode;
  t: typeof translations.en;
  accessibility: AccessibilitySettings;
  isAccessibilityOpen: boolean;
  isEditProfileOpen: boolean;
  isElderPromptDismissed: boolean;
  records: MedicalRecord[];
  medications: Medication[];
  appointments: Appointment[];
  caregivers: Caregiver[];
  providerShares: HealthcareProviderShare[];
  doseLogs: MedicationDoseLog[];
  medicationConflicts: MedicationConflict[];
  timeline: TimelineEvent[];
  notifications: InAppNotification[];
  auditLogs: AuditLog[];
  unreadNotificationCount: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  setActiveTab: (tab: string) => void;
  setLanguage: (lang: LanguageCode) => void;
  setAccessibility: (settings: Partial<AccessibilitySettings>) => void;
  setIsAccessibilityOpen: (open: boolean) => void;
  setIsEditProfileOpen: (open: boolean) => void;
  dismissElderPrompt: () => void;
  enableElderMode: () => void;
  toggleDemoMode: (enableDemo?: boolean) => void;
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<PatientProfile>) => Promise<boolean>;

  // Data Actions
  fetchData: () => Promise<void>;
  addRecord: (recordData: Partial<MedicalRecord>) => Promise<boolean>;
  stageRecord: (recordData: Partial<MedicalRecord>) => Promise<boolean>;
  verifyRecord: (id: string, updates: Partial<MedicalRecord>) => Promise<boolean>;
  discardRecord: (id: string) => Promise<boolean>;
  deleteRecord: (id: string) => Promise<boolean>;
  addMedication: (medData: Partial<Medication>) => Promise<boolean>;
  updateMedication: (id: string, updates: Partial<Medication>) => Promise<boolean>;
  deleteMedication: (id: string) => Promise<boolean>;
  toggleMedicationStatus: (id: string, isActive: boolean) => Promise<boolean>;
  takeMedicationDose: (id: string) => Promise<boolean>;
  resolveMedicationConflict: (conflictId: string, action: 'keep_current' | 'update_medication', newDosage?: string) => Promise<boolean>;
  addAppointment: (apptData: Partial<Appointment>) => Promise<boolean>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<boolean>;
  deleteAppointment: (id: string) => Promise<boolean>;
  addCaregiver: (cgData: Partial<Caregiver>) => Promise<boolean>;
  updateCaregiverStatus: (id: string, status: 'approved' | 'pending' | 'revoked') => Promise<boolean>;
  deleteCaregiver: (id: string) => Promise<boolean>;
  createProviderShare: (shareData: Partial<HealthcareProviderShare>, durationHours?: number) => Promise<HealthcareProviderShare | null>;
  revokeProviderShare: (id: string) => Promise<boolean>;
  triggerBreakGlassAccess: (requesterRole: string, note?: string) => Promise<{ success: boolean; emergencyToken?: string }>;
  markNotificationsAsRead: (id?: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
  setError: (err: string | null) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  largeText: false,
  largeButtons: false,
  highContrast: false,
  reducedMotion: false,
  elderFriendlyMode: false,
  simplifiedUI: false,
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    return sessionStorage.getItem('avenza_auth_token');
  });

  const [user, setUser] = useState<User | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('avenza_language') as LanguageCode;
    return saved || 'en';
  });

  const [accessibility, setAccessibilityState] = useState<AccessibilitySettings>(() => {
    const saved = localStorage.getItem('avenza_accessibility');
    if (saved) {
      try {
        return { ...DEFAULT_ACCESSIBILITY, ...JSON.parse(saved) };
      } catch (e) {
        return DEFAULT_ACCESSIBILITY;
      }
    }
    return DEFAULT_ACCESSIBILITY;
  });

  const [isAccessibilityOpen, setIsAccessibilityOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isElderPromptDismissed, setIsElderPromptDismissed] = useState(() => {
    return localStorage.getItem('avenza_elder_prompt_dismissed') === 'true';
  });

  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [providerShares, setProviderShares] = useState<HealthcareProviderShare[]>([]);
  const [doseLogs, setDoseLogs] = useState<MedicationDoseLog[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const t = getTranslation(language);

  // Apply RTL direction to DOM when Arabic is selected
  useEffect(() => {
    const isRtl = language === 'ar';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Apply Accessibility classes to Root
  useEffect(() => {
    const root = document.documentElement;
    if (accessibility.largeText || accessibility.elderFriendlyMode) {
      root.classList.add('accessibility-large-text');
    } else {
      root.classList.remove('accessibility-large-text');
    }

    if (accessibility.elderFriendlyMode) {
      root.classList.add('accessibility-elder-mode');
    } else {
      root.classList.remove('accessibility-elder-mode');
    }

    if (accessibility.largeButtons || accessibility.elderFriendlyMode) {
      root.classList.add('accessibility-large-buttons');
    } else {
      root.classList.remove('accessibility-large-buttons');
    }

    if (accessibility.highContrast) {
      root.classList.add('accessibility-high-contrast');
    } else {
      root.classList.remove('accessibility-high-contrast');
    }

    if (accessibility.reducedMotion) {
      root.classList.add('accessibility-reduced-motion');
    } else {
      root.classList.remove('accessibility-reduced-motion');
    }
  }, [accessibility]);

  // Check initial session
  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      if (token) {
        try {
          const res = await fetch('/api/auth/session', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            if (data.user.profile?.preferredLanguage) {
              setLanguageState(data.user.profile.preferredLanguage);
            }
            if (data.user.profile?.accessibility) {
              setAccessibilityState((prev) => ({ ...prev, ...data.user.profile.accessibility }));
            }
          } else {
            sessionStorage.removeItem('avenza_auth_token');
            setToken(null);
            setUser(null);
          }
        } catch (e) {
          console.error('Session validation error:', e);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, [token]);

  // Fetch or sync data when user or demo mode changes
  const fetchData = async () => {
    if (isDemoMode) {
      setRecords(DEMO_RECORDS);
      setMedications(DEMO_MEDICATIONS);
      setAppointments(DEMO_APPOINTMENTS);
      setCaregivers(DEMO_CAREGIVERS);
      setProviderShares(DEMO_PROVIDER_SHARES);
      setDoseLogs(DEMO_DOSE_LOGS);
      setTimeline(DEMO_TIMELINE);
      setNotifications(DEMO_NOTIFICATIONS);
      setAuditLogs(DEMO_AUDIT_LOGS);
      return;
    }

    if (!token || !user) {
      setRecords([]);
      setMedications([]);
      setAppointments([]);
      setCaregivers([]);
      setProviderShares([]);
      setDoseLogs([]);
      setTimeline([]);
      setNotifications([]);
      setAuditLogs([]);
      return;
    }

    try {
      const authHeader = { Authorization: `Bearer ${token}` };
      const [recsRes, medsRes, apptsRes, cgsRes, tlRes, notifsRes, auditRes, sharesRes, doseRes] = await Promise.all([
        fetch('/api/records', { headers: authHeader }),
        fetch('/api/medications', { headers: authHeader }),
        fetch('/api/appointments', { headers: authHeader }),
        fetch('/api/caregivers', { headers: authHeader }),
        fetch('/api/timeline', { headers: authHeader }),
        fetch('/api/notifications', { headers: authHeader }),
        fetch('/api/audit-logs', { headers: authHeader }),
        fetch('/api/provider-shares', { headers: authHeader }),
        fetch('/api/medications/dose-logs', { headers: authHeader }),
      ]);

      if (recsRes.ok) {
        const data = await recsRes.json();
        setRecords(data.records || []);
      }
      if (medsRes.ok) {
        const data = await medsRes.json();
        setMedications(data.medications || []);
      }
      if (apptsRes.ok) {
        const data = await apptsRes.json();
        setAppointments(data.appointments || []);
      }
      if (cgsRes.ok) {
        const data = await cgsRes.json();
        setCaregivers(data.caregivers || []);
      }
      if (sharesRes.ok) {
        const data = await sharesRes.json();
        setProviderShares(data.shares || []);
      }
      if (doseRes.ok) {
        const data = await doseRes.json();
        setDoseLogs(data.logs || []);
      }
      if (tlRes.ok) {
        const data = await tlRes.json();
        setTimeline(data.timeline || []);
      }
      if (notifsRes.ok) {
        const data = await notifsRes.json();
        setNotifications(data.notifications || []);
      }
      if (auditRes.ok) {
        const data = await auditRes.json();
        setAuditLogs(data.auditLogs || []);
      }
    } catch (err) {
      console.error('Failed to fetch data from API:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, token, isDemoMode]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('avenza_language', lang);
    if (user && token && !isDemoMode) {
      fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ preferredLanguage: lang }),
      }).catch(console.error);
    }
  };

  const setAccessibility = (settings: Partial<AccessibilitySettings>) => {
    setAccessibilityState((prev) => {
      const updated = { ...prev, ...settings };
      localStorage.setItem('avenza_accessibility', JSON.stringify(updated));
      if (user && token && !isDemoMode) {
        fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ accessibility: updated }),
        }).catch(console.error);
      }
      return updated;
    });
  };

  const dismissElderPrompt = () => {
    setIsElderPromptDismissed(true);
    localStorage.setItem('avenza_elder_prompt_dismissed', 'true');
  };

  const enableElderMode = () => {
    setAccessibility({
      elderFriendlyMode: true,
      largeText: true,
      largeButtons: true,
    });
    dismissElderPrompt();
  };

  const toggleDemoMode = (enableDemo?: boolean) => {
    const nextState = enableDemo !== undefined ? enableDemo : !isDemoMode;
    setIsDemoMode(nextState);
    if (nextState) {
      setUser({
        id: 'demo-user',
        email: 'demo.patient@avenza.health',
        profile: DEMO_PROFILE,
        isDemo: true,
        createdAt: '2026-01-01T00:00:00Z',
      });
      setRecords(DEMO_RECORDS);
      setMedications(DEMO_MEDICATIONS);
      setAppointments(DEMO_APPOINTMENTS);
      setCaregivers(DEMO_CAREGIVERS);
      setTimeline(DEMO_TIMELINE);
      setNotifications(DEMO_NOTIFICATIONS);
      setAuditLogs(DEMO_AUDIT_LOGS);
    } else {
      if (token) {
        fetch('/api/auth/session', { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => r.json())
          .then((d) => {
            setUser(d.user);
            fetchData();
          })
          .catch(() => {
            setUser(null);
          });
      } else {
        setUser(null);
      }
    }
  };

  const login = (newToken: string, newUser: User) => {
    setIsDemoMode(false);
    sessionStorage.setItem('avenza_auth_token', newToken);
    setToken(newToken);
    setUser(newUser);
    if (newUser.profile?.preferredLanguage) {
      setLanguageState(newUser.profile.preferredLanguage);
    }
    if (newUser.profile?.accessibility) {
      setAccessibilityState((prev) => ({ ...prev, ...newUser.profile.accessibility }));
    }
    setActiveTab('dashboard');
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (e) {
        console.error(e);
      }
    }
    sessionStorage.removeItem('avenza_auth_token');
    setToken(null);
    setUser(null);
    setIsDemoMode(false);
    setActiveTab('dashboard');
  };

  const updateProfile = async (updates: Partial<PatientProfile>): Promise<boolean> => {
    if (isDemoMode) {
      if (user) {
        const newAge = updates.dob ? calculateDeterministicAge(updates.dob).age : user.profile.age;
        setUser({
          ...user,
          profile: {
            ...user.profile,
            ...updates,
            age: newAge,
          },
        });
      }
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // Data Operations
  const addRecord = async (recordData: Partial<MedicalRecord>): Promise<boolean> => {
    if (isDemoMode) {
      const newRec: MedicalRecord = {
        id: `demo-rec-${Date.now()}`,
        userId: 'demo-user',
        title: recordData.title || 'Medical Record',
        recordType: recordData.recordType || 'Other',
        date: recordData.date || new Date().toISOString().split('T')[0],
        uploadedAt: new Date().toISOString(),
        sourceFileName: recordData.sourceFileName || 'Document.pdf',
        fileType: recordData.fileType || 'application/pdf',
        fileData: recordData.fileData,
        aiSummary: recordData.aiSummary || null,
        aiStatus: recordData.aiStatus || 'success',
        verificationStatus: recordData.verificationStatus || 'Verified',
        stageState: recordData.stageState || 'verified',
        confirmedAt: new Date().toISOString(),
        processingStatus: recordData.processingStatus || 'Successfully extracted',
        ocrQuality: recordData.ocrQuality,
        piiReport: recordData.piiReport,
        groundedMedications: recordData.groundedMedications,
        groundedLabResults: recordData.groundedLabResults,
        groundedAllergies: recordData.groundedAllergies,
        groundedConditions: recordData.groundedConditions,
        groundedDates: recordData.groundedDates,
      };
      setRecords((prev) => [newRec, ...prev]);
      setTimeline((prev) => [
        {
          id: `demo-tl-${Date.now()}`,
          userId: 'demo-user',
          date: newRec.date,
          title: `${newRec.recordType}: ${newRec.title}`,
          description: newRec.aiSummary?.simpleExplanation || `Uploaded document ${newRec.sourceFileName}`,
          category: 'record',
          source: newRec.sourceFileName,
          verificationStatus: newRec.verificationStatus,
          linkId: newRec.id,
        },
        ...prev,
      ]);
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(recordData),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const stageRecord = async (recordData: Partial<MedicalRecord>): Promise<boolean> => {
    if (isDemoMode) {
      const newRec: MedicalRecord = {
        id: `demo-rec-${Date.now()}`,
        userId: 'demo-user',
        title: recordData.title || 'Staged Record',
        recordType: recordData.recordType || 'Other',
        date: recordData.date || new Date().toISOString().split('T')[0],
        uploadedAt: new Date().toISOString(),
        sourceFileName: recordData.sourceFileName || 'Document.pdf',
        fileType: recordData.fileType || 'application/pdf',
        fileData: recordData.fileData,
        aiSummary: recordData.aiSummary || null,
        aiStatus: recordData.aiStatus || 'success',
        verificationStatus: 'Needs Review',
        stageState: 'staged_for_review',
        processingStatus: recordData.processingStatus || 'Needs Verification',
        ocrQuality: recordData.ocrQuality,
        piiReport: recordData.piiReport,
        groundedMedications: recordData.groundedMedications,
        groundedLabResults: recordData.groundedLabResults,
        groundedAllergies: recordData.groundedAllergies,
        groundedConditions: recordData.groundedConditions,
        groundedDates: recordData.groundedDates,
      };
      setRecords((prev) => [newRec, ...prev]);
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch('/api/records/stage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(recordData),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const verifyRecord = async (id: string, updates: Partial<MedicalRecord>): Promise<boolean> => {
    if (isDemoMode) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, ...updates, stageState: 'verified', verificationStatus: 'Verified', confirmedAt: new Date().toISOString() }
            : r
        )
      );
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/records/${id}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ updates }),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const discardRecord = async (id: string): Promise<boolean> => {
    return deleteRecord(id);
  };

  const deleteRecord = async (id: string): Promise<boolean> => {
    if (isDemoMode) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
      setTimeline((prev) => prev.filter((t) => t.linkId !== id));
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/records/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const addMedication = async (medData: Partial<Medication>): Promise<boolean> => {
    if (isDemoMode) {
      const newMed: Medication = {
        id: `demo-med-${Date.now()}`,
        userId: 'demo-user',
        name: medData.name || 'Medication',
        dosage: medData.dosage || '10',
        unit: medData.unit || 'mg',
        frequency: medData.frequency || 'Once daily',
        startDate: medData.startDate || new Date().toISOString().split('T')[0],
        notes: medData.notes || '',
        isActive: medData.isActive !== undefined ? medData.isActive : true,
      };
      setMedications((prev) => [newMed, ...prev]);
      setTimeline((prev) => [
        {
          id: `demo-tl-${Date.now()}`,
          userId: 'demo-user',
          date: newMed.startDate,
          title: `Medication Added: ${newMed.name} ${newMed.dosage}${newMed.unit}`,
          description: `Frequency: ${newMed.frequency}. ${newMed.notes}`,
          category: 'medication',
          source: 'Patient Update',
          verificationStatus: 'Verified',
          linkId: newMed.id,
        },
        ...prev,
      ]);
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch('/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(medData),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateMedication = async (id: string, updates: Partial<Medication>): Promise<boolean> => {
    if (isDemoMode) {
      setMedications((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/medications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const deleteMedication = async (id: string): Promise<boolean> => {
    if (isDemoMode) {
      setMedications((prev) => prev.filter((m) => m.id !== id));
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/medications/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const addAppointment = async (apptData: Partial<Appointment>): Promise<boolean> => {
    if (isDemoMode) {
      const newAppt: Appointment = {
        id: `demo-appt-${Date.now()}`,
        userId: 'demo-user',
        doctor: apptData.doctor || 'Doctor',
        specialty: apptData.specialty || 'General',
        date: apptData.date || new Date().toISOString().split('T')[0],
        time: apptData.time || '10:00',
        location: apptData.location || 'Clinic',
        notes: apptData.notes || '',
        status: apptData.status || 'upcoming',
      };
      setAppointments((prev) => [newAppt, ...prev]);
      setTimeline((prev) => [
        {
          id: `demo-tl-${Date.now()}`,
          userId: 'demo-user',
          date: newAppt.date,
          title: `Appointment: ${newAppt.specialty} (${newAppt.doctor})`,
          description: `Time: ${newAppt.time} at ${newAppt.location}`,
          category: 'appointment',
          source: 'Appointment Schedule',
          verificationStatus: 'Verified',
          linkId: newAppt.id,
        },
        ...prev,
      ]);
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(apptData),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateAppointment = async (id: string, updates: Partial<Appointment>): Promise<boolean> => {
    if (isDemoMode) {
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const deleteAppointment = async (id: string): Promise<boolean> => {
    if (isDemoMode) {
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const addCaregiver = async (cgData: Partial<Caregiver>): Promise<boolean> => {
    if (isDemoMode) {
      const newCg: Caregiver = {
        id: `demo-cg-${Date.now()}`,
        userId: 'demo-user',
        name: cgData.name || 'Caregiver',
        email: cgData.email || 'caregiver@example.com',
        relationship: cgData.relationship || 'Family',
        permissions: cgData.permissions || {
          viewRecords: true,
          manageMedications: true,
          manageAppointments: true,
          receiveNotifications: true,
          assistedCare: false,
        },
        status: 'approved',
        addedAt: new Date().toISOString(),
      };
      setCaregivers((prev) => [newCg, ...prev]);
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch('/api/caregivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(cgData),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateCaregiverStatus = async (
    id: string,
    status: 'approved' | 'pending' | 'revoked'
  ): Promise<boolean> => {
    if (isDemoMode) {
      setCaregivers((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/caregivers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const deleteCaregiver = async (id: string): Promise<boolean> => {
    if (isDemoMode) {
      setCaregivers((prev) => prev.filter((c) => c.id !== id));
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/caregivers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const toggleMedicationStatus = async (id: string, isActive: boolean): Promise<boolean> => {
    return updateMedication(id, { isActive });
  };

  const takeMedicationDose = async (id: string): Promise<boolean> => {
    const med = medications.find((m) => m.id === id);
    if (!med) return false;

    const todayStr = new Date().toISOString().split('T')[0];
    const newLog: MedicationDoseLog = {
      id: `dose-${Date.now()}`,
      medicationId: med.id,
      medicationName: med.name,
      takenAt: new Date().toISOString(),
      date: todayStr,
      status: 'taken',
    };

    if (isDemoMode) {
      setDoseLogs((prev) => [newLog, ...prev]);
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/medications/${id}/dose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'taken' }),
      });
      if (res.ok) {
        setDoseLogs((prev) => [newLog, ...prev]);
        await fetchData();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const createProviderShare = async (
    shareData: Partial<HealthcareProviderShare>,
    durationHours: number = 168
  ): Promise<HealthcareProviderShare | null> => {
    if (isDemoMode) {
      const shareCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const newShare: HealthcareProviderShare = {
        id: `demo-share-${Date.now()}`,
        userId: 'demo-user',
        providerName: shareData.providerName || 'Dr. Specialist',
        providerSpecialty: shareData.providerSpecialty || 'General Care',
        clinicOrHospital: shareData.clinicOrHospital || 'Regional Clinic',
        accessType: 'temporary_limited',
        expiresAt: new Date(Date.now() + durationHours * 3600 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        status: 'active',
        shareCode,
        sharedItems: shareData.sharedItems || {
          records: true,
          selectedRecordIds: [],
          medications: true,
          allergies: true,
          conditions: true,
          timeline: true,
          emergencyInfo: true,
        },
        notes: shareData.notes || '',
      };
      setProviderShares((prev) => [newShare, ...prev]);
      return newShare;
    }

    if (!token) return null;

    try {
      const res = await fetch('/api/provider-shares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...shareData, durationHours }),
      });
      if (res.ok) {
        const data = await res.json();
        setProviderShares((prev) => [data.share, ...prev]);
        return data.share;
      }
      return null;
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  const revokeProviderShare = async (id: string): Promise<boolean> => {
    if (isDemoMode) {
      setProviderShares((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: 'revoked' } : s))
      );
      return true;
    }

    if (!token) return false;

    try {
      const res = await fetch(`/api/provider-shares/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setProviderShares((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status: 'revoked' } : s))
        );
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // Derive active medication conflicts against staged records (Safety Check — No silent changes)
  const medicationConflicts: MedicationConflict[] = React.useMemo(() => {
    const conflicts: MedicationConflict[] = [];
    const activeMeds = medications.filter((m) => m.isActive);

    records.forEach((record) => {
      if (record.stageState === 'staged_for_review' && record.groundedMedications) {
        record.groundedMedications.forEach((gm) => {
          const match = activeMeds.find(
            (am) => am.name.trim().toLowerCase() === gm.name.trim().toLowerCase()
          );
          if (match && (match.dosage !== gm.dosage || match.unit !== gm.unit || (gm.frequency && match.frequency !== gm.frequency))) {
            conflicts.push({
              id: `conflict-${record.id}-${gm.id}`,
              medicationName: match.name,
              currentMedication: match,
              extractedDosage: `${gm.dosage} ${gm.unit}`,
              extractedFrequency: gm.frequency || 'Unspecified',
              sourceRecordId: record.id,
              sourceRecordTitle: record.title,
              detectedAt: record.uploadedAt || new Date().toISOString(),
              status: 'pending',
            });
          }
        });
      }
    });

    return conflicts;
  }, [medications, records]);

  const resolveMedicationConflict = async (
    conflictId: string,
    action: 'keep_current' | 'update_medication',
    newDosage?: string
  ): Promise<boolean> => {
    const conflict = medicationConflicts.find((c) => c.id === conflictId);
    if (!conflict) return false;

    if (action === 'update_medication' && conflict.currentMedication) {
      const parts = newDosage ? newDosage.split(' ') : [conflict.extractedDosage];
      await updateMedication(conflict.currentMedication.id, {
        dosage: parts[0] || conflict.currentMedication.dosage,
        unit: parts[1] || conflict.currentMedication.unit,
        frequency: conflict.extractedFrequency || conflict.currentMedication.frequency,
        notes: `${conflict.currentMedication.notes ? conflict.currentMedication.notes + ' ' : ''}[Updated from ${conflict.sourceRecordTitle}]`,
      });
    }

    return true;
  };

  const triggerBreakGlassAccess = async (requesterRole: string, note?: string) => {
    if (isDemoMode) {
      return { success: true, emergencyToken: `emg-demo-${Date.now()}` };
    }
    if (!token) return { success: false };

    try {
      const res = await fetch('/api/emergency/break-glass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ requesterRole, note }),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchData();
        return { success: true, emergencyToken: data.emergencyToken };
      }
      return { success: false };
    } catch (e) {
      console.error(e);
      return { success: false };
    }
  };

  const markNotificationsAsRead = async (id?: string) => {
    if (isDemoMode) {
      setNotifications((prev) =>
        prev.map((n) => (id ? (n.id === id ? { ...n, isRead: true } : n) : { ...n, isRead: true }))
      );
      return;
    }

    if (!token) return;

    try {
      await fetch('/api/notifications/mark-read', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id }),
      });
      await fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const clearNotifications = async () => {
    if (isDemoMode) {
      setNotifications([]);
      return;
    }

    if (!token) return;

    try {
      await fetch('/api/notifications', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications([]);
    } catch (e) {
      console.error(e);
    }
  };

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        isDemoMode,
        activeTab,
        language,
        t,
        accessibility,
        isAccessibilityOpen,
        isEditProfileOpen,
        isElderPromptDismissed,
        records,
        medications,
        appointments,
        caregivers,
        providerShares,
        doseLogs,
        medicationConflicts,
        timeline,
        notifications,
        auditLogs,
        unreadNotificationCount,
        isLoading,
        error,

        setActiveTab,
        setLanguage,
        setAccessibility,
        setIsAccessibilityOpen,
        setIsEditProfileOpen,
        dismissElderPrompt,
        enableElderMode,
        toggleDemoMode,
        login,
        logout,
        updateProfile,

        fetchData,
        addRecord,
        stageRecord,
        verifyRecord,
        discardRecord,
        deleteRecord,
        addMedication,
        updateMedication,
        deleteMedication,
        toggleMedicationStatus,
        takeMedicationDose,
        resolveMedicationConflict,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        addCaregiver,
        updateCaregiverStatus,
        deleteCaregiver,
        createProviderShare,
        revokeProviderShare,
        triggerBreakGlassAccess,
        markNotificationsAsRead,
        clearNotifications,
        setError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
