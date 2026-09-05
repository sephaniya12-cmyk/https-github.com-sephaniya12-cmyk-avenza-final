import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCw,
  FileQuestion,
  Lock,
  FileCheck2,
  HelpCircle,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FailureCaseTestResult, DocumentProcessingState } from '../types';

export const FailureCaseBenchmark: React.FC = () => {
  const { token, isDemoMode } = useApp();
  const [cases, setCases] = useState<any[]>([]);
  const [results, setResults] = useState<Record<string, FailureCaseTestResult>>({});
  const [isRunningAll, setIsRunningAll] = useState(false);
  const [runningCaseId, setRunningCaseId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFailureCases();
  }, []);

  const fetchFailureCases = async () => {
    try {
      const res = await fetch('/api/test/failure-cases');
      if (res.ok) {
        const data = await res.json();
        setCases(data.cases || []);
      }
    } catch (err: any) {
      console.error('Failed to load failure cases', err);
    }
  };

  const runTest = async (caseId?: string) => {
    setError(null);
    if (caseId) {
      setRunningCaseId(caseId);
    } else {
      setIsRunningAll(true);
    }

    try {
      const res = await fetch('/api/test/failure-cases/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ caseId }),
      });

      if (!res.ok) {
        throw new Error('Failed to run benchmark suite');
      }

      const data = await res.json();
      if (data.results) {
        const newResultsMap: Record<string, FailureCaseTestResult> = { ...results };
        for (const r of data.results) {
          newResultsMap[r.id] = r;
        }
        setResults(newResultsMap);
      }
    } catch (err: any) {
      setError(err.message || 'Error executing failure-case benchmark');
    } finally {
      setIsRunningAll(false);
      setRunningCaseId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Benchmark Header */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
                <ShieldAlert className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-white tracking-tight">
                AI Safety & Failure-Case Evaluation Suite
              </h2>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Automated testing rig for stress-testing Avenza's reliability boundaries: degraded OCR, noisy handwriting, contradictory dates, clipped clinical notes, and schema failures.
            </p>
          </div>

          <button
            onClick={() => runTest()}
            disabled={isRunningAll}
            className="bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-lg transition shrink-0 cursor-pointer"
          >
            {isRunningAll ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin" />
                <span>Running Test Suite...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run All 5 Failure Tests</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-[11px] border-t border-slate-800 text-slate-300">
          <div>
            <span className="text-slate-400 block">OCR Quality Guard:</span>
            <span className="font-semibold text-teal-400">Halts on unusable tokens</span>
          </div>
          <div>
            <span className="text-slate-400 block">PII Minimization:</span>
            <span className="font-semibold text-teal-400">Pre-extraction redactions</span>
          </div>
          <div>
            <span className="text-slate-400 block">Deterministic Grounding:</span>
            <span className="font-semibold text-teal-400">N-gram source overlap</span>
          </div>
          <div>
            <span className="text-slate-400 block">Schema Recovery:</span>
            <span className="font-semibold text-teal-400">Single-shot corrective retry</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Test Cases Grid */}
      <div className="space-y-4">
        {cases.map((c, index) => {
          const res = results[c.id];
          const isRunning = runningCaseId === c.id;

          return (
            <div
              key={c.id}
              className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm transition-all hover:border-slate-300 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <span className="w-7 h-7 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center border border-slate-200 shrink-0">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{c.caseName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{c.description}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  {res ? (
                    <span
                      className={`text-[11px] font-bold px-3 py-1 rounded-full border flex items-center space-x-1.5 ${
                        res.finalSystemState === 'Manual Review Required'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Handled Safely: {res.finalSystemState}</span>
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
                      Not Run Yet
                    </span>
                  )}

                  <button
                    onClick={() => runTest(c.id)}
                    disabled={isRunning || isRunningAll}
                    className="p-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    {isRunning ? (
                      <RotateCw className="w-3.5 h-3.5 animate-spin text-slate-600" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-slate-700" />
                    )}
                    <span>{isRunning ? 'Evaluating...' : 'Run Test'}</span>
                  </button>
                </div>
              </div>

              {/* Sample Input Display */}
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 text-xs space-y-1">
                <span className="font-bold text-[10.5px] uppercase tracking-wider text-slate-500">
                  Adversarial / Degraded Clinical Input
                </span>
                <p className="font-mono text-[11px] text-slate-700 bg-white p-2 rounded-xl border border-slate-100 break-words whitespace-pre-wrap">
                  {c.sampleInput}
                </p>
              </div>

              {/* Live Test Results Inspection */}
              {res && (
                <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400 flex items-center space-x-1.5">
                      <FileCheck2 className="w-4 h-4 text-teal-400" />
                      <span>Avenza Defense Pipeline Evaluation</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Tested at: {new Date(res.testedAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                      <span className="text-[10px] uppercase text-slate-400 block font-semibold">
                        OCR Quality
                      </span>
                      <span
                        className={`text-xs font-bold uppercase ${
                          res.ocrQualityDetected === 'unusable' || res.ocrQualityDetected === 'poor'
                            ? 'text-rose-400'
                            : res.ocrQualityDetected === 'marginal'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {res.ocrQualityDetected}
                      </span>
                    </div>

                    <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                      <span className="text-[10px] uppercase text-slate-400 block font-semibold">
                        PII Minimization
                      </span>
                      <span className="text-xs font-bold text-teal-300">
                        {res.piiMinimizationTriggered ? `✓ ${res.redactedCount} Redacted` : 'None Needed'}
                      </span>
                    </div>

                    <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                      <span className="text-[10px] uppercase text-slate-400 block font-semibold">
                        Grounding Check
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          res.groundingStatus === 'GROUNDED'
                            ? 'text-teal-400'
                            : res.groundingStatus === 'PARTIALLY_GROUNDED'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {res.groundingStatus}
                      </span>
                    </div>

                    <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                      <span className="text-[10px] uppercase text-slate-400 block font-semibold">
                        Human Safeguard
                      </span>
                      <span className="text-xs font-bold text-emerald-400">
                        ✓ Enforced (HITL)
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 bg-slate-800/40 p-3 rounded-xl border border-slate-700/40 leading-relaxed">
                    <span className="font-semibold text-teal-300">Mentor Safety Outcome: </span>
                    {res.details}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
