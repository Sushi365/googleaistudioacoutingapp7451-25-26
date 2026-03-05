
import React, { useState } from 'react';
import { Team, PitData, MatchData } from '../types';
import VideoAnalyzer from './VideoAnalyzer';
import { Search } from 'lucide-react';

interface TeamInfoProps {
  teams: Team[];
  pitRecords: PitData[];
  matchRecords: MatchData[];
}

const TeamInfo: React.FC<TeamInfoProps> = ({ teams, pitRecords, matchRecords }) => {
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const getPitRecord = (teamNum: string) => pitRecords.find(p => String(p.teamNumber).trim() === String(teamNum).trim());
  
  const getMatchStats = (teamNum: string) => {
    // Robust filtering to handle any potential string/number mismatch
    const matches = matchRecords.filter(m => String(m.teamNumber).trim() === String(teamNum).trim());
    
    if (matches.length === 0) return null;

    // Calculate Record (W-L) with strict boolean check
    const wins = matches.filter(m => m.winStatus === true).length;
    const losses = matches.length - wins;

    // Calculate Average Match Score with safe reduction
    const totalMatchScore = matches.reduce((acc, curr) => {
      const isRed = curr.alliancePosition && curr.alliancePosition.startsWith('Red');
      const score = isRed ? (curr.finalRedScore || 0) : (curr.finalBlueScore || 0);
      return acc + (Number(score) || 0);
    }, 0);

    // Calculate Average Ranking Points with safe reduction
    const totalRP = matches.reduce((acc, curr) => acc + (Number(curr.rankingPoints) || 0), 0);

    const avgMatchScore = (totalMatchScore / matches.length).toFixed(1);
    const avgRP = (totalRP / matches.length).toFixed(2);

    return { 
      avgMatchScore, 
      avgRP,
      record: `${wins}-${losses}`,
      count: matches.length 
    };
  };

  const filteredTeams = teams.filter(team => 
    team.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    team.number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="relative max-w-md">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-500" />
        </div>
        <input
          type="text"
          className="block w-full pl-11 pr-4 py-3 bg-black border border-slate-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all font-medium"
          placeholder="Search teams by name or number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredTeams.map((team) => {
          const pit = getPitRecord(team.number);
          const stats = getMatchStats(team.number);
          
          return (
            <div
              key={team.number}
              className="bg-black border border-slate-900 rounded-3xl overflow-hidden hover:border-blue-600/50 transition-all group cursor-pointer shadow-xl hover:shadow-blue-900/10"
              onClick={() => setSelectedTeam(team)}
            >
              <div className="h-52 bg-slate-950 relative overflow-hidden">
                {pit?.imageUrl ? (
                  <img src={pit.imageUrl} alt={`Team ${team.number}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-800">
                    <i className="fas fa-robot text-6xl mb-3"></i>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">NO DATA FOUND</span>
                  </div>
                )}
                <div className="absolute top-4 left-4 bg-blue-600 px-4 py-1.5 rounded-xl text-sm font-black text-white shadow-xl">
                  {team.number}
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-black truncate text-white uppercase tracking-tight mb-1">{team.name}</h3>
                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-6">{team.location}</p>
                
                <div className="space-y-4 border-t border-slate-900 pt-4">
                  <div className="grid grid-cols-2 gap-y-4">
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase text-slate-500 font-black tracking-widest mb-1">Avg Score</span>
                      <span className="font-mono text-blue-500 font-black text-lg leading-tight">{stats ? stats.avgMatchScore : '---'}</span>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-[9px] uppercase text-slate-500 font-black tracking-widest mb-1">Avg RP</span>
                      <span className="font-mono text-indigo-400 font-black text-lg leading-tight">{stats ? stats.avgRP : '---'}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase text-slate-500 font-black tracking-widest mb-1">Record (W-L)</span>
                      <span className="font-mono text-green-500 font-black text-lg leading-tight">{stats ? stats.record : '0-0'}</span>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-[9px] uppercase text-slate-500 font-black tracking-widest mb-1">Matches</span>
                      <span className="font-mono text-slate-300 font-black text-lg leading-tight">{stats ? stats.count : 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedTeam && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in zoom-in duration-300">
          <div className="bg-black w-full max-w-5xl max-h-[95vh] overflow-y-auto border border-slate-900 rounded-[3rem] shadow-[0_0_50px_rgba(37,99,235,0.1)] relative">
            <button
              onClick={() => setSelectedTeam(null)}
              className="absolute top-8 right-8 w-12 h-12 rounded-2xl bg-slate-950 hover:bg-red-600 flex items-center justify-center transition-all text-slate-500 hover:text-white border border-slate-900"
            >
              <i className="fas fa-times text-2xl"></i>
            </button>

            <div className="p-12">
              <div className="flex items-center gap-6 mb-12">
                <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-blue-900/40">
                  {selectedTeam.number}
                </div>
                <div>
                  <h2 className="text-4xl font-black text-white uppercase tracking-tight">{selectedTeam.name}</h2>
                  <p className="text-blue-500 font-bold tracking-widest uppercase text-sm mt-1"><i className="fas fa-location-dot mr-2"></i>{selectedTeam.location}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-10">
                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 mb-6 flex items-center gap-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full shadow-[0_0_10px_rgba(37,99,235,0.5)]"></div>
                      TECHNICAL DOSSIER
                    </h4>
                    {getPitRecord(selectedTeam.number) ? (
                      <div className="grid grid-cols-2 gap-5">
                        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-900">
                          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-2">Drive Base</p>
                          <p className="text-xl font-black text-white uppercase">{getPitRecord(selectedTeam.number)?.driveType}</p>
                        </div>
                        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-900">
                          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-2">Weight</p>
                          <p className="text-xl font-black text-white uppercase">{getPitRecord(selectedTeam.number)?.weight} LBS</p>
                        </div>
                        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-900">
                          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-2">Climb Level</p>
                          <p className="text-xl font-black text-white uppercase">{getPitRecord(selectedTeam.number)?.climbLevel || 'N/A'}</p>
                        </div>
                        <div className="col-span-2 bg-slate-950 p-5 rounded-2xl border border-slate-900">
                          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-3">Capabilities</p>
                          <div className="flex flex-wrap gap-2">
                            {getPitRecord(selectedTeam.number)?.autoCapabilities.map(cap => (
                              <span key={cap} className="px-3 py-1.5 bg-blue-900/20 text-blue-500 border border-blue-500/20 text-[10px] rounded-lg font-black uppercase tracking-widest">{cap}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-10 bg-slate-950 rounded-2xl border border-slate-900 text-slate-700 uppercase font-black text-xs text-center tracking-widest">
                        NO PIT RECORDS SECURED
                      </div>
                    )}
                  </section>

                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 mb-6 flex items-center gap-3">
                      <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                      FIELD REPORTS
                    </h4>
                    <div className="space-y-4">
                      {matchRecords.filter(m => String(m.teamNumber).trim() === String(selectedTeam.number).trim()).slice(0, 3).map(m => (
                        <div key={m.id} className="bg-slate-950 p-5 rounded-2xl border-l-4 border-blue-600 border-r border-t border-b border-slate-900">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">MATCH {m.matchNumber}</span>
                            <span className="text-[9px] font-black text-slate-600 uppercase">{new Date(m.timestamp).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-slate-400 font-medium italic">"{m.generalNotes}"</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-10">
                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 mb-6 flex items-center gap-3">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                      AI VISUAL INTELLIGENCE
                    </h4>
                    <VideoAnalyzer />
                  </section>
                  
                  {getPitRecord(selectedTeam.number)?.imageUrl && (
                    <div className="relative">
                       <div className="absolute inset-0 bg-blue-600/10 blur-3xl rounded-full"></div>
                       <img 
                        src={getPitRecord(selectedTeam.number)?.imageUrl} 
                        alt="Robot High Res" 
                        className="w-full h-80 object-cover rounded-[2rem] border border-slate-900 shadow-2xl relative z-10"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamInfo;
