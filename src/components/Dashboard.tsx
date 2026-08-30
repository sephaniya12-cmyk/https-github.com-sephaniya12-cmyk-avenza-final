import React, { useMemo } from 'react';
import {
  FileText,
  Pill,
  Calendar,
  Clock,
  Mic,
  Plus,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  UserCheck,
  Upload,
  Shield,
  HeartHandshake,
  ArrowRight,
  ShieldAlert,
  Bell,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isElderlyAge } from '../utils/age';

interface DashboardProps {
  onOpenUpload: () => void;
}

const CALM_MESSAGES = [
  "We're here to help you keep track of your care with clarity and ease.",
  'Your medical information, organized and accessible whenever you need it.',
  'Keeping all your health records and appointments together brings peace of mind.',
  'A clear view of your health history, always under your direct control.',
];

export const Dashboard: React.FC<DashboardProps> = ({ onOpenUpload }) => {
  const {
    user,
    isDemoMode,
    records,
    medications,
    appointments,
    timeline,
    caregivers,
    notifications,
    t,
    language,
    setActiveTab,
    accessibility,
    setAccessibility,
    enableElderMode,
    dismissElderPrompt,
    isElderPromptDismissed,
    setIsEditProfileOpen,
  } = useApp();

  const isRtl = language === 'ar';
  const isReducedMotion = accessibility.reducedMotion;

  // Personalization
  const rawName = user?.profile?.fullName?.trim();
  const patientName = isDemoMode ? (rawName || 'Sarah Jenkins') : (rawName || '');
  const patientAge = user?.profile?.age ?? 0;
  const bloodGroup =
    user?.profile?.bloodGroup && user.profile.bloodGroup !== 'Unknown'
      ? user.profile.bloodGroup
      : 'Not provided';
  const allergies = user?.profile?.allergies || [];
  const emergencyContact = user?.profile?.emergencyContact?.name
    ? user.profile.emergencyContact
    : {
        name: 'No emergency contact added',
        relationship: '',
        phone: '',
      };

  const activeMeds = medications.filter((m) => m.isActive);
  const upcomingAppts = appointments.filter((a) => a.status === 'upcoming');
  const recordsNeedingReview = records.filter(
    (r) => r.verificationStatus === 'Needs Review' || r.stageState === 'staged'
  );
  const latestRecord = records[0];
  const activeCaregivers = caregivers.filter((c) => c.status === 'approved');

  const showElderPrompt =
    isElderlyAge(patientAge) &&
    !accessibility.elderFriendlyMode &&
    !isElderPromptDismissed;

  // Dynamic greeting based on current local time
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    let timeOfDay = 'morning';
    if (hour >= 12 && hour < 17) {
      timeOfDay = 'afternoon';
    } else if (hour >= 17 || hour < 5) {
      timeOfDay = 'evening';
    }

    if (patientName) {
      return `Good ${timeOfDay}, ${patientName}`;
    }
    return 'Welcome to Avenza';
  }, [patientName]);

  // Supportive daily message (non-medical, no fake claims)
  const dailyMessage = useMemo(() => {
    const day = new Date().getDate();
    return CALM_MESSAGES[day % CALM_MESSAGES.length];
  }, []);

  const getMonthAbbr = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    } catch {
      return 'OCT';
    }
  };

  const getDayNum = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      return parts[2] || '01';
    } catch {
      return '01';
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-16 min-w-0">
      {/* =================================================================== */}
      {/* WELCOMING HERO SECTION */}
      {/* =================================================================== */}
      <section
        id="dashboard-hero"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A192F] via-[#0F233E] to-[#132E4F] text-white p-6 sm:p-8 shadow-xl border border-slate-800"
      >
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/3 -mb-16 w-56 h-56 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col gap-6">
          {/* Top Bar: Status Badges & Quick Preferences */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {isDemoMode ? (
              <div
                id="demo-mode-badge"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40 text-[11px] font-bold tracking-wide"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>DEMO MODE — Synthetic demonstration data</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-300 text-[11px] font-medium border border-teal-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                <span>Encrypted & Private Health Space</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                id="hero-edit-profile-btn"
                onClick={() => setIsEditProfileOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white text-xs font-semibold backdrop-blur-xs border border-white/10 transition cursor-pointer focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:outline-none"
                title="Edit Health Profile"
              >
                <UserCheck className="w-3.5 h-3.5 text-teal-300" />
                <span>Edit Profile</span>
              </button>

              <button
                id="hero-elder-toggle-btn"
                onClick={() => {
                  const nextState = !accessibility.elderFriendlyMode;
                  setAccessibility({
                    elderFriendlyMode: nextState,
                    largeText: nextState,
                    largeButtons: nextState,
                  });
                }}
                className={`inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer border focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:outline-none ${
                  accessibility.elderFriendlyMode
                    ? 'bg-teal-500/30 text-teal-200 border-teal-400/50'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
                title="Toggle Elder-Friendly Mode"
              >
                <span>Elder Mode: {accessibility.elderFriendlyMode ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>

          {/* Dynamic Greeting & Supportive Message */}
          <div className="space-y-1.5 max-w-2xl">
            <h1
              id="dashboard-greeting-title"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight"
            >
              {greeting}
            </h1>
            <p className="text-base sm:text-lg font-medium text-teal-200/95">
              Your health, organized in one place.
            </p>
            <p
              id="dashboard-calm-message"
              className="text-xs sm:text-sm text-slate-300/85 leading-relaxed pt-1"
            >
              {dailyMessage}
            </p>
          </div>

          {/* CRITICAL ACTIONS: [Emergency Health Card] & [Talk to Avenza] + [Add Record] */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              id="hero-emergency-card-btn"
              onClick={() => setActiveTab('emergencyCard')}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 sm:px-5 py-3 rounded-2xl text-xs sm:text-sm shadow-lg shadow-rose-950/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none"
            >
              <Shield className="w-4 h-4 text-white stroke-[2.5]" />
              <span>Emergency Health Card</span>
            </button>

            <button
              id="hero-talk-avenza-btn"
              onClick={() => setActiveTab('talkToAvenza')}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 sm:px-5 py-3 rounded-2xl text-xs sm:text-sm shadow-lg shadow-teal-950/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:outline-none"
            >
              <Mic className="w-4 h-4 text-teal-200 stroke-[2.5]" />
              <span>Talk to Avenza</span>
            </button>

            <button
              id="hero-add-record-btn"
              onClick={onOpenUpload}
              className="bg-white/15 hover:bg-white/20 text-white font-bold px-4 sm:px-5 py-3 rounded-2xl text-xs sm:text-sm border border-white/20 backdrop-blur-xs transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none"
            >
              <Plus className="w-4 h-4 text-teal-300 stroke-[2.5]" />
              <span>Add Medical Record</span>
            </button>
          </div>
        </div>
      </section>

      {/* Elder-Friendly Mode Prompt */}
      {showElderPrompt && (
        <div className="bg-teal-50 border border-teal-200 p-4 sm:p-5 rounded-2xl flex items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-teal-100 text-teal-800 rounded-xl shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-teal-950">
                Would you like to enable Elder-Friendly Mode?
              </p>
              <p className="text-xs text-teal-800 mt-0.5">
                Provides larger 48px touch targets, higher contrast, and simplified view density.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => enableElderMode()}
              className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
            >
              Enable
            </button>
            <button
              onClick={() => dismissElderPrompt()}
              className="text-slate-400 hover:text-slate-600 p-2 rounded-lg cursor-pointer"
              title="Dismiss"
              aria-label="Dismiss prompt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ZONE 1: IMMEDIATE ACTIONS */}
      {/* =================================================================== */}
      <section id="zone-immediate-actions" className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Immediate Actions & Care Focus
            </h2>
          </div>
          {recordsNeedingReview.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300/70 px-2.5 py-0.5 rounded-full">
              <AlertTriangle className="w-3 h-3 text-amber-700" />
              <span>{recordsNeedingReview.length} Needs Review</span>
            </span>
          )}
        </div>

        {/* Action Banners Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Needs Review Card */}
          {recordsNeedingReview.length > 0 ? (
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 flex flex-col justify-between gap-4 shadow-xs">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900">
                      {recordsNeedingReview.length} Record{recordsNeedingReview.length > 1 ? 's' : ''} Staged for Human Review
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                      Needs Review
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                    {latestRecord?.title || 'Extracted clinical data'} contains newly parsed fields waiting for your confirmation before entering permanent history.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end pt-2 border-t border-amber-200/60">
                <button
                  onClick={() => setActiveTab('records')}
                  className="bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <span>Review & Verify Now</span>
                  <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 text-slate-800 flex items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">All Records Verified</h3>
                  <p className="text-xs text-slate-500 mt-0.5">No staged records waiting for review.</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
                <Check className="w-3 h-3" />
                <span>Verified</span>
              </span>
            </div>
          )}

          {/* Today's Medications & Schedule Preview */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between gap-4 shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Pill className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                      Today's Active Medications
                    </h3>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-100">
                  {activeMeds.length} Active
                </span>
              </div>

              {activeMeds.length === 0 ? (
                <div className="py-4 px-3 text-center bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-600 font-medium">No medications added yet.</p>
                  <button
                    onClick={() => setActiveTab('medications')}
                    className="mt-2 text-xs text-teal-700 hover:text-teal-900 font-bold cursor-pointer"
                  >
                    + Add Medication
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {activeMeds.slice(0, 2).map((med) => (
                    <div
                      key={med.id}
                      onClick={() => setActiveTab('medications')}
                      className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-100 flex items-center justify-between text-xs cursor-pointer transition"
                    >
                      <div className="font-semibold text-slate-800">{med.name}</div>
                      <div className="text-slate-500 text-[11px]">
                        {med.dosage}{med.unit} • {med.frequency}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('medications')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center justify-between pt-2 border-t border-slate-100 transition cursor-pointer"
            >
              <span>Manage all medications ({activeMeds.length})</span>
              <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Upcoming Appointments Summary Bar */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">Upcoming Appointments</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {upcomingAppts.length} Scheduled
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {upcomingAppts.length > 0
                  ? `Next: ${upcomingAppts[0].doctor} (${upcomingAppts[0].specialty}) on ${upcomingAppts[0].date} at ${upcomingAppts[0].time}`
                  : 'No upcoming appointments.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {upcomingAppts.length === 0 ? (
              <button
                onClick={() => setActiveTab('appointments')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                + Add Appointment
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('appointments')}
                className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <span>View Schedule</span>
                <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* ZONE 2: HEALTH RECORDS */}
      {/* =================================================================== */}
      <section id="zone-health-records" className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-teal-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Health Records & Clinical History
            </h2>
          </div>
          <button
            onClick={onOpenUpload}
            className="text-xs text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Document</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Medical Records & AI Summary Card */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{t.medicalRecords}</h3>
                    <p className="text-[11px] text-slate-500">Encrypted document archive & AI insights</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400 font-semibold">
                  {records.length} {records.length === 1 ? 'record' : 'records'}
                </span>
              </div>

              {records.length === 0 ? (
                <div className="py-8 px-4 text-center bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mb-2.5 text-slate-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800">No medical records yet.</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Upload your first record to start building your health timeline.
                  </p>
                  <button
                    onClick={onOpenUpload}
                    className="mt-4 text-xs bg-teal-700 hover:bg-teal-800 text-white font-bold px-4 py-2 rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Medical Record</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {latestRecord.title}
                    </p>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        latestRecord.verificationStatus === 'Verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {latestRecord.verificationStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {latestRecord.aiSummary?.simpleExplanation ||
                      'Document processed and stored in your encrypted library.'}
                  </p>
                  <div className="text-[10px] text-slate-400 font-mono pt-1">
                    Recorded: {latestRecord.date} • {latestRecord.recordType}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('records')}
              className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center justify-between transition cursor-pointer"
            >
              <span>Explore all records</span>
              <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Health Timeline Card */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{t.timeline}</h3>
                    <p className="text-[11px] text-slate-500">Chronological history of verified events</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400 font-semibold">
                  {timeline.length} events
                </span>
              </div>

              {timeline.length === 0 ? (
                <div className="py-8 px-4 text-center bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mb-2.5 text-slate-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800">Timeline not populated yet</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Your health timeline will appear here as you add information.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Latest Activity
                    </span>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">
                      {timeline[0]?.title || 'Health event logged'}
                    </p>
                    <p className="text-[11px] text-slate-500">{timeline[0]?.date}</p>
                  </div>
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-100/80 px-2.5 py-1 rounded-lg border border-teal-200/50">
                    {timeline[0]?.category}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('timeline')}
              className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center justify-between transition cursor-pointer"
            >
              <span>View full clinical timeline</span>
              <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* ZONE 3: SHARED & EMERGENCY ACCESS */}
      {/* =================================================================== */}
      <section id="zone-shared-emergency" className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-rose-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              3. Shared & Emergency Access
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 1. Emergency Health Card */}
          <div
            id="dashboard-emergency-widget"
            className="bg-slate-900 text-white p-5 sm:p-6 rounded-3xl shadow-xl relative overflow-hidden border border-slate-800 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  <h3 className="text-xs font-black uppercase tracking-widest text-rose-400">
                    Emergency Medical ID
                  </h3>
                </div>
                <div
                  className={`bg-rose-500 h-2.5 w-2.5 rounded-full ${
                    !isReducedMotion ? 'animate-pulse' : ''
                  }`}
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <p className="text-base font-bold tracking-tight truncate">
                    {patientName || 'Patient'}
                  </p>
                  <p className="text-xs text-slate-400 font-mono">
                    Age: {patientAge > 0 ? patientAge : '—'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Blood Group</p>
                    <p className="text-xs sm:text-sm font-bold text-teal-300 mt-0.5">{bloodGroup}</p>
                  </div>
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Allergies</p>
                    <p className="text-xs font-bold text-amber-300 truncate mt-0.5">
                      {allergies.length > 0 ? allergies.join(', ') : 'None listed'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 text-xs">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Emergency Contact</p>
                  <p className="font-semibold text-white truncate">{emergencyContact.name}</p>
                  {emergencyContact.phone && (
                    <p className="text-slate-400 font-mono text-[11px] mt-0.5">
                      {emergencyContact.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('emergencyCard')}
              className="mt-4 w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-md shadow-rose-950/40"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Open Emergency Card</span>
            </button>
          </div>

          {/* 2. Talk to Avenza Voice Assistant */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-teal-500/30 flex flex-col justify-between shadow-xs hover:border-teal-500/50 transition">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Mic className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Talk to Avenza</h3>
                </div>
                <span className="text-[10px] font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full border border-teal-200/50">
                  8 Languages
                </span>
              </div>

              <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-100 text-center space-y-2">
                <div className="w-12 h-12 bg-teal-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md shadow-teal-600/20">
                  <Mic className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-600 italic">
                  "Summarize my latest lab report" or "I take Metformin 500mg"
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('talkToAvenza')}
              className="mt-4 w-full bg-teal-700 hover:bg-teal-800 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Start Voice Session</span>
            </button>
          </div>

          {/* 3. Caregiver & Shared Access */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{t.caregiver}</h3>
                </div>
                <span className="text-xs font-mono text-slate-400 font-semibold">
                  {activeCaregivers.length} active
                </span>
              </div>

              {activeCaregivers.length === 0 ? (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <p className="text-xs font-bold text-slate-700">No Caregivers Linked</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Grant granular read or management permissions to trusted family members.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {activeCaregivers.slice(0, 2).map((cg) => (
                    <div
                      key={cg.id}
                      className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                    >
                      <div className="truncate">
                        <p className="font-bold text-slate-800 truncate">{cg.name}</p>
                        <p className="text-[10px] text-slate-500">{cg.relationship}</p>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                        Approved
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('caregiver')}
              className="mt-4 w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer text-center flex items-center justify-center gap-1.5"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-slate-600" />
              <span>Manage Shared Access</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

