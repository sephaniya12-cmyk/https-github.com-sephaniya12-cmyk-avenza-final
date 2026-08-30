import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  Clock,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Sparkles,
  Save,
  Check,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  MedicalRecord,
  GroundedMedication,
  GroundedLabResult,
  GroundedClinicalItem,
} from '../types';
import { GroundedFieldCard } from './GroundedFieldCard';

interface HumanVerificationModalProps {
  record: MedicalRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

export const HumanVerificationModal: React.FC<HumanVerificationModalProps> = ({
  record,
  isOpen,
  onClose,
}) => {
  const { verifyRecord, discardRecord, t } = useApp();

  if (!isOpen || !record) return null;

  // Local state for interactive editing and verification
  const [title, setTitle] = useState(record.title);
  const [recordType, setRecordType] = useState(record.recordType);
  const [date, setDate] = useState(record.date);
  const [notes, setNotes] = useState(record.notes || '');

  const [medications, setMedications] = useState<GroundedMedication[]>(
    record.groundedMedications ||
      (record.aiSummary?.medications || []).map((m, idx) => ({
        id: `med-${idx}`,
        name: m.name,
        dosage: m.dosage || '',
        unit: m.unit || 'mg',
        frequency: m.frequency || 'Daily',
        status: record.verificationStatus === 'Verified' ? 'verified' : 'needs_verification',
        source: { pageNumber: 1, rawSnippet: `...${m.name} ${m.dosage || ''} ${m.frequency || ''}...` },
      }))
  );

  const [labs, setLabs] = useState<GroundedLabResult[]>(
    record.groundedLabResults ||
      (record.aiSummary?.testResults || []).map((l, idx) => ({
        id: `lab-${idx}`,
        test: l.test,
        result: l.result,
        unit: l.unit || '',
        referenceRange: l.referenceRange || '',
        flag: l.flag || 'Normal',
        status: record.verificationStatus === 'Verified' ? 'verified' : 'needs_verification',
        source: { pageNumber: 1, rawSnippet: `...${l.test}: ${l.result} ${l.unit || ''}...` },
      }))
  );

  const [allergies, setAllergies] = useState<GroundedClinicalItem[]>(
    record.groundedAllergies ||
      (record.aiSummary?.allergies || []).map((a, idx) => ({
        id: `alg-${idx}`,
        value: a,
        status: record.verificationStatus === 'Verified' ? 'verified' : 'needs_verification',
        source: { pageNumber: 1, rawSnippet: `...Allergies: ${a}...` },
      }))
  );

  const [conditions, setConditions] = useState<GroundedClinicalItem[]>(
    record.groundedConditions ||
      (record.aiSummary?.conditions || []).map((c, idx) => ({
        id: `cnd-${idx}`,
        value: c,
        status: record.verificationStatus === 'Verified' ? 'verified' : 'needs_verification',
        source: { pageNumber: 1, rawSnippet: `...Diagnoses: ${c}...` },
      }))
  );

  const [editingItem, setEditingItem] = useState<{
    type: 'med' | 'lab' | 'alg' | 'cnd';
    id: string;
    value: any;
  } | null>(null);

  const [isSaving, setIsSaving] = useState(false);

  // Verification helpers
  const handleVerifyAll = () => {
    setMedications((prev) => prev.map((m) => ({ ...m, status: 'verified' })));
    setLabs((prev) => prev.map((l) => ({ ...l, status: 'verified' })));
    setAllergies((prev) => prev.map((a) => ({ ...a, status: 'verified' })));
    setConditions((prev) => prev.map((c) => ({ ...c, status: 'verified' })));
  };

  const handleCommitVerification = async () => {
    setIsSaving(true);
    await verifyRecord(record.id, {
      title,
      recordType,
      date,
      notes,
      groundedMedications: medications,
      groundedLabResults: labs,
      groundedAllergies: allergies,
      groundedConditions: conditions,
      stageState: 'verified',
      verificationStatus: 'Verified',
      confirmedAt: new Date().toISOString(),
    });
    setIsSaving(false);
    onClose();
  };

  const handleDiscard = async () => {
    if (confirm('Are you sure you want to discard this staged record?')) {
      await discardRecord(record.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#0A192F] text-white p-5 px-6 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold tracking-tight text-white">Human Verification & Source Grounding</h2>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    record.stageState === 'verified'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {record.stageState === 'verified' ? 'Verified in Permanent History' : 'Staged for Review'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Avenza is designed with privacy-by-design principles, source-grounded AI extraction, and human verification safeguards.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area: Side-by-Side View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 overflow-y-auto flex-1 bg-slate-50/50">
          {/* Left Column: Original Document / OCR Grounding Canvas */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                  <FileText className="w-4 h-4 text-teal-600" />
                  <span>Original Document & OCR Grounding</span>
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  {record.sourceFileName || 'Document'}
                </span>
              </div>

              {/* Document Preview or Raw Text Stream */}
              {record.fileData ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 text-center">
                  <img
                    src={record.fileData}
                    alt="Document Original"
                    className="max-h-64 mx-auto object-contain p-2"
                  />
                </div>
              ) : null}

              <div className="mt-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Document Raw Text / OCR Extract:
                </label>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-mono text-slate-700 max-h-60 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                  {record.rawText ||
                    'Clinical note text captured from original document. Grounded snippets highlight verbatim statements below.'}
                </div>
              </div>

              {/* Privacy Safeguard Badge */}
              <div className="mt-4 p-3 bg-teal-50/60 rounded-xl border border-teal-200/80 text-[11px] text-teal-950 flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <p className="leading-tight">
                  <span className="font-bold">Privacy-by-Design: </span>
                  Identifiers are minimized prior to AI analysis. No data is shared with third-party advertisers.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Grounded Extracted Fields for Human Review */}
          <div className="lg:col-span-7 space-y-4">
            {/* Action Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Extracted Fields for Verification</h3>
                <p className="text-xs text-slate-500">
                  Confirm accuracy, correct values, or reject false positive findings.
                </p>
              </div>
              <button
                type="button"
                onClick={handleVerifyAll}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Verify All Fields</span>
              </button>
            </div>

            {/* Document Core Info Editor */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Document Metadata
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Record Type</label>
                  <select
                    value={recordType}
                    onChange={(e: any) => setRecordType(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-semibold text-slate-900"
                  >
                    <option value="Lab Report">Lab Report</option>
                    <option value="Prescription">Prescription</option>
                    <option value="Discharge Summary">Discharge Summary</option>
                    <option value="Doctor Notes">Doctor Notes</option>
                    <option value="Imaging / Scan">Imaging / Scan</option>
                    <option value="Vaccination">Vaccination</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-semibold text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Grounded Medications Section */}
            {medications.length > 0 && (
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                    <span>Prescriptions & Medications</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                      {medications.length}
                    </span>
                  </h4>
                </div>
                <div className="space-y-2.5">
                  {medications.map((med) => (
                    <GroundedFieldCard
                      key={med.id}
                      id={med.id}
                      label="Medication"
                      primaryValue={`${med.name} ${med.dosage}${med.unit}`}
                      secondaryValue={`Frequency: ${med.frequency || 'As directed'} ${med.notes ? `• ${med.notes}` : ''}`}
                      status={med.status}
                      source={med.source}
                      validationFlags={med.validationFlags}
                      onConfirm={() =>
                        setMedications((prev) =>
                          prev.map((m) => (m.id === med.id ? { ...m, status: 'verified' } : m))
                        )
                      }
                      onEdit={() => {
                        const newName = prompt('Edit Medication Name:', med.name);
                        const newDosage = prompt('Edit Dosage:', med.dosage);
                        if (newName) {
                          setMedications((prev) =>
                            prev.map((m) =>
                              m.id === med.id
                                ? { ...m, name: newName, dosage: newDosage || m.dosage, status: 'modified' }
                                : m
                            )
                          );
                        }
                      }}
                      onReject={() =>
                        setMedications((prev) =>
                          prev.map((m) => (m.id === med.id ? { ...m, status: 'rejected' } : m))
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Grounded Lab Results Section */}
            {labs.length > 0 && (
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                    <span>Laboratory & Diagnostic Panels</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                      {labs.length}
                    </span>
                  </h4>
                </div>
                <div className="space-y-2.5">
                  {labs.map((lab) => (
                    <GroundedFieldCard
                      key={lab.id}
                      id={lab.id}
                      label="Lab Metric"
                      primaryValue={`${lab.test}: ${lab.result} ${lab.unit}`}
                      secondaryValue={`Reference Range: ${lab.referenceRange || 'Not provided'} • Flag: ${lab.flag || 'Normal'}`}
                      badge={lab.flag}
                      badgeType={lab.flag === 'Normal' ? 'normal' : 'warning'}
                      status={lab.status}
                      source={lab.source}
                      validationFlags={lab.validationFlags}
                      onConfirm={() =>
                        setLabs((prev) =>
                          prev.map((l) => (l.id === lab.id ? { ...l, status: 'verified' } : l))
                        )
                      }
                      onEdit={() => {
                        const newResult = prompt('Edit Lab Result Value:', lab.result);
                        if (newResult) {
                          setLabs((prev) =>
                            prev.map((l) =>
                              l.id === lab.id ? { ...l, result: newResult, status: 'modified' } : l
                            )
                          );
                        }
                      }}
                      onReject={() =>
                        setLabs((prev) =>
                          prev.map((l) => (l.id === lab.id ? { ...l, status: 'rejected' } : l))
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Grounded Allergies & Conditions */}
            {(allergies.length > 0 || conditions.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allergies.length > 0 && (
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Allergies Mentioned
                    </h4>
                    {allergies.map((alg) => (
                      <GroundedFieldCard
                        key={alg.id}
                        id={alg.id}
                        label="Allergy"
                        primaryValue={alg.value}
                        status={alg.status}
                        source={alg.source}
                        onConfirm={() =>
                          setAllergies((prev) =>
                            prev.map((a) => (a.id === alg.id ? { ...a, status: 'verified' } : a))
                          )
                        }
                        onEdit={() => {
                          const val = prompt('Edit Allergy:', alg.value);
                          if (val) {
                            setAllergies((prev) =>
                              prev.map((a) => (a.id === alg.id ? { ...a, value: val, status: 'modified' } : a))
                            );
                          }
                        }}
                        onReject={() =>
                          setAllergies((prev) =>
                            prev.map((a) => (a.id === alg.id ? { ...a, status: 'rejected' } : a))
                          )
                        }
                      />
                    ))}
                  </div>
                )}

                {conditions.length > 0 && (
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Conditions & Diagnoses
                    </h4>
                    {conditions.map((cnd) => (
                      <GroundedFieldCard
                        key={cnd.id}
                        id={cnd.id}
                        label="Condition"
                        primaryValue={cnd.value}
                        status={cnd.status}
                        source={cnd.source}
                        onConfirm={() =>
                          setConditions((prev) =>
                            prev.map((c) => (c.id === cnd.id ? { ...c, status: 'verified' } : c))
                          )
                        }
                        onEdit={() => {
                          const val = prompt('Edit Condition:', cnd.value);
                          if (val) {
                            setConditions((prev) =>
                              prev.map((c) => (c.id === cnd.id ? { ...c, value: val, status: 'modified' } : c))
                            );
                          }
                        }}
                        onReject={() =>
                          setConditions((prev) =>
                            prev.map((c) => (c.id === cnd.id ? { ...c, status: 'rejected' } : c))
                          )
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Personal Verification Notes:
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes on doctor discussion, questions for next visit, etc..."
                rows={2}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleDiscard}
            className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center space-x-1.5 transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>Discard Record</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCommitVerification}
              className="bg-[#0D9488] hover:bg-[#0F766E] disabled:bg-slate-300 text-white font-semibold px-6 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-md transition"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{isSaving ? 'Committing...' : 'Commit to Verified Health Record'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
