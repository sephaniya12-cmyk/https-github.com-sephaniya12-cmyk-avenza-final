import React, { useState } from 'react';
import {
  HeartHandshake,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  X,
  Mail,
  UserCheck,
  AlertCircle,
  Stethoscope,
  Key,
  Copy,
  Check,
  ExternalLink,
  Eye,
  Calendar,
  FileText,
  Activity,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Caregiver, CaregiverPermissions, HealthcareProviderShare } from '../types';

export const CaregiverManager: React.FC = () => {
  const {
    caregivers,
    addCaregiver,
    updateCaregiverStatus,
    deleteCaregiver,
    providerShares,
    createProviderShare,
    revokeProviderShare,
    user,
    medications,
    records,
    t,
  } = useApp();

  const profile = user?.profile;

  const [activeTab, setActiveTab] = useState<'caregivers' | 'providers'>('caregivers');

  // Caregiver Form State
  const [isCgModalOpen, setIsCgModalOpen] = useState(false);
  const [cgName, setCgName] = useState('');
  const [cgEmail, setCgEmail] = useState('');
  const [cgRelationship, setCgRelationship] = useState('Family Member');
  const [cgPermissions, setCgPermissions] = useState<CaregiverPermissions>({
    viewRecords: true,
    manageMedications: true,
    manageAppointments: true,
    receiveNotifications: true,
    assistedCare: false,
  });
  const [cgFormError, setCgFormError] = useState<string | null>(null);

  // Provider Share Form State
  const [isProviderModalOpen, setIsProviderModalOpen] = useState(false);
  const [doctorName, setDoctorName] = useState('');
  const [doctorSpecialty, setDoctorSpecialty] = useState('Cardiology');
  const [clinicName, setClinicName] = useState('');
  const [durationHours, setDurationHours] = useState(168); // 7 days default
  const [shareScope, setShareScope] = useState({
    records: true,
    medications: true,
    allergies: true,
    conditions: true,
    timeline: true,
    emergencyInfo: true,
  });
  const [providerFormError, setProviderFormError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Doctor Clinical Preview State
  const [previewShare, setPreviewShare] = useState<HealthcareProviderShare | null>(null);

  const handleSaveCaregiver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cgName.trim()) {
      setCgFormError('Caregiver name is required.');
      return;
    }
    if (!cgEmail.trim() || !cgEmail.includes('@')) {
      setCgFormError('A valid email address is required.');
      return;
    }

    await addCaregiver({
      name: cgName,
      email: cgEmail,
      relationship: cgRelationship,
      permissions: cgPermissions,
      status: 'approved',
    });

    setIsCgModalOpen(false);
    setCgName('');
    setCgEmail('');
    setCgRelationship('Family Member');
    setCgPermissions({
      viewRecords: true,
      manageMedications: true,
      manageAppointments: true,
      receiveNotifications: true,
      assistedCare: false,
    });
  };

  const handleCreateProviderShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorName.trim()) {
      setProviderFormError("Doctor / Provider's name is required.");
      return;
    }

    if (createProviderShare) {
      await createProviderShare(
        {
          providerName: doctorName,
          providerSpecialty: doctorSpecialty,
          clinicOrHospital: clinicName || 'Outpatient Clinic',
          sharedItems: {
            ...shareScope,
            selectedRecordIds: [],
          },
        },
        durationHours
      );
    }

    setIsProviderModalOpen(false);
    setDoctorName('');
    setClinicName('');
    setProviderFormError(null);
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16" id="shared-access-manager-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.caregiver} & Provider Access</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Grant secure, granular access to trusted family members, caregivers, and authorized healthcare providers.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {activeTab === 'caregivers' ? (
            <button
              id="add-caregiver-header-btn"
              onClick={() => {
                setCgFormError(null);
                setIsCgModalOpen(true);
              }}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-md transition shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Caregiver</span>
            </button>
          ) : (
            <button
              id="create-doctor-pass-header-btn"
              onClick={() => {
                setProviderFormError(null);
                setIsProviderModalOpen(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-md transition shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Generate Doctor Access Pass</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-2xl w-fit">
        <button
          id="tab-family-caregivers"
          onClick={() => setActiveTab('caregivers')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
            activeTab === 'caregivers'
              ? 'bg-white text-teal-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HeartHandshake className="w-4 h-4 text-teal-600" />
          <span>Family & Caregivers ({caregivers.length})</span>
        </button>

        <button
          id="tab-doctor-provider-access"
          onClick={() => setActiveTab('providers')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
            activeTab === 'providers'
              ? 'bg-white text-indigo-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Stethoscope className="w-4 h-4 text-indigo-600" />
          <span>Authorized Doctors & Providers ({(providerShares || []).length})</span>
        </button>
      </div>

      {/* TAB 1: CAREGIVERS */}
      {activeTab === 'caregivers' && (
        <div>
          {caregivers.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
              <HeartHandshake className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No Caregivers Added Yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                You can invite family members or healthcare proxies to help view records, manage appointment schedules, or track daily medications.
              </p>
              <button
                onClick={() => setIsCgModalOpen(true)}
                className="mt-4 bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold px-4 py-2 rounded-xl text-xs transition"
              >
                Add First Caregiver
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="caregivers-cards-grid">
              {caregivers.map((cg) => (
                <div
                  key={cg.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-sm">
                          {cg.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">{cg.name}</h3>
                          <p className="text-[11px] text-slate-400">{cg.relationship} • {cg.email}</p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          cg.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : cg.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {cg.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Granular Permissions Matrix */}
                    <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Granted Permissions
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="flex items-center space-x-1.5">
                          <span className={`w-2 h-2 rounded-full ${cg.permissions.viewRecords ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          <span className={cg.permissions.viewRecords ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                            View Records
                          </span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className={`w-2 h-2 rounded-full ${cg.permissions.manageMedications ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          <span className={cg.permissions.manageMedications ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                            Manage Medications
                          </span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className={`w-2 h-2 rounded-full ${cg.permissions.manageAppointments ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          <span className={cg.permissions.manageAppointments ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                            Manage Appointments
                          </span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className={`w-2 h-2 rounded-full ${cg.permissions.receiveNotifications ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          <span className={cg.permissions.receiveNotifications ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                            Receive Alerts
                          </span>
                        </div>
                      </div>
                      {cg.permissions.assistedCare && (
                        <div className="mt-2 pt-2 border-t border-slate-200/80 text-[10px] text-teal-800 font-semibold flex items-center space-x-1">
                          <Shield className="w-3 h-3 text-teal-600" />
                          <span>Assisted Care Mode Enabled</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                    <button
                      onClick={() => deleteCaregiver(cg.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition"
                      title="Remove Caregiver"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center space-x-2">
                      {cg.status === 'approved' ? (
                        <button
                          onClick={() => updateCaregiverStatus(cg.id, 'revoked')}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-800 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                        >
                          Revoke Access
                        </button>
                      ) : (
                        <button
                          onClick={() => updateCaregiverStatus(cg.id, 'approved')}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                        >
                          Approve Access
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HEALTHCARE PROVIDER ACCESS (PROTOTYPE) */}
      {activeTab === 'providers' && (
        <div className="space-y-4" id="provider-access-section">
          {/* Explanation Banner */}
          <div className="bg-indigo-50 border border-indigo-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-indigo-950">Authorized Healthcare Provider Sharing (Prototype)</h3>
                <p className="text-xs text-indigo-800/80 mt-0.5 max-w-2xl leading-relaxed">
                  Provide temporary, time-bound read access to your physician or hospital clinic. Access automatically expires, requires no patient password sharing, and can be revoked at any instant.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsProviderModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs shrink-0 shadow-sm transition flex items-center space-x-1.5"
            >
              <Key className="w-3.5 h-3.5" />
              <span>New Doctor Pass</span>
            </button>
          </div>

          {/* Provider Share Passes */}
          {(!providerShares || providerShares.length === 0) ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
              <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No Doctor Access Passes Generated</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Going to a specialist appointment or clinic visit? Generate a secure 6-character access pass so your doctor can view your verified medication history and recent lab trends.
              </p>
              <button
                onClick={() => setIsProviderModalOpen(true)}
                className="mt-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-semibold px-4 py-2 rounded-xl text-xs transition"
              >
                Generate First Doctor Pass
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {providerShares.map((share) => {
                const isRevoked = share.status === 'revoked';
                const isExpired = new Date(share.expiresAt).getTime() < Date.now();
                const isActive = !isRevoked && !isExpired;

                return (
                  <div
                    key={share.id}
                    className={`bg-white rounded-2xl p-5 border shadow-sm transition flex flex-col justify-between ${
                      isActive ? 'border-indigo-200 hover:border-indigo-300' : 'border-slate-200 opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center space-x-2">
                          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                            <Stethoscope className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-sm">{share.providerName}</h3>
                            <p className="text-[11px] text-slate-400">
                              {share.providerSpecialty || 'General Care'} • {share.clinicOrHospital}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : isRevoked
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {isActive ? 'ACTIVE' : isRevoked ? 'REVOKED' : 'EXPIRED'}
                        </span>
                      </div>

                      {/* Access Code Box */}
                      <div className="mt-3 p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
                            Doctor Access Passcode
                          </p>
                          <p className="text-base font-mono font-black tracking-widest text-white mt-0.5">
                            {share.shareCode}
                          </p>
                        </div>
                        <button
                          onClick={() => handleCopy(share.shareCode)}
                          className="bg-white/10 hover:bg-white/20 text-white text-xs px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition font-medium"
                          title="Copy Passcode"
                        >
                          {copiedCode === share.shareCode ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Shared Scope Summary */}
                      <div className="mt-3 space-y-1 text-xs text-slate-600">
                        <p className="text-[11px] text-slate-500">
                          <strong>Expires:</strong> {new Date(share.expiresAt).toLocaleString()}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {share.sharedItems.records && (
                            <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                              Medical Records
                            </span>
                          )}
                          {share.sharedItems.medications && (
                            <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                              Medications
                            </span>
                          )}
                          {share.sharedItems.allergies && (
                            <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                              Allergies
                            </span>
                          )}
                          {share.sharedItems.timeline && (
                            <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                              Health Timeline
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                      <button
                        onClick={() => setPreviewShare(share)}
                        className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 flex items-center space-x-1 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview Doctor View</span>
                      </button>

                      {isActive && (
                        <button
                          onClick={() => revokeProviderShare && revokeProviderShare(share.id)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold px-3 py-1.5 rounded-xl transition"
                        >
                          Revoke Pass
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: ADD CAREGIVER */}
      {isCgModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#0A192F] text-white p-5 px-6 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Add Caregiver</h2>
                  <p className="text-xs text-slate-300">Invite a trusted contact to assist with care</p>
                </div>
              </div>
              <button
                onClick={() => setIsCgModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCaregiver} className="p-6 space-y-4">
              {cgFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{cgFormError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Caregiver Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. David Vance"
                  value={cgName}
                  onChange={(e) => setCgName(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. david.vance@example.com"
                  value={cgEmail}
                  onChange={(e) => setCgEmail(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Relationship
                </label>
                <select
                  value={cgRelationship}
                  onChange={(e) => setCgRelationship(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white"
                >
                  <option value="Son / Daughter">Son / Daughter</option>
                  <option value="Spouse / Partner">Spouse / Partner</option>
                  <option value="Parent">Parent</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Professional Nurse / Caregiver">Professional Nurse / Caregiver</option>
                  <option value="Legal Guardian">Legal Guardian</option>
                  <option value="Friend">Friend</option>
                </select>
              </div>

              {/* Granular Permissions Toggle */}
              <div className="pt-2">
                <p className="text-xs font-bold text-slate-800 mb-2">Access & Permissions:</p>
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cgPermissions.viewRecords}
                      onChange={(e) =>
                        setCgPermissions({ ...cgPermissions, viewRecords: e.target.checked })
                      }
                      className="w-4 h-4 text-teal-600 rounded"
                    />
                    <span className="text-slate-700">View Medical Records & Lab Reports</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cgPermissions.manageMedications}
                      onChange={(e) =>
                        setCgPermissions({ ...cgPermissions, manageMedications: e.target.checked })
                      }
                      className="w-4 h-4 text-teal-600 rounded"
                    />
                    <span className="text-slate-700">Manage Medications & Dosages</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cgPermissions.manageAppointments}
                      onChange={(e) =>
                        setCgPermissions({ ...cgPermissions, manageAppointments: e.target.checked })
                      }
                      className="w-4 h-4 text-teal-600 rounded"
                    />
                    <span className="text-slate-700">Schedule & Update Appointments</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cgPermissions.receiveNotifications}
                      onChange={(e) =>
                        setCgPermissions({ ...cgPermissions, receiveNotifications: e.target.checked })
                      }
                      className="w-4 h-4 text-teal-600 rounded"
                    />
                    <span className="text-slate-700">Receive Emergency & Reminder Alerts</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer pt-1 border-t border-slate-200">
                    <input
                      type="checkbox"
                      checked={cgPermissions.assistedCare}
                      onChange={(e) =>
                        setCgPermissions({ ...cgPermissions, assistedCare: e.target.checked })
                      }
                      className="w-4 h-4 text-teal-600 rounded"
                    />
                    <span className="text-slate-900 font-semibold">
                      Enable Assisted Care Proxy Access
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCgModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-5 py-2.5 rounded-xl text-xs shadow-md transition"
                >
                  Save Caregiver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: GENERATE DOCTOR ACCESS PASS */}
      {isProviderModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#0A192F] text-white p-5 px-6 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Generate Doctor Access Pass</h2>
                  <p className="text-xs text-slate-300">Create time-limited access for your physician</p>
                </div>
              </div>
              <button
                onClick={() => setIsProviderModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProviderShare} className="p-6 space-y-4">
              {providerFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{providerFormError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Doctor / Provider Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Sarah Jenkins, MD"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Specialty</label>
                  <input
                    type="text"
                    placeholder="e.g. Cardiology, Endocrinology"
                    value={doctorSpecialty}
                    onChange={(e) => setDoctorSpecialty(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Clinic / Hospital</label>
                  <input
                    type="text"
                    placeholder="e.g. City General Hospital"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Access Duration (Auto-Expires)
                </label>
                <select
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  <option value={24}>24 Hours (Single Appointment)</option>
                  <option value={168}>7 Days (Weekly Review)</option>
                  <option value={720}>30 Days (Follow-up Period)</option>
                </select>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800 mb-2">Select Shared Clinical Scope:</p>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareScope.records}
                      onChange={(e) => setShareScope({ ...shareScope, records: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <span className="text-slate-700">Lab & Medical Records</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareScope.medications}
                      onChange={(e) => setShareScope({ ...shareScope, medications: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <span className="text-slate-700">Active Medications</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareScope.allergies}
                      onChange={(e) => setShareScope({ ...shareScope, allergies: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <span className="text-slate-700">Allergies & Conditions</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareScope.timeline}
                      onChange={(e) => setShareScope({ ...shareScope, timeline: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <span className="text-slate-700">Health Timeline</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsProviderModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl text-xs shadow-md transition"
                >
                  Generate Passcode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DOCTOR CLINICAL VIEW PREVIEW */}
      {previewShare && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-50 w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Doctor View Top Bar */}
            <div className="bg-indigo-950 text-white p-5 px-6 flex items-center justify-between border-b border-indigo-900">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-base font-bold text-white">
                      Avenza Provider Clinical Portal
                    </h2>
                    <span className="bg-indigo-800 text-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded">
                      Doctor View Preview
                    </span>
                  </div>
                  <p className="text-xs text-indigo-300">
                    Authorized Provider: {previewShare.providerName} ({previewShare.providerSpecialty || 'Specialist'})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPreviewShare(null)}
                className="text-indigo-300 hover:text-white p-1 rounded-lg hover:bg-indigo-900 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Doctor Content View */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Patient Banner */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Patient Summary</span>
                  <h3 className="text-lg font-bold text-slate-900">{profile?.fullName || 'Patient'}</h3>
                  <p className="text-xs text-slate-500">
                    DOB: {profile?.dob || '1976-04-12'} • Age: {profile?.age || 48} • Blood Group: <strong className="text-slate-800">{profile?.bloodGroup || 'O+'}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Passcode Validity</span>
                  <p className="text-xs font-bold text-emerald-700">
                    Active until {new Date(previewShare.expiresAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Known Allergies & Conditions */}
              {previewShare.sharedItems.allergies && (
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Documented Allergies & Chronic Conditions
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80">
                      <p className="text-[11px] font-bold text-amber-900">Allergies</p>
                      <p className="text-xs text-amber-800 mt-0.5">
                        {profile?.allergies && profile.allergies.length > 0 ? profile.allergies.join(', ') : 'None listed'}
                      </p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-xl border border-blue-200/80">
                      <p className="text-[11px] font-bold text-blue-900">Conditions</p>
                      <p className="text-xs text-blue-800 mt-0.5">
                        {profile?.conditions && profile.conditions.length > 0 ? profile.conditions.join(', ') : 'None listed'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Active Prescriptions */}
              {previewShare.sharedItems.medications && (
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Active Verified Medications ({medications.filter((m) => m.isActive).length})
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {medications.filter((m) => m.isActive).map((m) => (
                      <div key={m.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{m.name}</span>
                          <span className="text-teal-700 ml-1.5 font-semibold">
                            {m.dosage} {m.unit}
                          </span>
                          <p className="text-[11px] text-slate-500 mt-0.5">{m.frequency} {m.notes && `• "${m.notes}"`}</p>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          Active
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Medical Records & Lab Reports */}
              {previewShare.sharedItems.records && (
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Recent Verified Records & Lab Reports ({records.length})
                  </h4>
                  <div className="space-y-2">
                    {records.slice(0, 3).map((r) => (
                      <div key={r.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{r.title}</span>
                          <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
                            {r.recordType}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">Date: {r.date} • Source: {r.sourceFileName}</p>
                        {r.aiSummary?.simpleExplanation && (
                          <p className="text-xs text-slate-700 italic bg-white p-2 rounded-lg border border-slate-100 mt-1">
                            "{r.aiSummary.simpleExplanation}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setPreviewShare(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
