import React from 'react';
import {
  ShieldAlert,
  Printer,
  Share2,
  Phone,
  Heart,
  AlertTriangle,
  Pill,
  User,
  Calendar,
  X,
  FileCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const EmergencyCardModal: React.FC = () => {
  const { user, isDemoMode, medications, setIsEditProfileOpen, t } = useApp();

  const profile = user?.profile;
  const activeMeds = medications.filter((m) => m.isActive);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.emergencyCard}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Instant medical summary for first responders, emergency physicians, and caregivers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="emergency-edit-profile-btn"
            onClick={() => setIsEditProfileOpen(true)}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>Edit Profile</span>
          </button>
          <button
            onClick={handlePrint}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Card</span>
          </button>
        </div>
      </div>

      {/* Prominent Emergency Warning */}
      <div className="p-4 bg-rose-600 text-white rounded-2xl shadow-md flex items-start space-x-3">
        <ShieldAlert className="w-6 h-6 text-white shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold uppercase tracking-wider">Medical Emergency Notice</p>
          <p className="text-xs text-rose-100 mt-0.5 leading-relaxed">
            {t.emergencyNotice}
          </p>
        </div>
      </div>

      {/* Emergency Medical Card (Printable Layout) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden print:border-none print:shadow-none">
        {/* Card Header Strip */}
        <div className="bg-[#0F172A] text-white p-6 flex items-center justify-between border-b-2 border-teal-500">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
              +
            </div>
            <div>
              <span className="text-[10px] text-teal-400 font-mono uppercase font-bold tracking-widest">
                EMERGENCY MEDICAL ID
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {profile?.fullName || 'Patient Profile'}
              </h2>
            </div>
          </div>

          <div className="text-right font-mono">
            <span className="text-xs text-slate-400">BLOOD TYPE</span>
            <p className="text-2xl font-bold text-teal-300">
              {profile?.bloodGroup && profile.bloodGroup !== 'Unknown' ? profile.bloodGroup : '—'}
            </p>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Patient Core Demographics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 font-medium text-[11px]">DATE OF BIRTH</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">{profile?.dob || 'Not provided'}</p>
            </div>
            <div>
              <span className="text-slate-400 font-medium text-[11px]">AGE (DETERMINISTIC)</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">
                {profile?.dob && profile?.age && profile.age > 0 ? `${profile.age} years` : 'Not provided'}
              </p>
            </div>
            <div>
              <span className="text-slate-400 font-medium text-[11px]">GENDER</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">{profile?.gender || 'Not specified'}</p>
            </div>
            <div>
              <span className="text-slate-400 font-medium text-[11px]">PRIMARY LANGUAGE</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5 uppercase">{profile?.preferredLanguage || 'EN'}</p>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-4 bg-amber-50/70 border border-amber-300/80 rounded-2xl">
            <div className="flex items-center space-x-2 text-amber-900 font-bold text-xs uppercase tracking-wider mb-2">
              <Phone className="w-4 h-4 text-amber-700" />
              <span>Primary Emergency Contact</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-800 gap-1">
              <div>
                <p className="font-bold text-sm text-slate-900">
                  {profile?.emergencyContact?.name || 'No emergency contact listed'}
                </p>
                {profile?.emergencyContact?.relationship ? (
                  <p className="text-slate-600 text-[11px]">
                    Relationship: {profile.emergencyContact.relationship}
                  </p>
                ) : null}
              </div>
              {profile?.emergencyContact?.phone ? (
                <a
                  href={`tel:${profile.emergencyContact.phone}`}
                  className="font-mono font-bold text-base text-amber-900 bg-amber-200/80 px-3 py-1 rounded-xl text-center"
                >
                  {profile.emergencyContact.phone}
                </a>
              ) : (
                <span className="text-xs text-slate-400 italic">No phone number recorded</span>
              )}
            </div>
          </div>

          {/* Critical Allergies */}
          <div>
            <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Documented Allergies & Reactions</span>
            </h3>
            {profile?.allergies && profile.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.allergies.map((allg, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-bold text-xs"
                  >
                    ⚠️ {allg}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl">
                No critical allergies recorded.
              </p>
            )}
          </div>

          {/* Existing Conditions */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <Heart className="w-3.5 h-3.5 text-teal-600" />
              <span>Existing Medical Conditions</span>
            </h3>
            {profile?.conditions && profile.conditions.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.conditions.map((cond, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 font-semibold text-xs"
                  >
                    {cond}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl">
                No active conditions recorded.
              </p>
            )}
          </div>

          {/* Essential Active Medications */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <Pill className="w-3.5 h-3.5 text-emerald-600" />
              <span>Current Active Prescriptions</span>
            </h3>
            {activeMeds.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeMeds.map((med) => (
                  <div
                    key={med.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{med.name} {med.dosage}{med.unit}</p>
                      <p className="text-[11px] text-slate-500">{med.frequency}</p>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl">
                No active medications currently listed.
              </p>
            )}
          </div>
        </div>

        {/* Card Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 text-center text-[11px] text-slate-500 font-mono">
          Avenza Health ID • Generated from verified patient medical profile • {new Date().toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};
