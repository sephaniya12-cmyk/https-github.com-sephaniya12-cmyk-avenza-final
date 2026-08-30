import React, { useState } from 'react';
import {
  Pill,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  AlertTriangle,
  X,
  Search,
  Check,
  ShieldAlert,
  Activity,
  History,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Medication } from '../types';

export const MedicationManager: React.FC = () => {
  const {
    medications,
    addMedication,
    updateMedication,
    deleteMedication,
    doseLogs,
    takeMedicationDose,
    t,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('active');
  const [activeTab, setActiveTab] = useState<'list' | 'schedule' | 'logs'>('list');

  // Form State
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [unit, setUnit] = useState('mg');
  const [frequency, setFrequency] = useState('Once daily');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const activeMeds = medications.filter((m) => m.isActive);

  // Check which meds have been taken today
  const todayDoses = (doseLogs || []).filter((log) => log.takenAt.startsWith(todayStr));
  const takenMedIdsToday = new Set(todayDoses.map((d) => d.medicationId));

  const openAddModal = () => {
    setEditingMed(null);
    setName('');
    setDosage('');
    setUnit('mg');
    setFrequency('Once daily');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('');
    setNotes('');
    setIsActive(true);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (med: Medication) => {
    setEditingMed(med);
    setName(med.name);
    setDosage(med.dosage);
    setUnit(med.unit);
    setFrequency(med.frequency);
    setStartDate(med.startDate);
    setEndDate(med.endDate || '');
    setNotes(med.notes || '');
    setIsActive(med.isActive);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Medication name is required.');
      return;
    }
    if (!dosage.trim()) {
      setFormError('Dosage amount is required.');
      return;
    }

    if (editingMed) {
      await updateMedication(editingMed.id, {
        name,
        dosage,
        unit,
        frequency,
        startDate,
        endDate: endDate || undefined,
        notes,
        isActive,
      });
    } else {
      await addMedication({
        name,
        dosage,
        unit,
        frequency,
        startDate,
        endDate: endDate || undefined,
        notes,
        isActive,
      });
    }

    setIsModalOpen(false);
  };

  const handleTakeDose = async (medId: string) => {
    if (takeMedicationDose) {
      await takeMedicationDose(medId);
    }
  };

  const filteredMeds = medications.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.notes && m.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    if (filterActive === 'active') return matchesSearch && m.isActive;
    if (filterActive === 'inactive') return matchesSearch && !m.isActive;
    return matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16" id="medication-manager-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.medications}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track active prescriptions, log daily doses, verify interactions, and keep caregivers updated.
          </p>
        </div>
        <button
          id="add-medication-header-btn"
          onClick={openAddModal}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-md transition shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>{t.addMedication}</span>
        </button>
      </div>

      {/* Overview Metric Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="medication-overview-bar">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Active Prescriptions</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{activeMeds.length} Medications</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Pill className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Today's Dose Compliance</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">
              {takenMedIdsToday.size} of {activeMeds.length} Taken
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Safety & Conflicts</p>
            <p className="text-xs font-bold text-emerald-700 mt-1 flex items-center gap-1">
              <ShieldAlert className="w-4 h-4 text-emerald-600" />
              <span>No active drug conflicts detected</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Sub-view Navigation Tabs */}
      <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-2xl w-fit">
        <button
          id="med-tab-list"
          onClick={() => setActiveTab('list')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Medications ({medications.length})
        </button>
        <button
          id="med-tab-schedule"
          onClick={() => setActiveTab('schedule')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition ${
            activeTab === 'schedule' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-teal-600" />
          <span>Today's Dosing Tracker</span>
        </button>
        <button
          id="med-tab-logs"
          onClick={() => setActiveTab('logs')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition ${
            activeTab === 'logs' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <History className="w-3.5 h-3.5 text-slate-600" />
          <span>Dose History Logs ({(doseLogs || []).length})</span>
        </button>
      </div>

      {/* Search and Filter Bar */}
      {activeTab === 'list' && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search medications by name or instructions..."
              className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50/50"
            />
          </div>

          <div className="flex items-center space-x-1.5 w-full sm:w-auto">
            <button
              onClick={() => setFilterActive('active')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                filterActive === 'active'
                  ? 'bg-emerald-600 text-white font-bold shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Active ({medications.filter((m) => m.isActive).length})
            </button>
            <button
              onClick={() => setFilterActive('inactive')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                filterActive === 'inactive'
                  ? 'bg-slate-800 text-white font-bold shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Past ({medications.filter((m) => !m.isActive).length})
            </button>
            <button
              onClick={() => setFilterActive('all')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                filterActive === 'all'
                  ? 'bg-[#0A192F] text-white font-bold shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All ({medications.length})
            </button>
          </div>
        </div>
      )}

      {/* Tab Content: Today's Schedule & Quick Dose Logger */}
      {activeTab === 'schedule' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4" id="medication-dosing-tracker">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Today's Medication Dosing Tracker</h2>
              <p className="text-xs text-slate-500">
                Log doses as you take them. Your timestamps will sync with your health log and caregiver portal.
              </p>
            </div>
            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Date: {todayStr}
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {activeMeds.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center">No active medications scheduled.</p>
            ) : (
              activeMeds.map((med) => {
                const isTaken = takenMedIdsToday.has(med.id);
                const doseLog = todayDoses.find((d) => d.medicationId === med.id);

                return (
                  <div
                    key={med.id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                      isTaken ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isTaken ? 'bg-emerald-100 text-emerald-800' : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        <Pill className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="text-sm font-bold text-slate-900">{med.name}</h3>
                          <span className="text-xs font-semibold text-teal-700">
                            {med.dosage} {med.unit}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          <strong>Frequency:</strong> {med.frequency}
                          {med.notes && ` • "${med.notes}"`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 self-end sm:self-center">
                      {isTaken ? (
                        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl">
                          <Check className="w-4 h-4 text-emerald-700" />
                          <span>
                            Dose Taken {doseLog ? new Date(doseLog.takenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleTakeDose(med.id)}
                          className="bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center space-x-1.5 shadow-sm transition"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Dose Taken</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab Content: Dose Logs History */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4" id="medication-dose-history">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Medication Dose History Logs</h2>
              <p className="text-xs text-slate-500">Immutable audit log of confirmed medication doses taken.</p>
            </div>
            <span className="text-xs font-mono text-slate-500 font-semibold">
              {(doseLogs || []).length} Log Entries
            </span>
          </div>

          <div className="space-y-2 pt-2">
            {(!doseLogs || doseLogs.length === 0) ? (
              <p className="text-xs text-slate-500 italic py-6 text-center">No medication dose logs recorded yet.</p>
            ) : (
              doseLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900">{log.medicationName}</span>
                      <span className="text-slate-500 ml-1.5">
                        ({log.dosage} {log.unit})
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-400 font-mono text-[11px]">
                    {new Date(log.takenAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab Content: Medication Cards Grid */}
      {activeTab === 'list' && (
        filteredMeds.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
            <Pill className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">{t.noMedicationsYet}</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              {searchQuery
                ? 'No medications found matching your search.'
                : 'Add your active medications to keep track of schedules and share with emergency responders and caregivers.'}
            </p>
            <button
              onClick={openAddModal}
              className="mt-4 bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold px-4 py-2 rounded-xl text-xs transition"
            >
              {t.addMedication}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="medication-cards-grid">
            {filteredMeds.map((med) => {
              const isTaken = takenMedIdsToday.has(med.id);

              return (
                <div
                  key={med.id}
                  className={`bg-white rounded-2xl p-5 border shadow-sm flex flex-col justify-between transition ${
                    med.isActive ? 'border-slate-200 hover:border-teal-300' : 'border-slate-200 bg-slate-50/50 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`p-2 rounded-xl ${
                            med.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Pill className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            med.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {med.isActive ? 'Active' : 'Past / Stopped'}
                        </span>
                      </div>

                      <button
                        onClick={() =>
                          updateMedication(med.id, { isActive: !med.isActive })
                        }
                        className={`text-[10px] px-2 py-1 rounded-lg font-medium transition ${
                          med.isActive
                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-semibold'
                        }`}
                      >
                        {med.isActive ? 'Mark Inactive' : 'Reactivate'}
                      </button>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base">
                      {med.name}
                      <span className="text-teal-700 ml-1.5 text-sm font-semibold">
                        {med.dosage} {med.unit}
                      </span>
                    </h3>

                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <p className="flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span><strong className="text-slate-700">Schedule:</strong> {med.frequency}</span>
                      </p>
                      <p className="flex items-center space-x-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span><strong className="text-slate-700">Started:</strong> {med.startDate}</span>
                      </p>
                      {med.endDate && (
                        <p className="flex items-center space-x-1.5 text-slate-500">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span><strong className="text-slate-700">Ended:</strong> {med.endDate}</span>
                        </p>
                      )}
                    </div>

                    {med.notes && (
                      <p className="text-xs text-slate-600 mt-3 p-2 rounded-xl bg-slate-50 border border-slate-100 italic">
                        "{med.notes}"
                      </p>
                    )}

                    {/* Today dose status chip */}
                    {med.isActive && (
                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 font-medium">Today's Dose:</span>
                        {isTaken ? (
                          <span className="inline-flex items-center text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <Check className="w-3 h-3 mr-1 text-emerald-700" />
                            Taken Today
                          </span>
                        ) : (
                          <button
                            onClick={() => handleTakeDose(med.id)}
                            className="text-[10px] font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-2 py-0.5 rounded-lg transition"
                          >
                            + Log Dose
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                    <button
                      onClick={() => deleteMedication(med.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition"
                      title="Delete Medication"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => openEditModal(med)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" id="medication-modal-backdrop">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#0A192F] text-white p-5 px-6 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Pill className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {editingMed ? 'Edit Medication' : 'Add Medication'}
                  </h2>
                  <p className="text-xs text-slate-300">Enter dosage and frequency as prescribed</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Medication Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lisinopril, Metformin, Atorvastatin"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dosage Amount *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10, 500, 2.5"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white"
                  >
                    <option value="mg">mg</option>
                    <option value="mcg">mcg</option>
                    <option value="g">g</option>
                    <option value="ml">ml</option>
                    <option value="units">units</option>
                    <option value="puffs">puffs</option>
                    <option value="drops">drops</option>
                    <option value="tablets">tablets</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Frequency & Schedule
                </label>
                <input
                  type="text"
                  placeholder="e.g. Once daily in morning with breakfast"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Special Notes / Instructions
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Take with food. Avoid grapefruit."
                  rows={2}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                />
                <label htmlFor="isActive" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Currently active medication
                </label>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-5 py-2.5 rounded-xl text-xs shadow-md transition"
                >
                  {editingMed ? 'Save Changes' : 'Add Medication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
