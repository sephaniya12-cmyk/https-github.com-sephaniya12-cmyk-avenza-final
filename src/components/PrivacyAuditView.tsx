import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Eye,
  FileCheck,
  AlertTriangle,
  Clock,
  UserCheck,
  Download,
  Filter,
  Search,
  CheckCircle2,
  TestTube2,
  ListOrdered,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuditActionType } from '../types';
import { FailureCaseBenchmark } from './FailureCaseBenchmark';

export const PrivacyAuditView: React.FC = () => {
  const { auditLogs, user, isDemoMode } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'audit' | 'benchmarks'>('audit');
  const [filterAction, setFilterAction] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const patientName = isDemoMode
    ? user?.profile?.fullName || 'Sarah Jenkins'
    : user?.profile?.fullName || user?.email || 'User';

  const getActionBadge = (action: AuditActionType) => {
    switch (action) {
      case 'AI_EXTRACTION':
        return { label: 'AI Extraction', color: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'USER_VERIFIED':
        return { label: 'Human Verification', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
      case 'FIELD_EDITED':
        return { label: 'Field Edited', color: 'bg-amber-100 text-amber-800 border-amber-200' };
      case 'FIELD_REJECTED':
        return { label: 'Field Rejected', color: 'bg-rose-100 text-rose-800 border-rose-200' };
      case 'RECORD_SAVED':
        return { label: 'Record Saved', color: 'bg-teal-100 text-teal-800 border-teal-200' };
      case 'RECORD_STAGED':
        return { label: 'Staged for Review', color: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'RECORD_DISCARDED':
        return { label: 'Discarded', color: 'bg-slate-100 text-slate-700 border-slate-200' };
      case 'EMERGENCY_ACCESS_GRANTED':
        return { label: 'Emergency Break-Glass', color: 'bg-rose-100 text-rose-800 border-rose-300 font-bold' };
      case 'CAREGIVER_ACCESS_GRANTED':
      case 'CAREGIVER_ACCESS_REVOKED':
        return { label: 'Caregiver Permission', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
      default:
        return { label: action, color: 'bg-slate-100 text-slate-800 border-slate-200' };
    }
  };

  const filteredLogs = auditLogs.filter((log) => {
    const matchesAction = filterAction === 'all' || log.actionType === filterAction;
    const summary = log.metadata?.summary || '';
    const details = log.metadata?.details || '';
    const actor = log.actorEmail || '';
    const matchesSearch =
      summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actionType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAction && matchesSearch;
  });

  const exportAuditLogJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Avenza_Audit_Trail_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Privacy, Security & Audit Logs</h1>
            <span className="bg-teal-100 text-teal-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-teal-200">
              Audit Trail
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Avenza is designed with privacy-by-design principles, source-grounded AI extraction, and human verification safeguards.
          </p>
        </div>

        <button
          onClick={exportAuditLogJson}
          className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-sm transition shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit Log</span>
        </button>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveSubTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer ${
            activeSubTab === 'audit'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ListOrdered className="w-4 h-4" />
          <span>Immutable Audit Trail ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('benchmarks')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer ${
            activeSubTab === 'benchmarks'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'text-slate-600 hover:text-teal-800 hover:bg-teal-50'
          }`}
        >
          <TestTube2 className="w-4 h-4" />
          <span>AI Safety & Failure-Case Benchmarks (5 Scenarios)</span>
        </button>
      </div>

      {activeSubTab === 'benchmarks' ? (
        <FailureCaseBenchmark />
      ) : (
        <>
          {/* Privacy Principles Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Client-Side Data Minimization
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Direct personal identifiers are minimized before parsing. Extraction operates with source grounding snippets only.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Mandatory Human-in-the-Loop
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Staged data requires human verification before becoming permanent timeline facts or emergency card entries.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Tamper-Evident Monotonic Audit
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every record access, break-glass session, and caregiver review event is strictly append-only with immutable sequence numbers.
              </p>
            </div>
          </div>

          {/* Audit Log Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search audit trail by actor, action, or details..."
                className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50/50"
              />
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="all">All Events ({auditLogs.length})</option>
                <option value="AI_EXTRACTION">AI Extractions</option>
                <option value="USER_VERIFIED">Human Verifications</option>
                <option value="FIELD_EDITED">Field Edits</option>
                <option value="RECORD_SAVED">Record Saved</option>
                <option value="RECORD_STAGED">Record Staged</option>
                <option value="EMERGENCY_ACCESS_GRANTED">Emergency Break-Glass</option>
                <option value="CAREGIVER_ACCESS_GRANTED">Caregiver Access Granted</option>
                <option value="CAREGIVER_ACCESS_REVOKED">Caregiver Access Revoked</option>
              </select>
            </div>
          </div>

          {/* Audit Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 px-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-2">
                <Clock className="w-4 h-4 text-teal-600" />
                <span>Monotonic Activity Trail ({filteredLogs.length} Events)</span>
              </h3>
              <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-medium">
                <span className="bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded text-[10px]">
                  Immutable / Append-Only
                </span>
                <span>Active User: {patientName}</span>
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                No audit logs found matching current filter.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {filteredLogs.map((log) => {
                  const badge = getActionBadge(log.actionType);
                  return (
                    <div key={log.id} className="p-4 px-6 hover:bg-slate-50/70 transition flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                            {badge.label}
                          </span>
                          {log.metadata?.sequenceNumber && (
                            <span className="text-[10px] font-mono font-bold bg-slate-800 text-white px-1.5 py-0.5 rounded">
                              Seq #{log.metadata.sequenceNumber}
                            </span>
                          )}
                          <span className="text-xs font-semibold text-slate-800">{log.actorEmail || 'System'}</span>
                          <span className="text-[11px] text-slate-400">•</span>
                          <span className="text-[11px] text-slate-500 font-mono">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-800 mt-1.5 leading-relaxed">{log.metadata?.summary}</p>
                        {log.metadata?.details && (
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{log.metadata.details}</p>
                        )}
                      </div>

                      <div className="shrink-0 text-right space-y-1">
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded-md block">
                          ID: {log.id.slice(-6)}
                        </span>
                        <span className="text-[9.5px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200/60 block">
                          verified
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
