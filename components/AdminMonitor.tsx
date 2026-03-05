
import React, { useState, useMemo } from 'react';
import { PitData, MatchData } from '../types';

interface AdminMonitorProps {
  pitRecords: PitData[];
  matchRecords: MatchData[];
  onToggleFlagPit: (id: string) => void;
  onToggleFlagMatch: (id: string) => void;
}

interface SubmissionCardProps {
  title: string;
  subtitle: string;
  isFlagged?: boolean;
  onToggle: () => void;
  timestamp: number;
  details: string;
}

const AdminMonitor: React.FC<AdminMonitorProps> = ({ 
  pitRecords, 
  matchRecords, 
  onToggleFlagPit, 
  onToggleFlagMatch 
}) => {
  const [activeTab, setActiveTab] = useState<'pit' | 'match'>('match');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMatchRecords = useMemo(() => {
    return matchRecords.filter(m => 
      m.teamNumber.includes(searchQuery) || 
      m.matchNumber.toString().includes(searchQuery)
    );
  }, [matchRecords, searchQuery]);

  const filteredPitRecords = useMemo(() => {
    return pitRecords.filter(p => 
      p.teamNumber.includes(searchQuery) || 
      p.teamName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [pitRecords, searchQuery]);

  const SubmissionCard: React.FC<SubmissionCardProps> = ({ 
    title, 
    subtitle, 
    isFlagged, 
    onToggle, 
    timestamp,
    details 
  }) => (
    <div className={`p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden ${
      isFlagged 
        ? 'bg-red-950/20 border-red-500/50 shadow-inner' 
        : 'bg-slate-950 border-slate-900 hover:border-slate-700 shadow-xl'
    }`}>
      {isFlagged && (
        <div className="absolute top-2 right-[-20px] bg-red-600 text-white text-[8px] font-black px-8 py-1 rotate-45 uppercase tracking-widest shadow-lg z-10">
          REJECTED
        </div>
      )}
      
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="text-xl font-black text-white uppercase tracking-tighter">{title}</h4>
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{subtitle}</p>
        </div>
        <button
          onClick={onToggle}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            isFlagged 
              ? 'bg-red-600 text-white shadow-lg shadow-red-900/40 hover:bg-red-500' 
              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-red-600/50 hover:text-red-500'
          }`}
        >
          {isFlagged ? 'Restore Data' : 'Flag Submission'}
        </button>
      </div>

      <div className="space-y-3">
        <p className="text-xs text-slate-400 leading-relaxed italic line-clamp-2">
          {details || 'No additional notes recorded for this session.'}
        </p>
        <div className="flex items-center gap-3 pt-3 border-t border-slate-900/50">
          <div className="flex items-center gap-2">
            <i className="fas fa-clock text-[10px] text-slate-700"></i>
            <span className="text-[9px] font-bold text-slate-700 uppercase">
              {new Date(timestamp).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex-1 w-full">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Database Validation</h2>
          </div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6">Master Control for Submission Integrity</p>
          
          {/* Search Bar */}
          <div className="relative max-w-xl">
            <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 text-sm"></i>
            <input 
              type="text" 
              placeholder="SEARCH BY MATCH OR TEAM NUMBER..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 rounded-2xl pl-12 pr-6 py-4 text-xs font-black uppercase tracking-widest text-white outline-none focus:ring-2 focus:ring-indigo-600 transition-all placeholder:text-slate-800"
            />
          </div>
        </div>

        <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-900 shadow-2xl shrink-0">
          <button
            onClick={() => setActiveTab('match')}
            className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
              activeTab === 'match' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-600 hover:text-slate-400'
            }`}
          >
            Matches ({filteredMatchRecords.length})
          </button>
          <button
            onClick={() => setActiveTab('pit')}
            className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
              activeTab === 'pit' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-600 hover:text-slate-400'
            }`}
          >
            Pits ({filteredPitRecords.length})
          </button>
        </div>
      </div>

      <div className="bg-black/40 border border-slate-900/50 rounded-[2.5rem] p-8 min-h-[500px]">
        {activeTab === 'match' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMatchRecords.length > 0 ? (
              filteredMatchRecords.map(m => (
                <SubmissionCard
                  key={m.id}
                  title={`Match ${m.matchNumber}`}
                  subtitle={`Team ${m.teamNumber} • ${m.alliancePosition}`}
                  isFlagged={m.flagged}
                  onToggle={() => onToggleFlagMatch(m.id)}
                  timestamp={m.timestamp}
                  details={m.generalNotes}
                />
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-800">
                <i className="fas fa-database text-6xl mb-6 opacity-20 animate-pulse"></i>
                <p className="font-black uppercase tracking-[0.2em] text-xs">No matching records detected in mainframe</p>
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="mt-4 text-[10px] font-black text-indigo-500 uppercase tracking-widest border-b border-indigo-900">Clear Search</button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPitRecords.length > 0 ? (
              filteredPitRecords.map(p => (
                <SubmissionCard
                  key={p.id}
                  title={`Team ${p.teamNumber}`}
                  subtitle={p.teamName}
                  isFlagged={p.flagged}
                  onToggle={() => onToggleFlagPit(p.id)}
                  timestamp={p.timestamp}
                  details={p.notes}
                />
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-800">
                <i className="fas fa-wrench text-6xl mb-6 opacity-20 animate-pulse"></i>
                <p className="font-black uppercase tracking-[0.2em] text-xs">No matching pit assets detected</p>
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="mt-4 text-[10px] font-black text-indigo-500 uppercase tracking-widest border-b border-indigo-900">Clear Search</button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-slate-950 border border-slate-900 p-10 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-10">
        <div className="flex-1 text-center md:text-left">
          <div className="w-12 h-12 bg-green-600/10 border border-green-600/20 rounded-2xl flex items-center justify-center mb-4 text-green-500 mx-auto md:mx-0">
            <i className="fas fa-file-csv text-xl"></i>
          </div>
          <h4 className="text-white font-black uppercase tracking-widest text-sm mb-2">Real-time Data Integration</h4>
          <p className="text-slate-500 text-xs max-w-md font-medium mb-6">
            Connect your scouting database directly to Google Sheets. Use the link below with the <code className="text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded">IMPORTDATA</code> function for live updates. 
            <span className="block mt-2 text-indigo-400 italic">Note: Google Sheets caches data. To force a refresh, re-copy and paste the formula from here.</span>
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a 
              href="/api/export/csv" 
              download 
              className="px-6 py-3 bg-white text-black rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <i className="fas fa-download"></i>
              Download CSV
            </a>
            <button 
              onClick={() => {
                const url = `${window.location.origin}/api/export/csv`;
                const timestamp = Date.now();
                const formula = `=IMPORTDATA("${url}?t=${timestamp}", ",", "en_US")`;
                navigator.clipboard.writeText(formula);
                alert("Google Sheets formula copied! Paste this into cell A1 of your sheet.");
              }}
              className="px-6 py-3 bg-slate-900 text-slate-300 border border-slate-800 rounded-xl font-black text-[10px] uppercase tracking-widest hover:border-green-500/50 hover:text-green-500 transition-all flex items-center justify-center gap-2"
            >
              <i className="fas fa-copy"></i>
              Copy Sheet Formula
            </button>
            <a 
              href="/api/export/csv" 
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-slate-900 text-slate-500 border border-slate-800 rounded-xl font-black text-[10px] uppercase tracking-widest hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <i className="fas fa-external-link-alt"></i>
              Test Link
            </a>
          </div>
          {window.location.hostname.includes("-dev-") && (
            <p className="mt-4 text-[9px] font-bold text-amber-500/80 uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-exclamation-triangle"></i>
              Note: You are in a Dev environment. Google Sheets may require the "Shared App URL" to access data.
            </p>
          )}
        </div>

        <div className="flex-1 bg-black/40 border border-slate-900 p-6 rounded-3xl">
          <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Integration Guide</h5>
          <ul className="space-y-3">
            {[
              "Open a new Google Sheet",
              "Select cell A1",
              "Paste the copied formula",
              "To refresh, re-copy the formula from this page"
            ].map((step, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-[8px] font-black text-slate-500">{i + 1}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-900 p-10 rounded-[2.5rem] flex flex-col items-center text-center">
        <div className="w-12 h-12 bg-red-600/10 border border-red-600/20 rounded-2xl flex items-center justify-center mb-4 text-red-500">
          <i className="fas fa-shield-virus text-xl"></i>
        </div>
        <h4 className="text-white font-black uppercase tracking-widest text-sm mb-2">Protocol: Data Exclusion</h4>
        <p className="text-slate-500 text-xs max-w-md font-medium">
          Flagging a submission immediately removes it from tactical calculations, AI strategy analysis, and leaderboard averages. It remains visible here for review until a system purge.
        </p>
      </div>
    </div>
  );
};

export default AdminMonitor;
