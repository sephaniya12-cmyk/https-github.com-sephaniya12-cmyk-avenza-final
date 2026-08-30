import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Calendar,
  Sparkles,
  Download,
  X,
  ShieldCheck,
  CheckSquare,
  ArrowUpDown,
  LayoutGrid,
  List,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MedicalRecord } from '../types';
import { HumanVerificationModal } from './HumanVerificationModal';

interface MedicalRecordLibraryProps {
  onOpenUpload: () => void;
}

export const MedicalRecordLibrary: React.FC<MedicalRecordLibraryProps> = ({ onOpenUpload }) => {
  const { records, deleteRecord, t } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [stageFilter, setStageFilter] = useState<'all' | 'verified' | 'staged'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [verifyingRecord, setVerifyingRecord] = useState<MedicalRecord | null>(null);

  const recordTypes = [
    'All',
    'Lab Report',
    'Prescription',
    'Discharge Summary',
    'Doctor Notes',
    'Imaging / Scan',
    'Vaccination',
    'Other',
  ];

  const stagedCount = records.filter(
    (r) => r.stageState === 'staged_for_review' || r.verificationStatus === 'Needs Review'
  ).length;
  const verifiedCount = records.filter(
    (r) => r.stageState === 'verified' || r.verificationStatus === 'Verified'
  ).length;

  const filteredRecords = records
    .filter((rec) => {
      const matchesSearch =
        rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.sourceFileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (rec.notes && rec.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (rec.aiSummary?.simpleExplanation &&
          rec.aiSummary.simpleExplanation.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesType = selectedType === 'All' || rec.recordType === selectedType;

      const isStaged = rec.stageState === 'staged_for_review' || rec.verificationStatus === 'Needs Review';
      const matchesStage =
        stageFilter === 'all' ||
        (stageFilter === 'staged' && isStaged) ||
        (stageFilter === 'verified' && !isStaged);

      return matchesSearch && matchesType && matchesStage;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'oldest') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedType('All');
    setStageFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16" id="medical-records-library-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.records}</h1>
            {stagedCount > 0 && (
              <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-amber-200">
                {stagedCount} Awaiting Review
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Encrypted personal health archive with source-grounded AI extraction and human verification safeguards.
          </p>
        </div>
        <button
          id="upload-document-header-btn"
          onClick={onOpenUpload}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-md transition shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>{t.uploadDocument}</span>
        </button>
      </div>

      {/* Stage Status Filter & View Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-2xl">
          <button
            onClick={() => setStageFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              stageFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Documents ({records.length})
          </button>
          <button
            onClick={() => setStageFilter('verified')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition ${
              stageFilter === 'verified' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verified ({verifiedCount})</span>
          </button>
          <button
            onClick={() => setStageFilter('staged')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition ${
              stageFilter === 'staged' ? 'bg-white text-amber-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Needs Review ({stagedCount})</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          {/* Sort Selector */}
          <div className="flex items-center space-x-1 bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-600 shadow-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent border-none text-xs text-slate-700 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>

          {/* Grid vs List View Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'grid' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'list' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Search & Record Type Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search records, tests, doctor notes, or findings..."
            className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50/50"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="flex space-x-1.5">
            {recordTypes.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`text-xs px-2.5 py-1.5 rounded-lg whitespace-nowrap font-medium transition ${
                  selectedType === type
                    ? 'bg-[#0A192F] text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Records List / Grid */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">{t.noRecordsYet}</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {searchQuery || selectedType !== 'All' || stageFilter !== 'all'
              ? 'No medical records match your current search and filter criteria.'
              : 'Upload laboratory reports, discharge summaries, or prescriptions to view AI summaries with source grounding.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            {(searchQuery || selectedType !== 'All' || stageFilter !== 'all') && (
              <button
                onClick={resetFilters}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
            <button
              onClick={onOpenUpload}
              className="bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold px-4 py-2 rounded-xl text-xs transition"
            >
              {t.uploadDocument}
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="records-grid-view">
          {filteredRecords.map((rec) => {
            const isStaged =
              rec.stageState === 'staged_for_review' || rec.verificationStatus === 'Needs Review';
            const medCount = rec.groundedMedications?.length || rec.aiSummary?.medications?.length || 0;
            const labCount = rec.groundedLabResults?.length || rec.aiSummary?.testResults?.length || 0;

            return (
              <div
                key={rec.id}
                className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                  isStaged ? 'border-amber-300/80 bg-amber-50/10' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200/60">
                      {rec.recordType}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 ${
                        !isStaged
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                      }`}
                    >
                      {!isStaged ? (
                        <>
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span>Verified</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          <span>Needs Review</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm line-clamp-2">{rec.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Document Date: {rec.date}</span>
                  </p>

                  {rec.aiSummary?.simpleExplanation && (
                    <p className="text-xs text-slate-600 mt-3 line-clamp-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      {rec.aiSummary.simpleExplanation}
                    </p>
                  )}

                  {/* Badges for grounded entities */}
                  <div className="mt-3 flex items-center space-x-2 text-[10px] text-slate-500">
                    {medCount > 0 && (
                      <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-100 font-medium">
                        {medCount} Meds
                      </span>
                    )}
                    {labCount > 0 && (
                      <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md border border-blue-100 font-medium">
                        {labCount} Lab Tests
                      </span>
                    )}
                    <span className="text-slate-400 truncate max-w-[110px]">{rec.sourceFileName}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                  <button
                    onClick={() => deleteRecord(rec.id)}
                    className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition"
                    title="Delete Record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setVerifyingRecord(rec)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition ${
                      isStaged
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                        : 'bg-[#0A192F] hover:bg-slate-800 text-white'
                    }`}
                  >
                    {isStaged ? (
                      <>
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Verify & Review</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect & Source</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List Mode */
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100" id="records-list-view">
          {filteredRecords.map((rec) => {
            const isStaged =
              rec.stageState === 'staged_for_review' || rec.verificationStatus === 'Needs Review';
            const medCount = rec.groundedMedications?.length || rec.aiSummary?.medications?.length || 0;
            const labCount = rec.groundedLabResults?.length || rec.aiSummary?.testResults?.length || 0;

            return (
              <div
                key={rec.id}
                className="p-4 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-slate-900 text-xs sm:text-sm truncate">{rec.title}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                        {rec.recordType}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      Date: {rec.date} • {rec.sourceFileName} • {medCount} Meds • {labCount} Tests
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0 self-end sm:self-center">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      !isStaged ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900 font-bold'
                    }`}
                  >
                    {!isStaged ? 'Verified' : 'Needs Review'}
                  </span>

                  <button
                    onClick={() => setVerifyingRecord(rec)}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition"
                  >
                    Inspect
                  </button>

                  <button
                    onClick={() => deleteRecord(rec.id)}
                    className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Human Verification & Grounding Modal */}
      {verifyingRecord && (
        <HumanVerificationModal
          record={verifyingRecord}
          isOpen={!!verifyingRecord}
          onClose={() => setVerifyingRecord(null)}
        />
      )}
    </div>
  );
};
