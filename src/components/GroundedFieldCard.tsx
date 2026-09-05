import React from 'react';
import { Check, Edit2, X, AlertTriangle, FileText, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import { SourceGrounding, FieldVerificationStatus } from '../types';

interface GroundedFieldCardProps {
  id: string;
  label: string;
  primaryValue: string;
  secondaryValue?: string;
  badge?: string;
  badgeType?: 'normal' | 'warning' | 'info';
  source?: SourceGrounding;
  status: FieldVerificationStatus;
  validationFlags?: string[];
  onConfirm: () => void;
  onEdit: () => void;
  onReject: () => void;
  isEditing?: boolean;
}

export const GroundedFieldCard: React.FC<GroundedFieldCardProps> = ({
  label,
  primaryValue,
  secondaryValue,
  badge,
  badgeType = 'info',
  source,
  status,
  validationFlags = [],
  onConfirm,
  onEdit,
  onReject,
}) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300/70">
            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
            <span>Verified</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300/70">
            <X className="w-3 h-3 text-rose-700" />
            <span>Rejected</span>
          </span>
        );
      case 'modified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300/70">
            <Edit2 className="w-3 h-3 text-blue-700" />
            <span>User Edited</span>
          </span>
        );
      case 'needs_verification':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300/70">
            <AlertTriangle className="w-3 h-3 text-amber-700" />
            <span>Needs Review</span>
          </span>
        );
    }
  };

  return (
    <div
      className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
        status === 'verified'
          ? 'bg-emerald-50/50 border-emerald-200 shadow-2xs'
          : status === 'rejected'
          ? 'bg-rose-50/30 border-rose-200 opacity-60'
          : status === 'modified'
          ? 'bg-blue-50/50 border-blue-200 shadow-2xs'
          : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {label}
            </span>

            {badge && (
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                  badgeType === 'warning'
                    ? 'bg-amber-100 text-amber-900 border border-amber-200'
                    : badgeType === 'normal'
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                    : 'bg-teal-100 text-teal-900 border border-teal-200'
                }`}
              >
                {badge}
              </span>
            )}

            {/* Deterministic Source-Grounding Status Badge */}
            {source?.groundingStatus && (
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-tight border ${
                  source.groundingStatus === 'GROUNDED'
                    ? 'bg-teal-50 text-teal-800 border-teal-300'
                    : source.groundingStatus === 'PARTIALLY_GROUNDED'
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-rose-50 text-rose-800 border-rose-300'
                }`}
                title={`Grounding confidence: ${Math.round((source.similarityScore || 0) * 100)}% token overlap`}
              >
                {source.groundingStatus === 'GROUNDED' && '✓ Grounded in Document'}
                {source.groundingStatus === 'PARTIALLY_GROUNDED' && '⚠ Partially Grounded'}
                {source.groundingStatus === 'UNVERIFIED' && '✕ Ungrounded (Needs Review)'}
                {typeof source.similarityScore === 'number' && ` (${Math.round(source.similarityScore * 100)}%)`}
              </span>
            )}

            {getStatusBadge()}
          </div>

          <p className="text-sm font-bold text-slate-900 mt-1.5 break-words">{primaryValue}</p>
          {secondaryValue && (
            <p className="text-xs text-slate-600 mt-0.5 break-words">{secondaryValue}</p>
          )}

          {/* Validation Warnings */}
          {validationFlags.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200/80">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
              <span>Flag: {validationFlags.join(', ')}</span>
            </div>
          )}

          {/* Grounding Source Snippet Quote */}
          {source && source.rawSnippet && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700 space-y-1">
              <div className="flex items-center gap-1 font-semibold text-teal-800">
                <FileText className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Source Grounding (Page {source.pageNumber || 1})</span>
              </div>
              <p className="font-mono text-[10.5px] italic text-slate-600 leading-relaxed bg-white/80 p-1.5 rounded-lg border border-slate-100 break-words">
                "{source.rawSnippet}"
              </p>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
          {status !== 'verified' && (
            <button
              type="button"
              onClick={onConfirm}
              title="Confirm & Verify this field"
              aria-label={`Confirm ${label}`}
              className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            title="Edit value"
            aria-label={`Edit ${label}`}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          {status !== 'rejected' && (
            <button
              type="button"
              onClick={onReject}
              title="Reject field"
              aria-label={`Reject ${label}`}
              className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 transition cursor-pointer focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
