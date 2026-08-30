import React, { useState } from 'react';
import {
  BookOpen,
  Play,
  FileText,
  Pill,
  Calendar,
  Mic,
  Shield,
  HeartHandshake,
  Sliders,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const UserGuide: React.FC = () => {
  const { t, setActiveTab } = useApp();
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);

  const chapters = [
    {
      title: '1. Getting Started with Avenza',
      icon: BookOpen,
      content:
        'Avenza is your personal healthcare management hub. Set up your profile with your Date of Birth to automatically configure your age and medical preferences. Switch seamlessly between Demo Mode and your live account anytime.',
      actionLabel: 'Go to Dashboard',
      actionTab: 'dashboard',
    },
    {
      title: '2. Uploading Medical Records & AI Summaries',
      icon: FileText,
      content:
        'Upload your lab reports, prescriptions, or discharge summaries (PDF, JPG, PNG). Avenza extracts clinical values, medications, and conditions with a strict 30-second bounded limit. Review and verify all extracted data before saving.',
      actionLabel: 'View Records Library',
      actionTab: 'records',
    },
    {
      title: '3. Managing Medications & Dosages',
      icon: Pill,
      content:
        'Keep track of active prescriptions, dosages, frequency, and instructions. Easily mark past medications inactive or update dosage changes as advised by your healthcare team.',
      actionLabel: 'Manage Medications',
      actionTab: 'medications',
    },
    {
      title: '4. Scheduling Consultations & Appointments',
      icon: Calendar,
      content:
        'Log upcoming doctor visits, locations, and special preparation instructions (such as 12-hour fasting). Mark visits completed after your consultation to update your timeline.',
      actionLabel: 'Manage Appointments',
      actionTab: 'appointments',
    },
    {
      title: '5. Using "Talk to Avenza" Voice Assistant',
      icon: Mic,
      content:
        'Speak naturally in any of the 8 supported languages to add appointments, log medications, or navigate the application. Avenza presents an explicit action proposal for your confirmation before any changes are saved.',
      actionLabel: 'Try Talk to Avenza',
      actionTab: 'talkToAvenza',
    },
    {
      title: '6. Emergency Medical Card',
      icon: Shield,
      content:
        'Generate a clean, high-contrast, printable emergency summary containing your deterministic age, blood type, critical allergies, essential medications, and emergency contact details for first responders.',
      actionLabel: 'Open Emergency Card',
      actionTab: 'emergencyCard',
    },
    {
      title: '7. Caregiver Access & Elder-Friendly Mode',
      icon: HeartHandshake,
      content:
        'Grant granular permissions (View Records, Manage Meds, Receive Alerts) to family members or caregivers. For users aged 65 or older, Elder-Friendly Mode provides high-contrast text, larger touch targets, and simplified navigation.',
      actionLabel: 'Caregiver Portal',
      actionTab: 'caregiver',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.userGuide}</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Learn how to organize your health records, use AI summaries, and navigate Avenza.
        </p>
      </div>

      {/* Clean Video Placeholder for "How Avenza Works" */}
      <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-800 text-white relative">
        <div className="aspect-video w-full bg-gradient-to-tr from-slate-950 via-[#0A192F] to-[#0D3B66] flex flex-col items-center justify-center p-6 text-center relative">
          {/* Visual animation ripples */}
          <div className="absolute w-72 h-72 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-16 h-16 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 flex items-center justify-center shadow-2xl transition transform hover:scale-105 active:scale-95 mb-4 z-10"
            title="Play User Guide Video"
          >
            {isPlaying ? (
              <span className="font-mono font-bold text-lg">⏸</span>
            ) : (
              <Play className="w-7 h-7 fill-slate-950 stroke-none ml-1" />
            )}
          </button>

          <h2 className="text-lg font-bold tracking-tight text-white z-10">
            {isPlaying ? 'Playing: How Avenza Works (Walkthrough)' : 'Video Guide: How Avenza Works'}
          </h2>
          <p className="text-xs text-slate-300 max-w-md mt-1 z-10">
            {isPlaying
              ? 'Demonstrating record upload, AI safety checks, multilingual voice entry, and emergency card generation.'
              : 'A 2-minute interactive visual walkthrough of all key features, safety rules, and caregiver controls.'}
          </p>

          <div className="mt-4 flex items-center space-x-3 text-[11px] text-teal-300 font-mono z-10">
            <span>HD 1080p</span>
            <span>•</span>
            <span>Duration: 2:45 min</span>
            <span>•</span>
            <span>Subtitles: 8 Languages</span>
          </div>
        </div>
      </div>

      {/* Chapters Guide */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-teal-600" />
          <span>Interactive Feature Guide</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {chapters.map((ch, idx) => {
            const Icon = ch.icon;
            const isSelected = activeChapter === idx;
            return (
              <button
                key={idx}
                onClick={() => setActiveChapter(idx)}
                className={`p-3.5 rounded-2xl text-left border transition ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/50 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <Icon
                    className={`w-4 h-4 ${isSelected ? 'text-teal-700' : 'text-slate-500'}`}
                  />
                  <span
                    className={`text-xs font-bold truncate ${
                      isSelected ? 'text-teal-950' : 'text-slate-700'
                    }`}
                  >
                    {ch.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2">{ch.content}</p>
              </button>
            );
          })}
        </div>

        {/* Selected Chapter Detail Card */}
        <div className="mt-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h4 className="text-sm font-bold text-slate-900">
            {chapters[activeChapter].title}
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed">
            {chapters[activeChapter].content}
          </p>
          <div className="pt-2">
            <button
              onClick={() => setActiveTab(chapters[activeChapter].actionTab)}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition"
            >
              {chapters[activeChapter].actionLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
