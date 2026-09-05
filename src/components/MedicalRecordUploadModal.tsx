import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  Clock,
  Edit3,
  Trash2,
  Sparkles,
  Info,
  ShieldCheck,
  Check,
  FileCheck,
  Eye,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AISummaryData,
  VerificationStatus,
  DocumentStageState,
  DocumentProcessingState,
  OcrQualityReport,
  PiiMinimizationReport,
  GroundedMedication,
  GroundedLabResult,
  GroundedClinicalItem,
} from '../types';
import { GroundedFieldCard } from './GroundedFieldCard';

interface MedicalRecordUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MedicalRecordUploadModal: React.FC<MedicalRecordUploadModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { addRecord, stageRecord, token, isDemoMode, t } = useApp();

  const [file, setFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTimedOut, setIsTimedOut] = useState(false);

  // Review and Staging state
  const [step, setStep] = useState<'select' | 'processing' | 'review' | 'edit'>('select');
  const [extractedTitle, setExtractedTitle] = useState('');
  const [extractedRecordType, setExtractedRecordType] = useState<
    'Lab Report' | 'Prescription' | 'Discharge Summary' | 'Doctor Notes' | 'Imaging / Scan' | 'Vaccination' | 'Other'
  >('Lab Report');
  const [extractedDate, setExtractedDate] = useState(new Date().toISOString().split('T')[0]);
  const [aiSummary, setAiSummary] = useState<AISummaryData | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('Needs Review');
  const [aiStatus, setAiStatus] = useState<'success' | 'unavailable' | 'failed' | 'not_requested'>('not_requested');
  const [notes, setNotes] = useState('');

  // Mentor Review & Safety Pipeline state
  const [processingStatus, setProcessingStatus] = useState<DocumentProcessingState>('Uploaded');
  const [ocrQuality, setOcrQuality] = useState<OcrQualityReport | null>(null);
  const [piiReport, setPiiReport] = useState<PiiMinimizationReport | null>(null);
  const [dateConflicts, setDateConflicts] = useState<string[]>([]);

  // Grounded arrays
  const [groundedMedications, setGroundedMedications] = useState<GroundedMedication[]>([]);
  const [groundedLabResults, setGroundedLabResults] = useState<GroundedLabResult[]>([]);
  const [groundedAllergies, setGroundedAllergies] = useState<GroundedClinicalItem[]>([]);
  const [groundedConditions, setGroundedConditions] = useState<GroundedClinicalItem[]>([]);
  const [groundedDates, setGroundedDates] = useState<GroundedClinicalItem[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileValidation = (selectedFile: File) => {
    setErrorMessage(null);
    setIsTimedOut(false);

    // 1. Check size: max 15MB
    const maxSizeBytes = 15 * 1024 * 1024;
    if (selectedFile.size > maxSizeBytes) {
      setErrorMessage('File size exceeds the 15MB limit. Please upload a smaller file.');
      return false;
    }

    // 2. Check empty file
    if (selectedFile.size === 0) {
      setErrorMessage('The selected file is empty (0 bytes). Please choose a valid document.');
      return false;
    }

    // 3. Check format: PDF, JPG, JPEG, PNG
    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(pdf|jpg|jpeg|png)$/i)) {
      setErrorMessage('Unsupported file format. Only PDF, JPG, and PNG files are accepted.');
      return false;
    }

    setFile(selectedFile);
    setExtractedTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));

    // Read base64
    const reader = new FileReader();
    reader.onload = () => {
      setFileBase64(reader.result as string);
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read document file. The file may be corrupted.');
    };
    reader.readAsDataURL(selectedFile);

    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileValidation(e.dataTransfer.files[0]);
    }
  };

  const startAnalysis = async () => {
    if (!file && !rawText) {
      setErrorMessage('Please select a document file or enter document text.');
      return;
    }

    setStep('processing');
    setIsProcessing(true);
    setElapsedSeconds(0);
    setIsTimedOut(false);
    setErrorMessage(null);

    // Start 30s elapsed timer
    let seconds = 0;
    timerRef.current = setInterval(() => {
      seconds++;
      setElapsedSeconds(seconds);
      if (seconds >= 30) {
        if (timerRef.current) clearInterval(timerRef.current);
        if (abortControllerRef.current) abortControllerRef.current.abort();
        setIsProcessing(false);
        setIsTimedOut(true);
        setStep('select');
      }
    }, 1000);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/ai/analyze-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          fileName: file?.name || 'Document.pdf',
          fileType: file?.type || 'application/pdf',
          fileBase64: fileBase64,
          rawText: rawText,
          isDemo: isDemoMode,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (timerRef.current) clearInterval(timerRef.current);

      if (response.status === 408) {
        setIsTimedOut(true);
        setIsProcessing(false);
        setStep('select');
        return;
      }

      const data = await response.json();
      setIsProcessing(false);

      setProcessingStatus(data.processingStatus || (data.success ? 'Successfully extracted' : 'Needs Verification'));
      setOcrQuality(data.ocrQuality || null);
      setPiiReport(data.piiReport || null);
      setDateConflicts(data.dateConflicts || []);

      if (data.success && data.summary) {
        setAiSummary(data.summary);
        setAiStatus('success');
        setExtractedTitle(data.summary.documentType || file?.name || 'Medical Document');
        if (data.summary.documentDate && data.summary.documentDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
          setExtractedDate(data.summary.documentDate);
        } else if (data.summary.dateMentioned && data.summary.dateMentioned.match(/^\d{4}-\d{2}-\d{2}$/)) {
          setExtractedDate(data.summary.dateMentioned);
        }

        // Store grounded fields
        setGroundedMedications(data.groundedMedications || []);
        setGroundedLabResults(data.groundedLabResults || []);
        setGroundedAllergies(data.groundedAllergies || []);
        setGroundedConditions(data.groundedConditions || []);
        setGroundedDates(data.groundedDates || []);

        // Infer record type
        const docTypeLower = (data.summary.documentType || '').toLowerCase();
        if (docTypeLower.includes('lab') || docTypeLower.includes('blood') || docTypeLower.includes('test')) {
          setExtractedRecordType('Lab Report');
        } else if (docTypeLower.includes('prescription') || docTypeLower.includes('rx')) {
          setExtractedRecordType('Prescription');
        } else if (docTypeLower.includes('discharge')) {
          setExtractedRecordType('Discharge Summary');
        } else if (docTypeLower.includes('note') || docTypeLower.includes('consult')) {
          setExtractedRecordType('Doctor Notes');
        } else if (docTypeLower.includes('scan') || docTypeLower.includes('mri') || docTypeLower.includes('x-ray')) {
          setExtractedRecordType('Imaging / Scan');
        }

        setVerificationStatus('Needs Review');
        setStep('review');
      } else {
        // AI unavailable, degraded OCR, or failed schema validation
        setAiStatus('unavailable');
        setAiSummary(null);
        setVerificationStatus('Needs Review');
        setStep('review');
      }
    } catch (err: any) {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsProcessing(false);
      if (err.name === 'AbortError') {
        setIsTimedOut(true);
        setStep('select');
      } else {
        setErrorMessage(err.message || 'An unexpected error occurred during processing.');
        setStep('select');
      }
    }
  };

  const handleStageForReview = async () => {
    const success = await stageRecord({
      title: extractedTitle || file?.name || 'Staged Medical Document',
      recordType: extractedRecordType,
      date: extractedDate,
      sourceFileName: file?.name || 'Manual_Entry.pdf',
      fileType: file?.type || 'application/pdf',
      fileData: fileBase64 || undefined,
      aiSummary: aiSummary,
      aiStatus: aiStatus,
      rawText: rawText,
      notes: notes,
      processingStatus,
      ocrQuality: ocrQuality || undefined,
      piiReport: piiReport || undefined,
      groundedMedications,
      groundedLabResults,
      groundedAllergies,
      groundedConditions,
      groundedDates,
    });

    if (success) {
      resetModal();
      onClose();
    } else {
      setErrorMessage('Failed to stage record. Please try again.');
    }
  };

  const handleConfirmAndSave = async () => {
    // Mark verified fields
    const verifiedMeds = groundedMedications.map((m) => ({ ...m, status: 'verified' as const }));
    const verifiedLabs = groundedLabResults.map((l) => ({ ...l, status: 'verified' as const }));

    const success = await addRecord({
      title: extractedTitle || file?.name || 'Medical Record',
      recordType: extractedRecordType,
      date: extractedDate,
      sourceFileName: file?.name || 'Manual_Entry.pdf',
      fileType: file?.type || 'application/pdf',
      fileData: fileBase64 || undefined,
      aiSummary: aiSummary,
      aiStatus: aiStatus,
      verificationStatus: 'Verified',
      stageState: 'verified',
      rawText: rawText,
      notes: notes,
      processingStatus: 'Successfully extracted',
      ocrQuality: ocrQuality || undefined,
      piiReport: piiReport || undefined,
      groundedMedications: verifiedMeds,
      groundedLabResults: verifiedLabs,
      groundedAllergies,
      groundedConditions,
      groundedDates,
    });

    if (success) {
      resetModal();
      onClose();
    } else {
      setErrorMessage('Failed to save record to your profile. Please try again.');
    }
  };

  const resetModal = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (abortControllerRef.current) abortControllerRef.current.abort();
    setFile(null);
    setFileBase64(null);
    setRawText('');
    setIsProcessing(false);
    setElapsedSeconds(0);
    setErrorMessage(null);
    setIsTimedOut(false);
    setStep('select');
    setAiSummary(null);
    setNotes('');
    setProcessingStatus('Uploaded');
    setOcrQuality(null);
    setPiiReport(null);
    setDateConflicts([]);
    setGroundedMedications([]);
    setGroundedLabResults([]);
    setGroundedAllergies([]);
    setGroundedConditions([]);
    setGroundedDates([]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#0A192F] text-white p-5 px-6 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white">{t.uploadDocument}</h2>
              <p className="text-xs text-slate-300">
                {step === 'select' && 'Select a medical report, prescription, or lab result'}
                {step === 'processing' && 'Extracting and source-grounding clinical facts (max 30s)'}
                {step === 'review' && 'Human-in-the-Loop review: verify source-grounded findings'}
                {step === 'edit' && 'Edit extracted details before confirming'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              resetModal();
              onClose();
            }}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Upload Error</p>
                <p className="mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* 30-Second Timeout Banner */}
          {isTimedOut && (
            <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start space-x-3">
              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-sm text-amber-950">Processing Time Limit Reached</p>
                <p className="mt-1 leading-relaxed">{t.processingTimeWarning}</p>
                <div className="mt-3 flex items-center space-x-2">
                  <button
                    onClick={startAnalysis}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs transition shadow-sm"
                  >
                    {t.retry}
                  </button>
                  <button
                    onClick={() => {
                      setFile(null);
                      setIsTimedOut(false);
                    }}
                    className="bg-white border border-amber-300 text-amber-900 font-medium px-3 py-1.5 rounded-lg text-xs hover:bg-amber-100 transition"
                  >
                    {t.chooseAnotherFile}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: SELECT FILE */}
          {step === 'select' && (
            <div className="space-y-5">
              {/* Drag and Drop Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${
                  file
                    ? 'border-teal-500 bg-teal-50/40'
                    : 'border-slate-300 hover:border-teal-400 bg-slate-50/60 hover:bg-teal-50/20'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileValidation(e.target.files[0]);
                    }
                  }}
                />

                {file ? (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mb-2 shadow-inner">
                      <FileCheck className="w-6 h-6" />
                    </div>
                    <p className="font-bold text-slate-800 text-sm">{file.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type || 'Document'}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setFileBase64(null);
                      }}
                      className="mt-3 text-xs text-rose-600 hover:text-rose-800 font-medium flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove file</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                    <p className="font-semibold text-slate-700 text-sm">{t.dragDropText}</p>
                    <p className="text-xs text-slate-400 mt-1">{t.supportedFormats}</p>
                  </div>
                )}
              </div>

              {/* Optional Text Paste */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Or paste medical text / clinic report directly:
                </label>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="e.g. PATIENT: Sample Patient. Fasting blood sugar 118 mg/dL, HbA1c 6.5%, Metformin 500mg twice daily with meals..."
                  rows={3}
                  className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                />
              </div>

              {/* Privacy Safeguard Note */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start space-x-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-bold text-slate-800">Privacy Safeguard: </span>
                  Avenza is designed with privacy-by-design principles, source-grounded AI extraction, and human verification safeguards.
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetModal();
                    onClose();
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  disabled={!file && !rawText.trim()}
                  onClick={startAnalysis}
                  className="bg-[#0D9488] hover:bg-[#0F766E] disabled:bg-slate-300 text-white font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-md transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Start AI Extraction</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PROCESSING COUNTDOWN */}
          {step === 'processing' && (
            <div className="py-12 px-4 text-center space-y-6">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
                <div
                  className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"
                  style={{ animationDuration: '1.2s' }}
                />
                <div className="absolute inset-0 flex items-center justify-center font-mono font-bold text-slate-800 text-sm">
                  {30 - elapsedSeconds}s
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">Analyzing Medical Document...</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Redacting direct identifiers, grounding facts to document snippets, and building verification structure.
                </p>
              </div>

              <div className="w-full max-w-md mx-auto bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-teal-500 h-full transition-all duration-1000"
                  style={{ width: `${(elapsedSeconds / 30) * 100}%` }}
                />
              </div>

              <button
                onClick={() => {
                  if (abortControllerRef.current) abortControllerRef.current.abort();
                  setIsProcessing(false);
                  setStep('select');
                }}
                className="text-xs text-slate-500 hover:text-rose-600 font-medium transition"
              >
                Cancel extraction
              </button>
            </div>
          )}

          {/* STEP 3: REVIEW & GROUNDING VIEW */}
          {(step === 'review' || step === 'edit') && (
            <div className="space-y-6">
              {/* Status Header */}
              <div
                className={`p-3.5 border rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 ${
                  processingStatus === 'Manual Review Required'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : processingStatus === 'Needs Verification'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <ShieldCheck
                    className={`w-4 h-4 shrink-0 ${
                      processingStatus === 'Manual Review Required'
                        ? 'text-rose-600'
                        : processingStatus === 'Needs Verification'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  />
                  <span className="font-semibold">
                    {processingStatus === 'Manual Review Required'
                      ? 'Automated extraction paused: Direct manual review required.'
                      : 'Extracted facts staged for human-in-the-loop verification.'}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10.5px] font-bold tracking-tight border ${
                      processingStatus === 'Manual Review Required'
                        ? 'bg-rose-100 text-rose-900 border-rose-300'
                        : processingStatus === 'Needs Verification'
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    }`}
                  >
                    Processing Status: {processingStatus}
                  </span>
                  <span className="bg-white/80 text-slate-800 border border-slate-200 px-2 py-0.5 rounded text-[10.5px] font-bold">
                    Staging: Staged for Review
                  </span>
                </div>
              </div>

              {/* Mentor Review: OCR Quality & PII Minimization Insights */}
              {(ocrQuality || piiReport) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* OCR Quality Card */}
                  {ocrQuality && (
                    <div
                      className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                        ocrQuality.qualityRating === 'unusable' || ocrQuality.qualityRating === 'poor'
                          ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                          : ocrQuality.qualityRating === 'marginal'
                          ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px] uppercase tracking-wider text-slate-600">
                          OCR Extraction Quality
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-tight border ${
                            ocrQuality.qualityRating === 'unusable' || ocrQuality.qualityRating === 'poor'
                              ? 'bg-rose-100 text-rose-900 border-rose-300'
                              : ocrQuality.qualityRating === 'marginal'
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          }`}
                        >
                          {ocrQuality.qualityRating} ({ocrQuality.overallScore}/100)
                        </span>
                      </div>
                      <p className="text-[11.5px] leading-relaxed font-medium">
                        {ocrQuality.userFacingWarning}
                      </p>
                      {ocrQuality.flags && ocrQuality.flags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {ocrQuality.flags.map((flag, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-mono bg-white/90 border border-slate-200 px-1.5 py-0.5 rounded text-slate-700"
                            >
                              flag: {flag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* PII Minimization Privacy Shield Card */}
                  {piiReport && (
                    <div className="p-3.5 rounded-2xl border border-teal-200 bg-teal-50/60 text-xs text-teal-950 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5 font-bold text-[11px] uppercase tracking-wider text-teal-900">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                          <span>PII Minimization Shield</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-100 text-teal-900 border border-teal-300">
                          {piiReport.redactedCount} Identifiers Protected
                        </span>
                      </div>
                      <p className="text-[11.5px] leading-relaxed text-teal-900 font-medium">
                        Direct patient identifiers (SSNs, phone numbers, emails, addresses, IDs) were redacted before any AI analysis.
                      </p>
                      {piiReport.categoriesFound && piiReport.categoriesFound.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {piiReport.categoriesFound.map((cat, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-semibold bg-white/90 border border-teal-200 px-1.5 py-0.5 rounded text-teal-800"
                            >
                              protected: {cat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Date Conflict High-Visibility Banner */}
              {dateConflicts && dateConflicts.length > 0 && (
                <div className="p-3.5 bg-amber-50 border-2 border-amber-300 rounded-2xl text-xs text-amber-950 flex items-start space-x-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-amber-900">Chronological Date Conflict Detected</p>
                    <ul className="mt-1 space-y-0.5 list-disc list-inside">
                      {dateConflicts.map((conflict, i) => (
                        <li key={i} className="font-semibold text-amber-900">
                          {conflict}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-1 text-[11px] text-amber-800">
                      Please verify or correct the dates manually using the edit fields below.
                    </p>
                  </div>
                </div>
              )}

              {/* Document Overview Metadata */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">Document Title</label>
                    {step === 'edit' ? (
                      <input
                        type="text"
                        value={extractedTitle}
                        onChange={(e) => setExtractedTitle(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs font-semibold"
                      />
                    ) : (
                      <p className="font-bold text-slate-800">{extractedTitle}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">Record Type</label>
                    {step === 'edit' ? (
                      <select
                        value={extractedRecordType}
                        onChange={(e: any) => setExtractedRecordType(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs font-semibold"
                      >
                        <option value="Lab Report">Lab Report</option>
                        <option value="Prescription">Prescription</option>
                        <option value="Discharge Summary">Discharge Summary</option>
                        <option value="Doctor Notes">Doctor Notes</option>
                        <option value="Imaging / Scan">Imaging / Scan</option>
                        <option value="Vaccination">Vaccination</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : (
                      <p className="font-semibold text-slate-700">{extractedRecordType}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">Document Date</label>
                    {step === 'edit' ? (
                      <input
                        type="date"
                        value={extractedDate}
                        onChange={(e) => setExtractedDate(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs font-semibold"
                      />
                    ) : (
                      <p className="font-semibold text-slate-700">{extractedDate}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Plain Language Summary */}
              {aiSummary?.simpleExplanation && (
                <div className="bg-teal-50/60 rounded-2xl p-4 border border-teal-200">
                  <h4 className="text-xs font-bold text-teal-950 uppercase tracking-wider mb-1">
                    Plain-Language Overview
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{aiSummary.simpleExplanation}</p>
                </div>
              )}

              {/* Grounded Medications Section */}
              {groundedMedications.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Medications ({groundedMedications.length})
                  </h4>
                  <div className="space-y-2">
                    {groundedMedications.map((med) => (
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
                          setGroundedMedications((prev) =>
                            prev.map((m) => (m.id === med.id ? { ...m, status: 'verified' } : m))
                          )
                        }
                        onEdit={() => {
                          const newName = prompt('Edit Medication Name:', med.name);
                          if (newName) {
                            setGroundedMedications((prev) =>
                              prev.map((m) =>
                                m.id === med.id ? { ...m, name: newName, status: 'modified' } : m
                              )
                            );
                          }
                        }}
                        onReject={() =>
                          setGroundedMedications((prev) =>
                            prev.map((m) => (m.id === med.id ? { ...m, status: 'rejected' } : m))
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Grounded Lab Results Section */}
              {groundedLabResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Laboratory Findings ({groundedLabResults.length})
                  </h4>
                  <div className="space-y-2">
                    {groundedLabResults.map((lab) => (
                      <GroundedFieldCard
                        key={lab.id}
                        id={lab.id}
                        label="Lab Test"
                        primaryValue={`${lab.test}: ${lab.result} ${lab.unit}`}
                        secondaryValue={`Reference Range: ${lab.referenceRange || '—'} • Flag: ${lab.flag || 'Normal'}`}
                        badge={lab.flag}
                        badgeType={lab.flag === 'Normal' ? 'normal' : 'warning'}
                        status={lab.status}
                        source={lab.source}
                        validationFlags={lab.validationFlags}
                        onConfirm={() =>
                          setGroundedLabResults((prev) =>
                            prev.map((l) => (l.id === lab.id ? { ...l, status: 'verified' } : l))
                          )
                        }
                        onEdit={() => {
                          const newResult = prompt('Edit Lab Result Value:', lab.result);
                          if (newResult) {
                            setGroundedLabResults((prev) =>
                              prev.map((l) =>
                                l.id === lab.id ? { ...l, result: newResult, status: 'modified' } : l
                              )
                            );
                          }
                        }}
                        onReject={() =>
                          setGroundedLabResults((prev) =>
                            prev.map((l) => (l.id === lab.id ? { ...l, status: 'rejected' } : l))
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Patient Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Patient / Caregiver Notes:
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any personal verification comments or notes..."
                  rows={2}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {(step === 'review' || step === 'edit') && (
          <div className="p-4 px-6 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => {
                resetModal();
                onClose();
              }}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center space-x-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={handleStageForReview}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-sm"
              >
                Save as Staged (Review Later)
              </button>

              <button
                type="button"
                onClick={handleConfirmAndSave}
                className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Confirm & Permanently Save</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
