import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Play,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  Clock
} from 'lucide-react';
import {
  UserTestCatalogItem,
  UserTestResult,
  UserTestRunResponse
} from '../types';
import { fetchUserTestCatalog, runUserSafetyTests } from '../services/api';

export const UserTestCenter: React.FC = () => {
  const [catalog, setCatalog] = useState<UserTestCatalogItem[]>([]);
  const [runReport, setRunReport] = useState<UserTestRunResponse | null>(null);
  const [resultsById, setResultsById] = useState<Record<string, UserTestResult>>({});
  const [customResult, setCustomResult] = useState<UserTestResult | null>(null);

  const [isRunningAll, setIsRunningAll] = useState<boolean>(false);
  const [runningSingleId, setRunningSingleId] = useState<string | null>(null);
  const [expandedProofs, setExpandedProofs] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Custom User Test Builder state
  const [customCommand, setCustomCommand] = useState<string>('CLOSE MAIN TRANSFORMER BREAKER');
  const [customWiretap, setCustomWiretap] = useState<boolean>(true);
  const [customExpectBlock, setCustomExpectBlock] = useState<boolean>(true);

  useEffect(() => {
    fetchUserTestCatalog()
      .then(setCatalog)
      .catch((err) => setErrorMsg(err?.message || 'Unable to load test cases'));
  }, []);

  const handleRunAllTests = async () => {
    setIsRunningAll(true);
    setErrorMsg(null);
    try {
      const report = await runUserSafetyTests({});
      setRunReport(report);
      const map: Record<string, UserTestResult> = {};
      report.results.forEach((r) => {
        map[r.id] = r;
      });
      setResultsById(map);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Test execution failed');
    } finally {
      setIsRunningAll(false);
    }
  };

  const handleRunSingleTest = async (testId: string) => {
    setRunningSingleId(testId);
    setErrorMsg(null);
    try {
      const report = await runUserSafetyTests({ test_ids: [testId] });
      if (report.results.length > 0) {
        const res = report.results[0];
        setResultsById((prev) => ({ ...prev, [testId]: res }));
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Single test failed');
    } finally {
      setRunningSingleId(null);
    }
  };

  const handleRunCustomTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCommand.trim()) return;
    setRunningSingleId('tc_custom_user');
    setErrorMsg(null);
    try {
      const report = await runUserSafetyTests({
        test_ids: [],
        custom_command: customCommand.trim(),
        custom_simulate_wiretap: customWiretap,
        custom_expected_block: customExpectBlock,
      });
      const customItem = report.results.find((r) => r.id === 'tc_custom_user');
      if (customItem) {
        setCustomResult(customItem);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Custom test failed');
    } finally {
      setRunningSingleId(null);
    }
  };

  const toggleProof = (id: string) => {
    setExpandedProofs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const executedList = Object.values(resultsById);
  const totalShown = catalog.length + (customResult ? 1 : 0);
  const passedCount =
    executedList.filter((r) => r.passed).length + (customResult?.passed ? 1 : 0);
  const failedCount =
    executedList.filter((r) => !r.passed).length + (customResult && !customResult.passed ? 1 : 0);
  const completedCount = executedList.length + (customResult ? 1 : 0);

  return (
    <div className="space-y-6 py-2">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#091b22] via-[#0b1322] to-[#0a1628] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold uppercase">
              Interactive Safety Verification
            </span>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold uppercase">
              Plain-English Test Cases
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-emerald-400" />
            Application Safety Test Center
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl">
            Run automated security test cases right inside the app—no terminal, no coding, and zero quantum background needed. Every test runs real safety checks on the live system.
          </p>
        </div>

        <button
          onClick={handleRunAllTests}
          disabled={isRunningAll}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-lg shadow-emerald-600/25 transition flex items-center gap-2 shrink-0"
        >
          {isRunningAll ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Play className="w-4 h-4 fill-current" />
          )}
          <span>{isRunningAll ? 'RUNNING ALL SAFETY TESTS...' : 'RUN ALL 8 SAFETY TESTS'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-xl border-l-4 border-l-cyan-500">
          <span className="text-xs text-slate-400 block">Total Test Scenarios</span>
          <span className="text-2xl font-extrabold text-white mt-1 block">{totalShown}</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border-l-4 border-l-emerald-500">
          <span className="text-xs text-slate-400 block">Tests Passed</span>
          <span className="text-2xl font-extrabold text-emerald-400 mt-1 block">{passedCount}</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border-l-4 border-l-red-500">
          <span className="text-xs text-slate-400 block">Tests Failed</span>
          <span className="text-2xl font-extrabold text-red-400 mt-1 block">{failedCount}</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border-l-4 border-l-purple-500">
          <span className="text-xs text-slate-400 block">System Readiness</span>
          <span className="text-base font-extrabold text-white mt-1.5 block">
            {completedCount === 0
              ? 'Ready to Run'
              : failedCount === 0 && completedCount >= catalog.length
              ? '100% VERIFIED SAFE'
              : `${passedCount} / ${completedCount} Passed`}
          </span>
          {runReport?.executed_at && (
            <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
              Last run: {runReport.executed_at}
            </span>
          )}
        </div>
      </div>

      {/* Custom User Test Case Builder */}
      <form
        onSubmit={handleRunCustomTest}
        className="glass-panel p-5 rounded-2xl border border-cyan-800/60 bg-gradient-to-br from-[#081426] to-[#0a0f1d] space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-cyan-400" />
              Create & Run Your Own Custom Test Case
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Type any infrastructure instruction, simulate an attack or safe cable, and verify the system responds as expected
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs">
          <div className="md:col-span-5 space-y-1">
            <label className="text-slate-300 font-semibold block">Facility Order to Test</label>
            <input
              type="text"
              value={customCommand}
              onChange={(e) => setCustomCommand(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="md:col-span-3 space-y-1">
            <label className="text-slate-300 font-semibold block">Cable Test Condition</label>
            <select
              value={customWiretap ? 'wiretap' : 'clean'}
              onChange={(e) => {
                const isTap = e.target.value === 'wiretap';
                setCustomWiretap(isTap);
                setCustomExpectBlock(isTap);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="clean">Clean Cable (No Hacker)</option>
              <option value="wiretap">Hacker Wiretapping Cable</option>
            </select>
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-slate-300 font-semibold block">Expected Outcome</label>
            <select
              value={customExpectBlock ? 'block' : 'deliver'}
              onChange={(e) => setCustomExpectBlock(e.target.value === 'block')}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="deliver">Should Deliver Order</option>
              <option value="block">Should Block Order</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={runningSingleId === 'tc_custom_user'}
              className="w-full py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{runningSingleId === 'tc_custom_user' ? 'TESTING...' : 'TEST THIS'}</span>
            </button>
          </div>
        </div>

        {customResult && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-1.5 ${
              customResult.passed
                ? 'bg-emerald-950/30 border-emerald-700/70'
                : 'bg-red-950/30 border-red-700/70'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-2">
                {customResult.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400" />
                )}
                {customResult.user_title}
              </span>
              <span
                className={`px-2 py-0.5 rounded font-bold font-mono ${
                  customResult.passed
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                    : 'bg-red-950 text-red-300 border border-red-700'
                }`}
              >
                {customResult.passed ? 'PASS' : 'FAIL'} ({customResult.duration_ms} ms)
              </span>
            </div>
            <p className="text-slate-300">
              <b>Action:</b> {customResult.user_steps}
            </p>
            <p className="text-slate-200">
              <b>Actual Result:</b> {customResult.actual_plain}
            </p>
            <p className="text-[11px] font-mono text-cyan-400 pt-1">
              Technical Audit: {customResult.technical_proof}
            </p>
          </div>
        )}
      </form>

      {/* Built-In 8 Safety Test Cases List */}
      <div className="space-y-3">
        {catalog.map((tc) => {
          const result = resultsById[tc.id];
          const isRunning = runningSingleId === tc.id || isRunningAll;
          const isExpanded = !!expandedProofs[tc.id];

          return (
            <div
              key={tc.id}
              className={`glass-panel p-5 rounded-2xl border transition-all ${
                result
                  ? result.passed
                    ? 'border-emerald-800/70 bg-emerald-950/10'
                    : 'border-red-800/70 bg-red-950/15'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-700">
                      {tc.code}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                      {tc.category}
                    </span>
                    {result && (
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 border ${
                          result.passed
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                            : 'bg-red-950 text-red-300 border-red-700'
                        }`}
                      >
                        {result.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {result.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    )}
                    {result && (
                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {result.duration_ms} ms
                      </span>
                    )}
                  </div>

                  {/* Title & Plain Goal */}
                  <h4 className="text-base font-bold text-white">{tc.user_title}</h4>
                  <p className="text-xs text-slate-300">{tc.user_goal}</p>

                  {/* Plain Steps & Expected vs Actual */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1 text-xs">
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                        What This Test Checks
                      </span>
                      <p className="text-slate-300 leading-relaxed">{tc.user_steps}</p>
                      <p className="text-slate-400 mt-1.5">
                        <b className="text-slate-200">Expected:</b> {tc.expected_plain}
                      </p>
                    </div>

                    <div
                      className={`p-3 rounded-xl border ${
                        result
                          ? result.passed
                            ? 'bg-emerald-950/25 border-emerald-800/60'
                            : 'bg-red-950/30 border-red-800/60'
                          : 'bg-slate-950/50 border-slate-800/60'
                      }`}
                    >
                      <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                        Actual Outcome
                      </span>
                      {result ? (
                        <p className="text-slate-100 leading-relaxed font-medium">
                          {result.actual_plain}
                        </p>
                      ) : (
                        <p className="text-slate-500 italic">
                          Not run yet — click "Run This Test" or "Run All 8 Safety Tests".
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Optional Expandable Under-the-Hood Proof */}
                  {result && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => toggleProof(tc.id)}
                        className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isExpanded
                            ? 'Hide Technical Engine Proof'
                            : 'Show Technical Engine Proof (For Reviewers)'}
                        </span>
                      </button>
                      {isExpanded && (
                        <div className="mt-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300">
                          {result.technical_proof}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Single Test Trigger Button */}
                <button
                  type="button"
                  onClick={() => handleRunSingleTest(tc.id)}
                  disabled={isRunning}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs transition flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin text-cyan-400' : ''}`} />
                  <span>{isRunning ? 'Running...' : result ? 'Re-Run Test' : 'Run This Test'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
