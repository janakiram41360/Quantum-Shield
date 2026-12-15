import React, { useState, useEffect } from 'react';
import {
  Clock,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle,
  Filter,
  RefreshCw,
  Search
} from 'lucide-react';
import { SecurityEvent } from '../types';
import { fetchSecurityEvents } from '../services/api';

export const SecurityEvents: React.FC = () => {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadEvents = async () => {
    setIsLoading(true);
    try {
      const data = await fetchSecurityEvents(50);
      setEvents(data);
    } catch (e) {
      console.error("Failed to load events:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const filteredEvents = events.filter((ev) => {
    const matchesSev = filterSeverity === 'ALL' || ev.severity === filterSeverity;
    const matchesSearch =
      ev.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.event_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.mitigation_action.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSev && matchesSearch;
  });

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Clock className="w-6 h-6 text-cyan-400" />
            SECURITY EVENT TIMELINE & AUDIT TRAIL
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable SQLite audit log of QKD sessions, quantum decoherence alerts, and blocked actuator commands
          </p>
        </div>

        <button
          onClick={loadEvents}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono transition flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>REFRESH LOGS</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-mono text-slate-400">Severity Filter:</span>
          {['ALL', 'SUCCESS', 'INFO', 'WARNING', 'CRITICAL'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                filterSeverity === sev
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500 w-64"
          />
        </div>
      </div>

      {/* Chronological Timeline Stream */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs font-mono">
            No events match the selected filters.
          </div>
        ) : (
          <div className="relative pl-6 border-l border-slate-800 space-y-6">
            {filteredEvents.map((ev) => {
              const isCrit = ev.severity === 'CRITICAL';
              const isWarn = ev.severity === 'WARNING';
              const isSucc = ev.severity === 'SUCCESS';

              return (
                <div key={ev.id} className="relative group">
                  {/* Timeline Node Dot */}
                  <div className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full border-2 transition ${
                    isCrit ? 'bg-red-500 border-red-950 shadow-md shadow-red-500/50 animate-pulse' :
                    isWarn ? 'bg-amber-500 border-amber-950' :
                    isSucc ? 'bg-emerald-500 border-emerald-950' :
                    'bg-cyan-500 border-cyan-950'
                  }`} />

                  {/* Event Card */}
                  <div className={`p-4 rounded-xl border transition-all ${
                    isCrit ? 'bg-red-950/20 border-red-800/80' :
                    isWarn ? 'bg-amber-950/20 border-amber-800/80' :
                    'bg-slate-950/70 border-slate-800/80'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs text-cyan-400 font-bold">
                          {ev.event_time_str || ev.timestamp.slice(11, 19)}
                        </span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                          isCrit ? 'bg-red-950 text-red-400 border border-red-800' :
                          isWarn ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                          isSucc ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                          'bg-cyan-950 text-cyan-400 border border-cyan-800'
                        }`}>
                          {ev.severity}
                        </span>
                        <span className="text-xs font-mono text-slate-300 font-semibold">
                          {ev.event_type}
                        </span>
                      </div>

                      <div className="text-xs font-mono space-x-3 text-slate-400">
                        <span>QBER: <b className={isCrit ? 'text-red-400' : 'text-emerald-400'}>{(ev.qber * 100).toFixed(1)}%</b></span>
                        <span>Threat: <b className="text-purple-400">{ev.threat_score}/100</b></span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 font-sans leading-relaxed mt-1">
                      {ev.description}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500">Mitigation Action:</span>
                      <span className={`font-semibold ${isCrit ? 'text-red-400' : 'text-cyan-400'}`}>
                        {ev.mitigation_action}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
