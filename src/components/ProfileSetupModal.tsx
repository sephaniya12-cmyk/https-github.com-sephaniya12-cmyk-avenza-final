import React, { useState } from 'react';
import {
  Activity,
  User,
  Calendar,
  Heart,
  AlertTriangle,
  Phone,
  Globe,
  Sliders,
  Check,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateDeterministicAge } from '../utils/age';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { BloodGroup, LanguageCode } from '../types';

interface ProfileSetupModalProps {
  isOpen: boolean;
}

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({ isOpen }) => {
  const { user, updateProfile, setLanguage, setAccessibility, language, accessibility, setActiveTab } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Step 1: About You (Required)
  const [fullName, setFullName] = useState(user?.profile?.fullName || '');
  const [dob, setDob] = useState(user?.profile?.dob || '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>(
    user?.profile?.bloodGroup && user.profile.bloodGroup !== 'Unknown' ? user.profile.bloodGroup : ''
  );

  // Step 2: Health Information (Optional)
  const [allergiesText, setAllergiesText] = useState(
    user?.profile?.allergies ? user.profile.allergies.join(', ') : ''
  );
  const [conditionsText, setConditionsText] = useState(
    user?.profile?.conditions ? user.profile.conditions.join(', ') : ''
  );
  const [emergencyName, setEmergencyName] = useState(user?.profile?.emergencyContact?.name || '');
  const [emergencyRel, setEmergencyRel] = useState(user?.profile?.emergencyContact?.relationship || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user?.profile?.emergencyContact?.phone || '');

  // Step 3: Preferences
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>(
    user?.profile?.preferredLanguage || language || 'en'
  );
  const [accessibilityOpts, setAccessibilityOpts] = useState({
    largeText: accessibility.largeText || false,
    highContrast: accessibility.highContrast || false,
    reducedMotion: accessibility.reducedMotion || false,
    simplifiedUI: accessibility.simplifiedUI || false,
  });

  if (!isOpen) return null;

  // Real-time deterministic age calculation
  const ageResult = calculateDeterministicAge(dob);

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDob(val);
    setError(null);
  };

  const validateStep1 = (): boolean => {
    setError(null);
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return false;
    }
    if (!dob) {
      setError('Please select your date of birth.');
      return false;
    }
    if (!ageResult.isValid) {
      setError(ageResult.error || 'Please enter a valid date of birth.');
      return false;
    }
    if (!bloodGroup) {
      setError('Please select your blood group.');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateStep1()) {
        setStep(2);
      }
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleSkipStep2 = () => {
    setStep(3);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setIsSaving(true);
    setError(null);

    const allergies = allergiesText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const conditions = conditionsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const isElder = ageResult.age >= 60;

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
        largeButtons: accessibilityOpts.largeText || isElder,
        elderFriendlyMode: isElder,
      },
      onboardingCompleted: true,
    };

    try {
      const success = await updateProfile(profileData);
      if (success) {
        setLanguage(selectedLanguage);
        setAccessibility({
          ...accessibilityOpts,
          largeButtons: accessibilityOpts.largeText || isElder,
          elderFriendlyMode: isElder,
        });
        setActiveTab('dashboard');
      } else {
        setError('Failed to save profile. Please try again.');
      }
    } catch (err) {
      setError('An error occurred while saving your profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const bloodGroupOptions: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div
      id="profile-setup-overlay"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#0A192F] text-white p-6 sm:p-7 relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-300">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                Avenza Health Onboarding
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700">
              Step {step} of 3
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Welcome to Avenza 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
            Let's set up your health profile so Avenza can organize your information and personalize your experience.
          </p>

          {/* Wizard Step Indicator */}
          <div className="grid grid-cols-3 gap-2 mt-5">
            <div
              onClick={() => step > 1 && setStep(1)}
              className={`h-1.5 rounded-full transition-colors ${
                step >= 1 ? 'bg-teal-400' : 'bg-slate-700'
              } ${step > 1 ? 'cursor-pointer' : ''}`}
            />
            <div
              onClick={() => step > 2 && setStep(2)}
              className={`h-1.5 rounded-full transition-colors ${
                step >= 2 ? 'bg-teal-400' : 'bg-slate-700'
              } ${step > 2 ? 'cursor-pointer' : ''}`}
            />
            <div
              className={`h-1.5 rounded-full transition-colors ${
                step >= 3 ? 'bg-teal-400' : 'bg-slate-700'
              }`}
            />
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          {/* Error Banner */}
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* STEP 1: ABOUT YOU (Required) */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-teal-600" />
                  <span>Step 1 — About You</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Essential personal information required for medical record matching.
                </p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="setup-fullname-input"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setError(null);
                    }}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full text-xs sm:text-sm pl-10 pr-3.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none transition bg-slate-50/50 hover:bg-white"
                  />
                </div>
              </div>

              {/* Date of Birth & Calculated Age */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Date of Birth <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="setup-dob-input"
                    type="date"
                    required
                    max={new Date().toISOString().split('T')[0]}
                    value={dob}
                    onChange={handleDobChange}
                    className="w-full text-xs sm:text-sm pl-10 pr-3.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none transition bg-slate-50/50 hover:bg-white"
                  />
                </div>

                {/* Deterministic Age Display (Rule: DO NOT ask user to type age, DO NOT use AI) */}
                <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">Deterministic Age:</span>
                  {dob && ageResult.isValid ? (
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-teal-700 text-sm font-mono">
                        {ageResult.age} {ageResult.age === 1 ? 'year' : 'years'}
                      </span>
                      {ageResult.isTodayBirthday && (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          🎂 Birthday Today!
                        </span>
                      )}
                    </div>
                  ) : dob && !ageResult.isValid ? (
                    <span className="text-rose-600 font-medium text-xs">
                      {ageResult.error || 'Invalid date'}
                    </span>
                  ) : (
                    <span className="text-slate-400 italic text-[11px]">
                      Calculated automatically from DOB
                    </span>
                  )}
                </div>
              </div>

              {/* Blood Group Dropdown (No preselection) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Blood Group <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Heart className="w-4 h-4 text-rose-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    id="setup-bloodgroup-select"
                    value={bloodGroup}
                    onChange={(e) => {
                      setBloodGroup(e.target.value as BloodGroup);
                      setError(null);
                    }}
                    className="w-full text-xs sm:text-sm pl-10 pr-3.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none transition bg-white"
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

              {/* Step 1 Actions */}
              <div className="pt-3">
                <button
                  id="setup-step1-next-btn"
                  type="button"
                  onClick={handleNextStep}
                  className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-3.5 rounded-2xl text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue to Health Info</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: HEALTH INFORMATION (Optional) */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span>Step 2 — Health Information</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Optional baseline information. You can skip and add these anytime.
                  </p>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold uppercase">
                  Optional
                </span>
              </div>

              {/* Allergies */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Known Allergies
                </label>
                <input
                  id="setup-allergies-input"
                  type="text"
                  value={allergiesText}
                  onChange={(e) => setAllergiesText(e.target.value)}
                  placeholder="No allergies recorded"
                  className="w-full text-xs sm:text-sm px-3.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none transition bg-slate-50/50 hover:bg-white placeholder:text-slate-400 placeholder:italic"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  Separate multiple allergies with commas (e.g., Penicillin, Peanuts, Sulfa)
                </span>
              </div>

              {/* Medical Conditions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Medical Conditions
                </label>
                <input
                  id="setup-conditions-input"
                  type="text"
                  value={conditionsText}
                  onChange={(e) => setConditionsText(e.target.value)}
                  placeholder="No conditions recorded"
                  className="w-full text-xs sm:text-sm px-3.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none transition bg-slate-50/50 hover:bg-white placeholder:text-slate-400 placeholder:italic"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  Separate multiple conditions with commas (e.g., Hypertension, Type 2 Diabetes)
                </span>
              </div>

              {/* Emergency Contact */}
              <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                  <Phone className="w-3.5 h-3.5 text-amber-700" />
                  <span>Emergency Contact (Optional)</span>
                </div>

                <div>
                  <input
                    id="setup-emergency-name-input"
                    type="text"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    placeholder="No emergency contact added"
                    className="w-full text-xs px-3.5 py-2.5 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none placeholder:text-slate-400 placeholder:italic"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    id="setup-emergency-rel-input"
                    type="text"
                    value={emergencyRel}
                    onChange={(e) => setEmergencyRel(e.target.value)}
                    placeholder="Relationship (e.g. Spouse)"
                    className="w-full text-xs px-3.5 py-2.5 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                  <input
                    id="setup-emergency-phone-input"
                    type="tel"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    placeholder="Phone number"
                    className="w-full text-xs px-3.5 py-2.5 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Step 2 Actions */}
              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-2xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  id="setup-step2-skip-btn"
                  type="button"
                  onClick={handleSkipStep2}
                  className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-600 hover:text-slate-800 text-xs font-semibold hover:bg-slate-50 transition cursor-pointer text-center"
                >
                  Skip for now
                </button>
                <button
                  id="setup-step2-next-btn"
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-3 rounded-2xl text-xs shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PREFERENCES & SAVE */}
          {step === 3 && (
            <form onSubmit={handleSaveProfile} className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-teal-600" />
                  <span>Step 3 — Preferences</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select your preferred language and accessibility adjustments.
                </p>
              </div>

              {/* Preferred Language (8 options) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Language
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = selectedLanguage === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setSelectedLanguage(lang.code)}
                        className={`p-3 rounded-xl border text-left text-xs transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'border-teal-500 bg-teal-50/80 text-teal-900 font-bold'
                            : 'border-slate-200 bg-slate-50/40 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div>
                          <p className="font-semibold">{lang.nativeName}</p>
                          <p className="text-[10px] text-slate-500">{lang.englishName}</p>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-teal-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accessibility Options */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-slate-500" />
                  <span>Accessibility Options</span>
                </label>

                <div className="space-y-2.5">
                  {[
                    {
                      id: 'largeText',
                      label: 'Large Text',
                      desc: 'Increases base font size and readable contrast',
                      checked: accessibilityOpts.largeText,
                    },
                    {
                      id: 'highContrast',
                      label: 'High Contrast',
                      desc: 'Sharp contrast borders and distinct element boundaries',
                      checked: accessibilityOpts.highContrast,
                    },
                    {
                      id: 'reducedMotion',
                      label: 'Reduced Motion',
                      desc: 'Minimizes interface transitions and dynamic animations',
                      checked: accessibilityOpts.reducedMotion,
                    },
                    {
                      id: 'simplifiedUI',
                      label: 'Simplified Interface',
                      desc: 'Clean, focused views with simplified touch targets',
                      checked: accessibilityOpts.simplifiedUI,
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50/60 transition cursor-pointer"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-800">{opt.label}</p>
                        <p className="text-[10px] text-slate-500">{opt.desc}</p>
                      </div>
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

              {/* Step 3 Actions */}
              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-3.5 rounded-2xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  id="save-profile-btn"
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-3.5 rounded-2xl text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-teal-200" />
                  <span>{isSaving ? 'Saving Profile...' : 'Save & Continue to Avenza'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
