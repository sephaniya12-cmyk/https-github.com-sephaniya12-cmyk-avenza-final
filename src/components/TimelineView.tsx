import React, { useState } from 'react';
import {
  Clock,
  FileText,
  Pill,
  Calendar,
  User,
  Filter,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TimelineView: React.FC = () => {
  const { timeline, setActiveTab, t } = useApp();
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredTimeline = timeline.filter((event) => {
    if (filterCategory === 'all') return true;
    return event.category === filterCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'record':
        return <FileText className="w-4 h-4 text-teal-600" />;
      case 'medication':
        return <Pill className="w-4 h-4 text-emerald-600" />;
      case 'appointment':
        return <Calendar className="w-4 h-4 text-blue-600" />;
      default:
        return <Clock className="w-4 h-4 text-purple-600" />;
    }
  };

  const getCategoryBg = (category: string) => {
    switch (category) {
      case 'record':
        return 'bg-teal-100 border-teal-300';
      case 'medication':
        return 'bg-emerald-100 border-emerald-300';
      case 'appointment':
        return 'bg-blue-100 border-blue-300';
      default:
        return 'bg-purple-100 border-purple-300';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.timeline}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            A verified chronological history of your lab tests, prescriptions, and clinical visits.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'record', 'medication', 'appointment'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium capitalize transition ${
                filterCategory === cat
                  ? 'bg-[#0A192F] text-white font-bold shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat === 'all' ? 'All Events' : `${cat}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Stream */}
      {filteredTimeline.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">{t.emptyTimelineMsg}</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Upload medical records or schedule appointments to automatically generate your verified health history.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 border-l-2 border-slate-200 space-y-6 ml-3 sm:ml-4">
          {filteredTimeline.map((event) => (
            <div key={event.id} className="relative group">
              {/* Timeline Marker Node */}
              <div
                className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center shadow-sm bg-white ${getCategoryBg(
                  event.category
                )}`}
              >
                {getCategoryIcon(event.category)}
              </div>

              {/* Event Card */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                  <span className="text-[11px] font-bold text-slate-400 font-mono">
                    {event.date}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {event.category}
                    </span>
                    {event.verificationStatus && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          event.verificationStatus === 'Verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {event.verificationStatus}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-sm">{event.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{event.description}</p>

                {event.source && (
                  <p className="text-[10px] text-slate-400 mt-2 flex items-center space-x-1">
                    <span>Source:</span>
                    <span className="font-medium text-slate-600">{event.source}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
