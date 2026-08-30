import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Pill,
  Calendar,
  Clock,
  HeartHandshake,
  Mic,
  BookOpen,
  Shield,
  ShieldCheck,
  Upload,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  onOpenUpload: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenUpload }) => {
  const { activeTab, setActiveTab, t, records, medications, appointments, caregivers, notifications } = useApp();

  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'records', label: t.records, icon: FileText, count: records.length },
    { id: 'medications', label: t.medications, icon: Pill, count: medications.filter((m) => m.isActive).length },
    { id: 'appointments', label: t.appointments, icon: Calendar, count: appointments.filter((a) => a.status === 'upcoming').length },
    { id: 'timeline', label: t.timeline, icon: Clock },
    { id: 'emergencyCard', label: t.emergencyCard, icon: Shield },
    { id: 'caregiver', label: t.caregiver, icon: HeartHandshake, count: caregivers.length },
    { id: 'privacyAudit', label: t.privacyAudit || 'Privacy & Audit', icon: ShieldCheck },
    { id: 'talkToAvenza', label: t.talkToAvenza, icon: Mic, highlight: true },
    { id: 'userGuide', label: t.userGuide, icon: BookOpen },
  ];

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 gap-4 p-4 min-h-[calc(100vh-4rem)]">
        {/* Quick Actions Card */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3.5">
            Quick Actions
          </h3>
          <button
            onClick={onOpenUpload}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm mb-2.5 flex items-center justify-center gap-2 transition-all shadow-md shadow-teal-600/20 active:scale-[0.98] cursor-pointer"
          >
            <Upload className="w-4 h-4 stroke-[2.5]" />
            <span>Upload Record</span>
          </button>
          <button
            onClick={() => setActiveTab('caregiver')}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-slate-500" />
            <span>Add Caregiver</span>
          </button>
        </div>

        {/* Navigation Items Card */}
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex-1 flex flex-col justify-between">
          <nav className="space-y-1">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 py-2">
              Navigation
            </h3>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#0F172A] text-white font-semibold shadow-sm'
                      : item.highlight
                      ? 'bg-teal-50/80 text-teal-800 hover:bg-teal-100/90'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive
                          ? 'text-teal-400'
                          : item.highlight
                          ? 'text-teal-600'
                          : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isActive ? 'bg-teal-500 text-slate-950' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Clinical Transparency Note */}
          <div className="mt-4 pt-3 border-t border-slate-100 px-2 text-[10px] text-slate-400 leading-relaxed">
            <span className="font-semibold text-slate-600">Avenza Safeguard: </span>
            Organizes & summarizes records only. Does not diagnose or prescribe.
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-2 py-2 flex items-center justify-around shadow-lg">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-medium transition ${
                isActive ? 'text-teal-700 font-bold' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
              <span className="truncate max-w-[56px]">{item.label}</span>
            </button>
          );
        })}
        {/* Mobile Upload Button */}
        <button
          onClick={onOpenUpload}
          className="flex flex-col items-center justify-center p-2 rounded-full bg-teal-600 text-white shadow-md -mt-5 cursor-pointer"
          title={t.uploadDocument}
        >
          <Upload className="w-5 h-5" />
        </button>
      </div>
    </>
  );
};
