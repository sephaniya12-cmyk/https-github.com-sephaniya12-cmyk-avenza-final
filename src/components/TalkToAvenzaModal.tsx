import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  Edit3,
  HelpCircle,
  Volume2,
  Calendar,
  Pill,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ParsedVoiceIntent {
  intentType: 'add_appointment' | 'add_medication' | 'add_allergy' | 'navigation' | 'general_query';
  summaryText: string;
  extractedAppointment?: {
    doctor?: string;
    specialty?: string;
    date?: string;
    time?: string;
    location?: string;
    notes?: string;
  };
  extractedMedication?: {
    name?: string;
    dosage?: string;
    unit?: string;
    frequency?: string;
    notes?: string;
  };
  extractedAllergy?: string;
  navigationTarget?: string;
}

type AssistantStatus = 'idle' | 'listening' | 'processing' | 'proposal_ready' | 'success' | 'error';

export const TalkToAvenzaModal: React.FC = () => {
  const {
    token,
    isDemoMode,
    t,
    language,
    setActiveTab,
    addMedication,
    addAppointment,
    updateProfile,
    user,
  } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [recognizedTranscript, setRecognizedTranscript] = useState('');

  // Proposal State
  const [parsedIntent, setParsedIntent] = useState<ParsedVoiceIntent | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [executionSuccess, setExecutionSuccess] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition with language mapping
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      const langMap: Record<string, string> = {
        en: 'en-US',
        hi: 'hi-IN',
        ml: 'ml-IN',
        ar: 'ar-SA',
        es: 'es-ES',
        fr: 'fr-FR',
        zh: 'zh-CN',
        ru: 'ru-RU',
      };
      recognition.lang = langMap[language] || 'en-US';

      recognition.onstart = () => {
        setStatus('listening');
        setErrorMessage(null);
        setExecutionSuccess(null);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setRecognizedTranscript(transcript);
        setInputQuery(transcript);
        setStatus('processing');
        processCommand(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition event error:', event.error);
        setStatus('idle');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage('Microphone access was denied or unavailable in this browser. You can type your command below.');
        } else if (event.error === 'no-speech') {
          setErrorMessage('No speech was detected. Click the microphone again or type your command.');
        } else {
          setErrorMessage(`Speech recognition error (${event.error}). Please type your command below.`);
        }
      };

      recognition.onend = () => {
        if (status === 'listening') {
          setStatus('idle');
        }
      };

      recognitionRef.current = recognition;
    } catch (e) {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
    };
  }, [language]);

  const toggleListening = () => {
    if (!speechSupported) {
      setErrorMessage('Speech recognition is not supported in this browser environment. Please use the text input below.');
      return;
    }

    if (status === 'listening') {
      try {
        recognitionRef.current?.stop();
      } catch (_) {}
      setStatus('idle');
    } else {
      setErrorMessage(null);
      setParsedIntent(null);
      setExecutionSuccess(null);
      setIsEditing(false);
      try {
        recognitionRef.current?.start();
        setStatus('listening');
      } catch (e) {
        try {
          recognitionRef.current?.stop();
          setTimeout(() => {
            recognitionRef.current?.start();
            setStatus('listening');
          }, 200);
        } catch (err) {
          setErrorMessage('Could not activate microphone. Please type your command below.');
          setStatus('idle');
        }
      }
    }
  };

  const processCommand = async (commandToProcess?: string) => {
    const rawTranscript = (commandToProcess || inputQuery).trim();
    if (!rawTranscript) {
      setErrorMessage('Please provide a command or click the microphone to speak.');
      return;
    }

    setStatus('processing');
    setErrorMessage(null);
    setParsedIntent(null);
    setExecutionSuccess(null);
    setIsEditing(false);

    try {
      const res = await fetch('/api/ai/voice-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          transcript: rawTranscript,
          language,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned error ${res.status}`);
      }

      const data = await res.json();
      setStatus('proposal_ready');

      if (data.parsed) {
        setParsedIntent(data.parsed);
        setRecognizedTranscript(data.transcript || rawTranscript);

        if (data.parsed.intentType === 'add_medication' && data.parsed.extractedMedication) {
          setEditForm(data.parsed.extractedMedication);
        } else if (data.parsed.intentType === 'add_appointment' && data.parsed.extractedAppointment) {
          setEditForm(data.parsed.extractedAppointment);
        } else if (data.parsed.intentType === 'add_allergy') {
          setEditForm({ allergy: data.parsed.extractedAllergy || rawTranscript });
        } else if (data.parsed.intentType === 'navigation') {
          setEditForm({ target: data.parsed.navigationTarget || 'dashboard' });
        } else {
          setEditForm({ notes: data.parsed.summaryText || rawTranscript });
        }
      } else {
        setStatus('error');
        setErrorMessage('Could not determine action from your input. Please try rephrasing.');
      }
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'Failed to process command. Please try again or type directly.');
    }
  };

  const handleExecuteAction = async () => {
    if (!parsedIntent) return;

    try {
      if (parsedIntent.intentType === 'add_medication') {
        const med = isEditing ? editForm : parsedIntent.extractedMedication || {};
        await addMedication({
          name: med.name || 'Medication',
          dosage: med.dosage || '10',
          unit: med.unit || 'mg',
          frequency: med.frequency || 'Once daily',
          startDate: new Date().toISOString().split('T')[0],
          notes: med.notes || `Added via Talk to Avenza ("${recognizedTranscript}")`,
          isActive: true,
        });
        setExecutionSuccess(`Successfully added "${med.name || 'Medication'}" to your active medication list.`);
      } else if (parsedIntent.intentType === 'add_appointment') {
        const appt = isEditing ? editForm : parsedIntent.extractedAppointment || {};
        await addAppointment({
          doctor: appt.doctor || 'Doctor / Specialist',
          specialty: appt.specialty || 'General Practice',
          date: appt.date || new Date(Date.now() + 86400000).toISOString().split('T')[0],
          time: appt.time || '10:00',
          location: appt.location || 'Clinic Office',
          notes: appt.notes || `Scheduled via Talk to Avenza ("${recognizedTranscript}")`,
          status: 'upcoming',
        });
        setExecutionSuccess(`Successfully scheduled appointment with ${appt.doctor || 'doctor'}.`);
      } else if (parsedIntent.intentType === 'add_allergy') {
        const allergyName = isEditing ? editForm.allergy : parsedIntent.extractedAllergy || recognizedTranscript;
        const currentAllergies = user?.profile?.allergies || [];
        if (!currentAllergies.includes(allergyName)) {
          await updateProfile({
            allergies: [...currentAllergies, allergyName],
          });
        }
        setExecutionSuccess(`Documented allergy "${allergyName}" in your health profile.`);
      } else if (parsedIntent.intentType === 'navigation') {
        const target = isEditing ? editForm.target : parsedIntent.navigationTarget || 'dashboard';
        setActiveTab(target);
        setExecutionSuccess(`Navigated to ${target}.`);
      } else {
        setExecutionSuccess(parsedIntent.summaryText || 'Processed successfully.');
      }

      setStatus('success');
      setParsedIntent(null);
      setInputQuery('');
    } catch (e: any) {
      setStatus('error');
      setErrorMessage(`Failed to execute proposed action: ${e.message}`);
    }
  };

  const exampleCommands = [
    'I take Metformin 500 mg twice daily',
    'Schedule appointment with Dr. Chen tomorrow at 10 AM',
    'I am allergic to Penicillin',
    'Show my medications',
    'Open emergency card',
    'View my medical records',
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16" id="talk-to-avenza-view">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0A192F] via-[#0F284E] to-[#113A63] text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden" id="talk-avenza-hero">
        <div className="relative z-10">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <span className="text-teal-300 text-xs font-mono font-semibold uppercase tracking-wider">
                Reliable Multilingual Voice & Natural Language
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white">{t.talkToAvenza}</h1>
            </div>
          </div>
          <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
            Speak or type commands to log medications, schedule appointments, or navigate. Avenza analyzes your command and always requests your explicit confirmation before making any changes.
          </p>
        </div>
      </div>

      {/* Main Voice & Command Input Area */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6" id="voice-assistant-card">
        {/* Status Banner */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium">Assistant Status:</span>
            {status === 'listening' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 animate-pulse">
                <span className="w-2 h-2 mr-1.5 rounded-full bg-rose-500 animate-ping"></span>
                Listening...
              </span>
            )}
            {status === 'processing' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-100 text-teal-800">
                <RefreshCw className="w-3 h-3 mr-1.5 animate-spin text-teal-600" />
                Analyzing intent...
              </span>
            )}
            {status === 'proposal_ready' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                <Sparkles className="w-3 h-3 mr-1 text-amber-600" />
                Proposal Ready for Confirmation
              </span>
            )}
            {status === 'idle' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-700">
                Ready
              </span>
            )}
            {status === 'success' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                Action Completed
              </span>
            )}
            {status === 'error' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
                <AlertCircle className="w-3 h-3 mr-1 text-rose-600" />
                Error
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2 text-slate-500 text-[11px]">
            <span>Active Language:</span>
            <span className="font-semibold uppercase text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded">
              {language}
            </span>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-2.5" id="voice-error-alert">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Notice</p>
              <p className="mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Success Alert */}
        {executionSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center space-x-2.5" id="voice-success-alert">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{executionSuccess}</span>
          </div>
        )}

        {/* Mic Activation Button & Animated Waves */}
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative">
            {status === 'listening' && (
              <div className="absolute inset-0 rounded-full bg-rose-400 opacity-75 animate-ping"></div>
            )}
            <button
              id="voice-mic-button"
              type="button"
              onClick={toggleListening}
              className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition active:scale-95 ${
                status === 'listening'
                  ? 'bg-rose-500 text-white ring-8 ring-rose-100'
                  : 'bg-teal-600 hover:bg-teal-700 text-white ring-8 ring-teal-50'
              }`}
              title={status === 'listening' ? 'Click to stop listening' : 'Click to speak'}
            >
              {status === 'listening' ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
            </button>
          </div>

          <p className="text-xs font-semibold text-slate-700 mt-4" id="voice-state-text">
            {status === 'listening'
              ? 'Listening to speech... Speak clearly'
              : status === 'processing'
              ? 'Analyzing speech with Avenza AI...'
              : 'Click microphone to speak or type below'}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Automatic multilingual support: English, Hindi, Malayalam, Arabic, Spanish, French, Chinese, Russian
          </p>
        </div>

        {/* Text Input Fallback Bar */}
        <form
          id="voice-text-form"
          onSubmit={(e) => {
            e.preventDefault();
            processCommand();
          }}
          className="flex items-center space-x-2"
        >
          <input
            id="voice-text-input"
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Type your command (e.g., 'Add Metformin 500 mg twice daily' or 'Doctor appointment with Dr. Chen on Friday')..."
            className="flex-1 text-xs p-3.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50/50"
          />
          <button
            id="voice-submit-btn"
            type="submit"
            disabled={!inputQuery.trim() || status === 'processing'}
            className="bg-[#0D9488] hover:bg-[#0F766E] disabled:bg-slate-300 text-white px-5 py-3.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-md transition shrink-0"
          >
            {status === 'processing' ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Process</span>
              </>
            )}
          </button>
        </form>

        {/* Confirmation & Proposed Action Review Dialog */}
        {parsedIntent && (
          <div className="bg-slate-50 border-2 border-teal-500/50 rounded-2xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150" id="voice-proposal-card">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                  Human-in-the-Loop Proposal Confirmation
                </span>
                <p className="text-xs text-slate-500 mt-1">
                  <strong>You said:</strong> "{recognizedTranscript || inputQuery}"
                </p>
              </div>
              <button
                id="voice-dismiss-proposal"
                onClick={() => setParsedIntent(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="flex items-center space-x-2">
                {parsedIntent.intentType === 'add_medication' && <Pill className="w-4 h-4 text-teal-600 shrink-0" />}
                {parsedIntent.intentType === 'add_appointment' && <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />}
                {parsedIntent.intentType === 'add_allergy' && <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />}
                {parsedIntent.intentType === 'navigation' && <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />}
                <p className="font-bold text-slate-900 text-sm">{parsedIntent.summaryText}</p>
              </div>

              {/* Editable Fields based on intent */}
              {isEditing ? (
                <div className="pt-2 space-y-2 border-t border-slate-100">
                  {parsedIntent.intentType === 'add_medication' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-slate-500 font-medium">Medication Name</label>
                        <input
                          type="text"
                          value={editForm.name || ''}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-slate-500 font-medium">Dosage</label>
                          <input
                            type="text"
                            value={editForm.dosage || ''}
                            onChange={(e) => setEditForm({ ...editForm, dosage: e.target.value })}
                            className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 font-medium">Unit</label>
                          <input
                            type="text"
                            value={editForm.unit || 'mg'}
                            onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                            className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] text-slate-500 font-medium">Frequency & Instructions</label>
                        <input
                          type="text"
                          value={editForm.frequency || ''}
                          onChange={(e) => setEditForm({ ...editForm, frequency: e.target.value })}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                        />
                      </div>
                    </div>
                  )}

                  {parsedIntent.intentType === 'add_appointment' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-slate-500 font-medium">Doctor / Provider</label>
                        <input
                          type="text"
                          value={editForm.doctor || ''}
                          onChange={(e) => setEditForm({ ...editForm, doctor: e.target.value })}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 font-medium">Specialty</label>
                        <input
                          type="text"
                          value={editForm.specialty || ''}
                          onChange={(e) => setEditForm({ ...editForm, specialty: e.target.value })}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 font-medium">Date</label>
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 font-medium">Time</label>
                        <input
                          type="time"
                          value={editForm.time || ''}
                          onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                        />
                      </div>
                    </div>
                  )}

                  {parsedIntent.intentType === 'add_allergy' && (
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium">Allergy Name</label>
                      <input
                        type="text"
                        value={editForm.allergy || ''}
                        onChange={(e) => setEditForm({ ...editForm, allergy: e.target.value })}
                        className="w-full p-2 text-xs border border-slate-200 rounded-lg mt-0.5"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {parsedIntent.intentType === 'add_medication' && parsedIntent.extractedMedication && (
                    <div className="space-y-1">
                      <p><strong>Medication:</strong> {parsedIntent.extractedMedication.name} ({parsedIntent.extractedMedication.dosage} {parsedIntent.extractedMedication.unit})</p>
                      <p><strong>Frequency:</strong> {parsedIntent.extractedMedication.frequency || 'Once daily'}</p>
                    </div>
                  )}
                  {parsedIntent.intentType === 'add_appointment' && parsedIntent.extractedAppointment && (
                    <div className="space-y-1">
                      <p><strong>Provider:</strong> {parsedIntent.extractedAppointment.doctor} ({parsedIntent.extractedAppointment.specialty || 'General'})</p>
                      <p><strong>Date & Time:</strong> {parsedIntent.extractedAppointment.date} at {parsedIntent.extractedAppointment.time}</p>
                    </div>
                  )}
                  {parsedIntent.intentType === 'add_allergy' && (
                    <p><strong>Allergy to record:</strong> {parsedIntent.extractedAllergy}</p>
                  )}
                  {parsedIntent.intentType === 'navigation' && (
                    <p><strong>Destination:</strong> {parsedIntent.navigationTarget}</p>
                  )}
                  {parsedIntent.intentType === 'general_query' && (
                    <p>{parsedIntent.summaryText}</p>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                id="voice-cancel-btn"
                onClick={() => setParsedIntent(null)}
                className="text-xs font-medium text-slate-500 hover:text-rose-600 px-2 py-1"
              >
                {t.cancel}
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  id="voice-edit-proposal-btn"
                  onClick={() => setIsEditing(!isEditing)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center space-x-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Done Editing' : t.edit}</span>
                </button>

                <button
                  type="button"
                  id="voice-confirm-action-btn"
                  onClick={handleExecuteAction}
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm & Save</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Example Commands */}
        <div className="pt-4 border-t border-slate-100" id="voice-examples-section">
          <p className="text-xs font-bold text-slate-700 mb-2 flex items-center space-x-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-teal-600" />
            <span>Example Voice Commands you can try:</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {exampleCommands.map((cmd, idx) => (
              <button
                key={idx}
                id={`voice-example-${idx}`}
                onClick={() => {
                  setInputQuery(cmd);
                  processCommand(cmd);
                }}
                className="text-xs bg-slate-100 hover:bg-teal-50 hover:text-teal-800 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200/80 transition"
              >
                "{cmd}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
