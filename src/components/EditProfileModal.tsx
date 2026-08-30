import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Calendar,
  Heart,
  AlertTriangle,
  Phone,
  Globe,
  Sliders,
  Check,
  Sparkles,
  AlertCircle,
  Save,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateDeterministicAge } from '../utils/age';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { BloodGroup, LanguageCode } from '../types';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, isDemoMode, updateProfile, setLanguage, setAccessibility, language, accessibility } = useApp();

  const [activeSection, setActiveSection] = useState<'demographics' | 'health' | 'preferences'>('demographics');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [allergiesText, setAllergiesText] = useState('');
  const [conditionsText, setConditionsText] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyRel, setEmergencyRel] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('en');
  const [accessibilityOpts, setAccessibilityOpts] = useState({
    largeText: false,
    highContrast: false,
    reducedMotion: false,
    simplifiedUI: false,
    elderFriendlyMode: false,
  });

  // Populate from current user on open
  useEffect(() => {
    if (isOpen && user) {
      const p = user.profile;
      setFullName(p?.fullName || '');
      setDob(p?.dob || '');
      setBloodGroup(p?.bloodGroup && p.bloodGroup !== 'Unknown' ? p.bloodGroup : '');
      setAllergiesText(p?.allergies ? p.allergies.join(', ') : '');
      setConditionsText(p?.conditions ? p.conditions.join(', ') : '');
      setEmergencyName(p?.emergencyContact?.name || '');
      setEmergencyRel(p?.emergencyContact?.relationship || '');
      setEmergencyPhone(p?.emergencyContact?.phone || '');
      setSelectedLanguage(p?.preferredLanguage || language || 'en');
      setAccessibilityOpts({
        largeText: accessibility.largeText || false,
        highContrast: accessibility.highContrast || false,
        reducedMotion: accessibility.reducedMotion || false,
        simplifiedUI: accessibility.simplifiedUI || false,
        elderFriendlyMode: accessibility.elderFriendlyMode || false,
      });
      setError(null);
      setSuccessMessage(null);
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  // Real-time deterministic age calculation
  const ageResult = calculateDeterministicAge(dob);

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDob(e.target.value);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!fullName.trim()) {
      setError('Full Name is required.');
      setActiveSection('demographics');
      return;
    }
    if (!dob) {
      setError('Date of Birth is required.');
      setActiveSection('demographics');
      return;
    }
    if (!ageResult.isValid) {
      setError(ageResult.error || 'Please enter a valid date of birth.');
      setActiveSection('demographics');
      return;
    }
    if (!bloodGroup) {
      setError('Please select a blood group.');
      setActiveSection('demographics');
      return;
    }

    setIsSaving(true);

    const allergies = allergiesText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const conditions = conditionsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const profileData = {
      fullName: fullName.trim(),
      dob,
      age: ageResult.age,
      bloodGroup: bloodGroup as BloodGroup,
      allergies,
      conditions,
      emergencyContact: {
        name: emergencyName.trim(),
        relationship: emergencyRel.trim(),
        phone: emergencyPhone.trim(),
      },
      preferredLanguage: selectedLanguage,
      accessibility: {
        ...accessibility,
        ...accessibilityOpts,
        largeButtons: accessibilityOpts.largeText || accessibilityOpts.elderFriendlyMode,
      },
      onboardingCompleted: true,
    };

    try {
      const success = await updateProfile(profileData);
      if (success) {
        setLanguage(selectedLanguage);
        setAccessibility({
          ...accessibilityOpts,
          largeButtons: accessibilityOpts.largeText || accessibilityOpts.elderFriendlyMode,
        });
        setSuccessMessage('Profile updated successfully!');
        setTimeout(() => {
          onClose();
        }, 800);
      } else {
        setError('Failed to update profile. Please try again.');
      }
    } catch (err) {
      setError('An error occurred while updating profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const bloodGroupOptions: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div
      id="edit-profile-modal-overlay"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="bg-[#0F172A] text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Edit Health Profile
              </h2>
              <p className="text-xs text-slate-400">
                Update patient demographics, emergency contacts, and app preferences.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2 gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveSection('demographics')}
            className={`py-3 px-4 rounded-t-xl transition border-b-2 cursor-pointer ${
              activeSection === 'demographics'
                ? 'bg-white border-teal-600 text-teal-800 font-bold shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            1. Demographics
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('health')}
            className={`py-3 px-4 rounded-t-xl transition border-b-2 cursor-pointer ${
              activeSection === 'health'
                ? 'bg-white border-teal-600 text-teal-800 font-bold shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            2. Health & Emergency
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('preferences')}
            className={`py-3 px-4 rounded-t-xl transition border-b-2 cursor-pointer ${
              activeSection === 'preferences'
                ? 'bg-white border-teal-600 text-teal-800 font-bold shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            3. Preferences
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 sm:p-7 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* Notifications */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* DEMOGRAPHICS SECTION */}
          {activeSection === 'demographics' && (
            <div className="space-y-4 animate-in fade-in duration-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="edit-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Date of Birth (DOB) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="edit-dob"
                    type="date"
                    required
                    max={new Date().toISOString().split('T')[0]}
                    value={dob}
                    onChange={handleDobChange}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                  <div className="mt-1.5 text-xs text-slate-600 flex items-center justify-between">
                    <span>Deterministic Age:</span>
                    {dob && ageResult.isValid ? (
                      <span className="font-bold text-teal-700 font-mono">
                        {ageResult.age} years
                      </span>
                    ) : (
                      <span className="text-rose-500 text-[11px]">
                        {ageResult.error || 'Invalid date'}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Blood Group <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="edit-bloodgroup"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white"
                  >
                    <option value="">Select blood group</option>
                    {bloodGroupOptions.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* HEALTH & EMERGENCY SECTION */}
          {activeSection === 'health' && (
            <div className="space-y-4 animate-in fade-in duration-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Known Allergies
                </label>
                <input
                  id="edit-allergies"
                  type="text"
                  value={allergiesText}
                  onChange={(e) => setAllergiesText(e.target.value)}
                  placeholder="No allergies recorded"
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none placeholder:text-slate-400 placeholder:italic"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  Comma separated list (e.g. Penicillin, Peanuts, Sulfa)
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Medical Conditions
                </label>
                <input
                  id="edit-conditions"
                  type="text"
                  value={conditionsText}
                  onChange={(e) => setConditionsText(e.target.value)}
                  placeholder="No conditions recorded"
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none placeholder:text-slate-400 placeholder:italic"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  Comma separated list (e.g. Hypertension, Asthma)
                </span>
              </div>

              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-3">
                <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-700" />
                  <span>Primary Emergency Contact</span>
                </p>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Contact Name
                  </label>
                  <input
                    id="edit-emergency-name"
                    type="text"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    placeholder="No emergency contact added"
                    className="w-full text-xs px-3.5 py-2 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none placeholder:text-slate-400 placeholder:italic"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Relationship
                    </label>
                    <input
                      id="edit-emergency-rel"
                      type="text"
                      value={emergencyRel}
                      onChange={(e) => setEmergencyRel(e.target.value)}
                      placeholder="e.g. Spouse"
                      className="w-full text-xs px-3.5 py-2 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      id="edit-emergency-phone"
                      type="tel"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="e.g. +1 (555) 019-2834"
                      className="w-full text-xs px-3.5 py-2 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PREFERENCES SECTION */}
          {activeSection === 'preferences' && (
            <div className="space-y-4 animate-in fade-in duration-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Language (8 supported)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setSelectedLanguage(lang.code)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition flex flex-col justify-between cursor-pointer ${
                        selectedLanguage === lang.code
                          ? 'border-teal-500 bg-teal-50/80 text-teal-900 font-bold'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{lang.nativeName}</span>
                      <span className="text-[10px] text-slate-400">{lang.englishName}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Accessibility Preferences
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'largeText', label: 'Large Text', checked: accessibilityOpts.largeText },
                    { id: 'highContrast', label: 'High Contrast', checked: accessibilityOpts.highContrast },
                    { id: 'reducedMotion', label: 'Reduced Motion', checked: accessibilityOpts.reducedMotion },
                    { id: 'simplifiedUI', label: 'Simplified Interface', checked: accessibilityOpts.simplifiedUI },
                    { id: 'elderFriendlyMode', label: 'Elder-Friendly Mode', checked: accessibilityOpts.elderFriendlyMode },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-slate-800">{opt.label}</span>
                      <input
                        type="checkbox"
                        checked={opt.checked}
                        onChange={(e) =>
                          setAccessibilityOpts((prev) => ({
                            ...prev,
                            [opt.id]: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer / Save Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-800 text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="edit-profile-save-btn"
              type="submit"
              disabled={isSaving}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
