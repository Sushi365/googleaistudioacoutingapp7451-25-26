
import React, { useState, useMemo } from 'react';
import { PitData, MatchData } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface DataDashboardProps {
  pitRecords: PitData[]; // This is already pre-filtered in App.tsx for some views, 
                         // but for the table, we might want to see flagged ones if admin.
  allMatchRecords: MatchData[]; // Need all for admin view
  onClearData: () => void;
  onToggleFlagMatch: (id: string) => void;
  userRole?: string;
}

const DataDashboard: React.FC<DataDashboardProps> = ({ pitRecords, allMatchRecords, onClearData, onToggleFlagMatch, userRole }) => {
  const [viewMode, setViewMode] = useState<'charts' | 'table' | 'picklist' | 'heatmap' | 'alliance'>('charts');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterTeam2, setFilterTeam2] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [allianceA, setAllianceA] = useState<string[]>(['', '', '']);
  const [allianceB, setAllianceB] = useState<string[]>(['', '', '']);

  // For charts, we ONLY want valid data
  const validMatches = useMemo(() => allMatchRecords.filter(m => !m.flagged), [allMatchRecords]);
  
  // For table, Admins see everything, scouts only see valid
  const tableMatches = useMemo(() => {
    let base = userRole === 'admin' ? allMatchRecords : validMatches;
    if (filterTeam) {
      base = base.filter(r => r.teamNumber === filterTeam);
    }
    return base.sort((a, b) => b.timestamp - a.timestamp);
  }, [allMatchRecords, validMatches, filterTeam, userRole]);

  const teamAggregates = useMemo(() => {
    const map = new Map<string, { 
      team: string, 
      avgAuto: number, 
      avgTele: number, 
      maxAuto: number, 
      count: number, 
      totalFuel: number,
      climbRate: number,
      reliability: number,
      weightedScore: number
    }>();

    validMatches.forEach(m => {
      const current = map.get(m.teamNumber) || { 
        team: m.teamNumber, avgAuto: 0, avgTele: 0, maxAuto: 0, count: 0, totalFuel: 0, 
        climbRate: 0, reliability: 0, weightedScore: 0 
      };
      const autoScore = (m.fuelScoredHigh || 0) + (m.fuelScoredLow || 0); // Simplified for now
      const teleopScore = (m.fuelScoredHigh || 0) + (m.fuelScoredLow || 0); // Need to distinguish if possible, but MatchData doesn't separate auto/tele fuel yet in fields
      const climbed = m.towerClimbStatus !== 'none' && m.towerClimbStatus !== 'failed' ? 1 : 0;

      current.avgAuto += autoScore;
      current.avgTele += teleopScore;
      current.maxAuto = Math.max(current.maxAuto, autoScore);
      current.totalFuel += (autoScore + teleopScore);
      current.climbRate += climbed;
      current.count += 1;
      map.set(m.teamNumber, current);
    });

    return Array.from(map.values()).map(v => {
      const avgAuto = v.avgAuto / v.count;
      const avgTele = v.avgTele / v.count;
      const climbRate = v.climbRate / v.count;
      
      // Consistency calculation (inverse of coefficient of variation)
      // For simplicity, we'll use a basic weighted score for the picklist
      const weightedScore = (avgAuto * 2) + avgTele + (climbRate * 20);

      return {
        ...v,
        avgAuto: parseFloat(avgAuto.toFixed(2)),
        avgTele: parseFloat(avgTele.toFixed(2)),
        climbRate: parseFloat((climbRate * 100).toFixed(1)),
        weightedScore: parseFloat(weightedScore.toFixed(2))
      };
    }).sort((a, b) => b.weightedScore - a.weightedScore);
  }, [validMatches]);

  const rpProgress = useMemo(() => {
    const totalFuel = validMatches.reduce((acc, m) => acc + (m.fuelScoredHigh || 0) + (m.fuelScoredLow || 0), 0);
    return {
      energized: Math.min(100, (totalFuel / 100) * 100),
      supercharged: Math.min(100, (totalFuel / 360) * 100),
      total: totalFuel
    };
  }, [validMatches]);

  // Scoring velocity data for filtered teams
  const velocityData = useMemo(() => {
    if (!filterTeam && !filterTeam2) return [];
    
    const teamsToCompare = [filterTeam, filterTeam2].filter(t => t !== '');
    
    // Get last 3 matches for each team
    const teamDataMap = new Map<string, MatchData[]>();
    teamsToCompare.forEach(team => {
      const matches = validMatches
        .filter(m => m.teamNumber === team)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 3);
      teamDataMap.set(team, matches);
    });

    // Create a combined timeline for the chart
    const timeline: any[] = [];
    for (let t = 0; t <= 160; t += 5) {
      const point: any = { time: t };
      teamDataMap.forEach((matches, team) => {
        matches.forEach((m, idx) => {
          const matchLabel = `T${team} M${m.matchNumber}`;
          const scoreAtTime = m.events?.filter(e => (e.type === 'score_high' || e.type === 'score_low') && e.time <= t).reduce((acc, e) => acc + (e.count || 1), 0) || 0;
          point[matchLabel] = scoreAtTime;
        });
      });
      timeline.push(point);
    }
    return timeline;
  }, [validMatches, filterTeam, filterTeam2]);

  // Shift efficiency data for comparison
  const shiftData = useMemo(() => {
    if (!filterTeam && !filterTeam2) return [];
    const teamsToCompare = [filterTeam, filterTeam2].filter(t => t !== '');
    
    const shifts = [
      { name: 'AUTO', start: 160, end: 140 },
      { name: 'TRANS', start: 140, end: 130 },
      { name: 'SHIFT 1', start: 130, end: 105 },
      { name: 'SHIFT 2', start: 105, end: 80 },
      { name: 'SHIFT 3', start: 80, end: 55 },
      { name: 'SHIFT 4', start: 55, end: 30 },
      { name: 'END GAME', start: 30, end: 0 }
    ];

    return shifts.map(s => {
      const point: any = { name: s.name };
      teamsToCompare.forEach(team => {
        const teamMatches = validMatches.filter(m => m.teamNumber === team);
        if (teamMatches.length === 0) {
          point[`Team ${team}`] = 0;
          return;
        }

        let totalPoints = 0;
        teamMatches.forEach(m => {
          if (!m.events) return;
          const pointsInShift = m.events.filter(e => {
            if (e.type !== 'score_high' && e.type !== 'score_low') return false;
            const elapsedStart = 160 - s.start;
            const elapsedEnd = 160 - s.end;
            return e.time >= elapsedStart && e.time < elapsedEnd;
          }).reduce((acc, e) => acc + (e.count || 1), 0);
          totalPoints += pointsInShift;
        });
        point[`Team ${team}`] = parseFloat((totalPoints / teamMatches.length).toFixed(2));
      });
      return point;
    });
  }, [validMatches, filterTeam, filterTeam2]);

  const allianceComparison = useMemo(() => {
    const getStats = (teamList: string[]) => {
      return teamList.reduce((acc, num) => {
        const stats = teamAggregates.find(t => t.team === num);
        if (stats) {
          acc.auto += stats.avgAuto;
          acc.tele += stats.avgTele;
          acc.climb += stats.climbRate / 100;
        }
        return acc;
      }, { auto: 0, tele: 0, climb: 0 });
    };

    const statsA = getStats(allianceA);
    const statsB = getStats(allianceB);

    return { statsA, statsB };
  }, [allianceA, allianceB, teamAggregates]);

  const handleConfirmClear = () => {
    onClearData();
    setIsConfirmOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Custom Confirmation Modal */}
      {isConfirmOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-black border border-slate-900 rounded-[2.5rem] p-10 max-w-md w-full shadow-[0_0_50px_rgba(239,68,68,0.1)] relative">
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-red-950/30 rounded-full flex items-center justify-center border border-red-500/30 mb-2">
                <i className="fas fa-exclamation-triangle text-3xl text-red-500 animate-pulse"></i>
              </div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">System Purge?</h3>
              <p className="text-slate-500 text-sm font-medium">
                Warning: You are about to permanently delete the entire scouting database. This action cannot be reversed.
              </p>
              <div className="grid grid-cols-2 gap-4 w-full pt-4">
                <button 
                  onClick={() => setIsConfirmOpen(false)}
                  className="px-6 py-4 rounded-2xl bg-slate-900 text-slate-300 font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all border border-slate-800"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleConfirmClear}
                  className="px-6 py-4 rounded-2xl bg-red-600 text-white font-black uppercase tracking-widest text-xs hover:bg-red-700 transition-all shadow-lg shadow-red-900/40"
                >
                  Confirm Purge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <h2 className="text-2xl font-black uppercase tracking-tight text-white">Database Analysis</h2>
        <div className="flex flex-wrap bg-slate-950 p-1.5 rounded-xl border border-slate-900 gap-1">
          <button
            onClick={() => setViewMode('charts')}
            className={`px-4 py-2 rounded-lg font-bold text-[10px] tracking-widest uppercase transition-all ${viewMode === 'charts' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Viz
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-4 py-2 rounded-lg font-bold text-[10px] tracking-widest uppercase transition-all ${viewMode === 'table' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode('picklist')}
            className={`px-4 py-2 rounded-lg font-bold text-[10px] tracking-widest uppercase transition-all ${viewMode === 'picklist' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Picklist
          </button>
          <button
            onClick={() => setViewMode('heatmap')}
            className={`px-4 py-2 rounded-lg font-bold text-[10px] tracking-widest uppercase transition-all ${viewMode === 'heatmap' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Heatmap
          </button>
          <button
            onClick={() => setViewMode('alliance')}
            className={`px-4 py-2 rounded-lg font-bold text-[10px] tracking-widest uppercase transition-all ${viewMode === 'alliance' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Simulator
          </button>
        </div>
      </div>

      <div className="bg-black border border-slate-900 p-5 rounded-2xl flex flex-wrap gap-6 items-center shadow-xl justify-between">
        <div className="flex flex-wrap gap-6 items-center">
          <div className="flex items-center gap-3">
            <i className="fas fa-filter text-blue-500"></i>
            <span className="text-sm font-black text-slate-500 uppercase tracking-widest">Compare Teams:</span>
          </div>
          <div className="flex items-center gap-4">
            <select
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value)}
              className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2 text-sm font-bold text-white outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">TEAM A</option>
              {Array.from(new Set(allMatchRecords.map(m => m.teamNumber))).map(num => (
                <option key={num} value={num}>TEAM {num}</option>
              ))}
            </select>
            <span className="text-slate-700 font-black">VS</span>
            <select
              value={filterTeam2}
              onChange={(e) => setFilterTeam2(e.target.value)}
              className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2 text-sm font-bold text-white outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="">TEAM B</option>
              {Array.from(new Set(allMatchRecords.map(m => m.teamNumber))).filter(num => num !== filterTeam).map(num => (
                <option key={num} value={num}>TEAM {num}</option>
              ))}
            </select>
          </div>
          {(filterTeam || filterTeam2) && (
            <button onClick={() => { setFilterTeam(''); setFilterTeam2(''); }} className="text-xs font-black text-blue-500 hover:text-blue-400 uppercase tracking-widest">Reset</button>
          )}
        </div>

        {/* RP Progress Bars */}
        <div className="flex gap-8 items-center">
          <div className="space-y-1 w-32">
            <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-500">
              <span>Energized RP</span>
              <span>{rpProgress.total}/100</span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${rpProgress.energized}%` }}></div>
            </div>
          </div>
          <div className="space-y-1 w-32">
            <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-500">
              <span>Supercharged</span>
              <span>{rpProgress.total}/360</span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 transition-all duration-1000" style={{ width: `${rpProgress.supercharged}%` }}></div>
            </div>
          </div>
        </div>

        {userRole === 'admin' && (
          <button 
            onClick={() => setIsConfirmOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-900/30 text-red-500 hover:bg-red-900/10 transition-all text-xs font-black uppercase tracking-widest"
          >
            <i className="fas fa-trash-alt"></i>
            Purge Database
          </button>
        )}
      </div>

      {viewMode === 'charts' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ... existing charts ... */}
          <div className="bg-black border border-slate-900 p-8 rounded-3xl shadow-2xl">
            <h3 className="text-lg font-black mb-8 text-blue-500 uppercase tracking-widest">Avg Scoring Breakdown</h3>
            <div className="h-80 w-full">
              {teamAggregates.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={teamAggregates}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="team" stroke="#475569" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" />
                    <YAxis stroke="#475569" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#000000', border: '1px solid #1e293b', borderRadius: '12px' }}
                      itemStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                      cursor={{ fill: '#1e293b', opacity: 0.4 }}
                    />
                    <Legend />
                    <Bar dataKey="avgAuto" name="Auto" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="avgTele" name="Teleop" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-800 uppercase font-black text-xs tracking-widest text-center">
                  Secure initial data points for visualization
                </div>
              )}
            </div>
          </div>

          <div className="bg-black border border-slate-900 p-8 rounded-3xl shadow-2xl">
            <h3 className="text-lg font-black mb-8 text-cyan-500 uppercase tracking-widest">Performance Curve</h3>
            <div className="h-80 w-full">
              {(filterTeam || filterTeam2) && tableMatches.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={tableMatches.filter(m => m.teamNumber === filterTeam || m.teamNumber === filterTeam2).sort((a, b) => a.matchNumber - b.matchNumber)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="matchNumber" stroke="#475569" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" />
                    <YAxis stroke="#475569" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" />
                    <Tooltip contentStyle={{ backgroundColor: '#000000', border: '1px solid #1e293b', borderRadius: '12px' }} />
                    <Legend />
                    {filterTeam && (
                      <Line type="monotone" dataKey={(m: any) => m.teamNumber === filterTeam ? (m.fuelScoredHigh || 0) + (m.fuelScoredLow || 0) : null} name={`T${filterTeam} Fuel`} stroke="#3b82f6" strokeWidth={4} connectNulls />
                    )}
                    {filterTeam2 && (
                      <Line type="monotone" dataKey={(m: any) => m.teamNumber === filterTeam2 ? (m.fuelScoredHigh || 0) + (m.fuelScoredLow || 0) : null} name={`T${filterTeam2} Fuel`} stroke="#6366f1" strokeWidth={4} connectNulls />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-700 italic">
                  <i className="fas fa-chart-line text-4xl mb-4 text-slate-900 opacity-20"></i>
                  <p className="font-black uppercase tracking-widest text-[10px] text-center">Select target teams for tactical consistency mapping</p>
                </div>
              )}
            </div>
          </div>

          {/* New Scoring Velocity Chart */}
          <div className="bg-black border border-slate-900 p-8 rounded-3xl shadow-2xl lg:col-span-2">
            <h3 className="text-lg font-black mb-8 text-blue-500 uppercase tracking-widest">Scoring Velocity (Cumulative Comparison)</h3>
            <div className="h-96 w-full">
              {(filterTeam || filterTeam2) && velocityData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={velocityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      stroke="#475569" 
                      axisLine={false} 
                      tickLine={false} 
                      fontSize={12} 
                      fontWeight="bold" 
                      tickFormatter={(val) => `${val}s`}
                    />
                    <YAxis stroke="#475569" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#000000', border: '1px solid #1e293b', borderRadius: '12px' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Legend />
                    {Object.keys(velocityData[0] || {}).filter(k => k !== 'time').map((matchLabel, idx) => (
                      <Line 
                        key={matchLabel}
                        type="monotone" 
                        dataKey={matchLabel} 
                        stroke={['#3b82f6', '#06b6d4', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6'][idx % 6]} 
                        strokeWidth={idx < 3 ? 3 : 2} 
                        strokeDasharray={idx >= 3 ? "5 5" : undefined}
                        dot={false}
                        animationDuration={500}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-700 italic">
                  <i className="fas fa-gauge-high text-4xl mb-4 text-slate-900 opacity-20"></i>
                  <p className="font-black uppercase tracking-widest text-[10px] text-center">Select teams to analyze tactical scoring velocity</p>
                </div>
              )}
            </div>
          </div>

          {/* Shift Efficiency Chart */}
          <div className="bg-black border border-slate-900 p-8 rounded-3xl shadow-2xl lg:col-span-2">
            <h3 className="text-lg font-black mb-8 text-cyan-500 uppercase tracking-widest">Shift Efficiency Comparison (Avg Points/Shift)</h3>
            <div className="h-80 w-full">
              {(filterTeam || filterTeam2) && shiftData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shiftData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="name" stroke="#475569" axisLine={false} tickLine={false} fontSize={10} fontWeight="bold" />
                    <YAxis stroke="#475569" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#000000', border: '1px solid #1e293b', borderRadius: '12px' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Legend />
                    {filterTeam && <Bar dataKey={`Team ${filterTeam}`} fill="#3b82f6" radius={[6, 6, 0, 0]} />}
                    {filterTeam2 && <Bar dataKey={`Team ${filterTeam2}`} fill="#6366f1" radius={[6, 6, 0, 0]} />}
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-700 italic">
                  <i className="fas fa-clock-rotate-left text-4xl mb-4 text-slate-900 opacity-20"></i>
                  <p className="font-black uppercase tracking-widest text-[10px] text-center">Select teams to analyze shift-based performance</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : viewMode === 'picklist' ? (
        <div className="bg-black border border-slate-900 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-slate-900 flex justify-between items-center">
            <h3 className="text-xl font-black uppercase tracking-tighter text-white">Tactical Picklist</h3>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Weighted Performance Ranking</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="px-8 py-5 font-black tracking-widest">Rank</th>
                  <th className="px-8 py-5 font-black tracking-widest">Team</th>
                  <th className="px-8 py-5 font-black tracking-widest text-blue-500">Avg Auto</th>
                  <th className="px-8 py-5 font-black tracking-widest text-cyan-500">Avg Tele</th>
                  <th className="px-8 py-5 font-black tracking-widest text-indigo-500">Climb %</th>
                  <th className="px-8 py-5 font-black tracking-widest text-emerald-500">Weighted Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {teamAggregates.map((t, idx) => (
                  <tr key={t.team} className="hover:bg-slate-950 transition-colors group">
                    <td className="px-8 py-6 font-black text-slate-500">#{idx + 1}</td>
                    <td className="px-8 py-6 font-black text-white text-lg">#{t.team}</td>
                    <td className="px-8 py-6 font-bold text-blue-400">{t.avgAuto}</td>
                    <td className="px-8 py-6 font-bold text-cyan-400">{t.avgTele}</td>
                    <td className="px-8 py-6 font-bold text-indigo-400">{t.climbRate}%</td>
                    <td className="px-8 py-6">
                      <span className="px-4 py-2 bg-emerald-950/30 text-emerald-500 border border-emerald-500/20 rounded-xl font-black text-lg">
                        {t.weightedScore}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : viewMode === 'heatmap' ? (
        <div className="bg-black border border-slate-900 p-8 rounded-3xl shadow-2xl space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-black uppercase tracking-tighter text-white">Tactical Heatmap</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Score</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Pickup</span>
              </div>
            </div>
          </div>
          
          <div className="aspect-[16/9] w-full max-w-4xl mx-auto relative bg-slate-950 rounded-2xl border border-slate-900 overflow-hidden">
            {/* Simple Field Background */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/10"></div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-white/10 rounded-full"></div>
            
            {filterTeam ? (
              validMatches.filter(m => m.teamNumber === filterTeam).flatMap(m => m.events || []).filter(e => e.x !== undefined).map((e, i) => (
                <div 
                  key={i}
                  className={`absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full blur-[2px] opacity-60 ${(e.type === 'score_high' || e.type === 'score_low') ? 'bg-blue-500' : 'bg-emerald-500'}`}
                  style={{ left: `${e.x}%`, top: `${e.y}%` }}
                />
              ))
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-700 font-black uppercase tracking-widest text-xs">
                Select team to generate tactical heatmap
              </div>
            )}
          </div>
        </div>
      ) : viewMode === 'alliance' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-black border border-slate-900 p-8 rounded-3xl shadow-2xl space-y-8">
            <h3 className="text-xl font-black uppercase tracking-tighter text-red-500">Alliance Red</h3>
            <div className="space-y-4">
              {allianceA.map((team, idx) => (
                <select
                  key={idx}
                  value={team}
                  onChange={(e) => {
                    const newAlliance = [...allianceA];
                    newAlliance[idx] = e.target.value;
                    setAllianceA(newAlliance);
                  }}
                  className="w-full bg-slate-950 border border-slate-900 rounded-2xl px-6 py-4 text-white font-black focus:ring-2 focus:ring-red-600 outline-none"
                >
                  <option value="">Select Team</option>
                  {teamAggregates.map(t => <option key={t.team} value={t.team}>#{t.team}</option>)}
                </select>
              ))}
            </div>
            <div className="p-6 bg-red-950/10 border border-red-500/20 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Predicted Auto</span>
                <span className="text-xl font-black text-red-500">{allianceComparison.statsA.auto.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Predicted Teleop</span>
                <span className="text-xl font-black text-red-500">{allianceComparison.statsA.tele.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Climb Reliability</span>
                <span className="text-xl font-black text-red-500">{(allianceComparison.statsA.climb * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          <div className="bg-black border border-slate-900 p-8 rounded-3xl shadow-2xl space-y-8">
            <h3 className="text-xl font-black uppercase tracking-tighter text-blue-500">Alliance Blue</h3>
            <div className="space-y-4">
              {allianceB.map((team, idx) => (
                <select
                  key={idx}
                  value={team}
                  onChange={(e) => {
                    const newAlliance = [...allianceB];
                    newAlliance[idx] = e.target.value;
                    setAllianceB(newAlliance);
                  }}
                  className="w-full bg-slate-950 border border-slate-900 rounded-2xl px-6 py-4 text-white font-black focus:ring-2 focus:ring-blue-600 outline-none"
                >
                  <option value="">Select Team</option>
                  {teamAggregates.map(t => <option key={t.team} value={t.team}>#{t.team}</option>)}
                </select>
              ))}
            </div>
            <div className="p-6 bg-blue-950/10 border border-blue-500/20 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Predicted Auto</span>
                <span className="text-xl font-black text-blue-500">{allianceComparison.statsB.auto.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Predicted Teleop</span>
                <span className="text-xl font-black text-blue-500">{allianceComparison.statsB.tele.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Climb Reliability</span>
                <span className="text-xl font-black text-blue-500">{(allianceComparison.statsB.climb * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-slate-950 border border-slate-900 p-8 rounded-3xl text-center space-y-4">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Win Probability</h4>
            <div className="flex items-center gap-8">
              <div className="flex-1 h-4 bg-slate-900 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-red-600 transition-all duration-1000" 
                  style={{ width: `${(allianceComparison.statsA.auto + allianceComparison.statsA.tele) / (allianceComparison.statsA.auto + allianceComparison.statsA.tele + allianceComparison.statsB.auto + allianceComparison.statsB.tele || 1) * 100}%` }}
                ></div>
                <div 
                  className="h-full bg-blue-600 transition-all duration-1000" 
                  style={{ width: `${(allianceComparison.statsB.auto + allianceComparison.statsB.tele) / (allianceComparison.statsA.auto + allianceComparison.statsA.tele + allianceComparison.statsB.auto + allianceComparison.statsB.tele || 1) * 100}%` }}
                ></div>
              </div>
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
              Simulation based on historical average performance and climb reliability
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-black border border-slate-900 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-500 uppercase text-xs">
                <tr>
                  <th className="px-8 py-5 font-black tracking-widest">Match</th>
                  <th className="px-8 py-5 font-black tracking-widest">Team</th>
                  <th className="px-8 py-5 font-black tracking-widest">Alliance</th>
                  <th className="px-8 py-5 font-black tracking-widest text-blue-500">Auto</th>
                  <th className="px-8 py-5 font-black tracking-widest text-cyan-500">Teleop</th>
                  <th className="px-8 py-5 font-black tracking-widest">Climb</th>
                  {userRole === 'admin' && <th className="px-8 py-5 font-black tracking-widest text-indigo-500">Validation</th>}
                  <th className="px-8 py-5 font-black tracking-widest">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {tableMatches.length > 0 ? tableMatches.map((r) => (
                  <tr key={r.id} className={`hover:bg-slate-950 transition-colors ${r.flagged ? 'opacity-40 grayscale bg-red-950/5' : ''}`}>
                    <td className="px-8 py-5 font-mono font-black text-slate-400">{r.matchNumber}</td>
                    <td className="px-8 py-5 font-black text-white">#{r.teamNumber}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter ${r.alliancePosition.startsWith('Red') ? 'bg-red-900/20 text-red-500 border border-red-500/20' : 'bg-blue-900/20 text-blue-500 border border-blue-500/20'}`}>
                        {r.alliancePosition}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-blue-500 font-black text-lg">{r.fuelScoredHigh}</td>
                    <td className="px-8 py-5 text-cyan-500 font-black text-lg">{r.fuelScoredLow}</td>
                    <td className="px-8 py-5 font-bold uppercase text-slate-300 text-xs">{r.towerClimbStatus}</td>
                    
                    {userRole === 'admin' && (
                      <td className="px-8 py-5">
                        <button
                          onClick={() => onToggleFlagMatch(r.id)}
                          className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                            r.flagged 
                              ? 'bg-red-600 text-white hover:bg-red-500' 
                              : 'bg-slate-900 text-indigo-500 border border-indigo-900/30 hover:bg-slate-800'
                          }`}
                        >
                          {r.flagged ? 'Restore' : 'Flag'}
                        </button>
                      </td>
                    )}

                    <td className="px-8 py-5 text-slate-500 max-w-xs truncate italic" title={r.generalNotes}>{r.generalNotes}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={userRole === 'admin' ? 8 : 7} className="px-8 py-20 text-center text-slate-800 uppercase font-black tracking-[0.2em] text-xs">
                      Zero records confirmed in active database
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="pt-12 pb-8 border-t border-slate-900 flex flex-col items-center justify-center gap-2 opacity-30">
        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.6em]">Avenger Intelligence Core</p>
        <p className="text-[8px] font-black text-blue-500 uppercase tracking-[0.4em]">Data Architecture by Sushant Laguri</p>
      </div>
    </div>
  );
};

export default DataDashboard;
