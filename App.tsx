
import React, { useState, useEffect, useRef } from 'react';
import { Mode, PitData, MatchData, Team, User } from './types';
import { INITIAL_TEAMS } from './constants';
import Navbar from './components/Navbar';
import PitScouting from './components/PitScouting';
import MatchScouting from './components/MatchScouting';
import DataDashboard from './components/DataDashboard';
import TeamInfo from './components/TeamInfo';
import ChatBot from './components/ChatBot';
import GameManual from './components/GameManual';
import AdminMonitor from './components/AdminMonitor';
import LandingPage from './components/LandingPage';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentMode, setCurrentMode] = useState<Mode>('teams');
  const [hasEntered, setHasEntered] = useState(false);
  const [pitRecords, setPitRecords] = useState<PitData[]>([]);
  const [matchRecords, setMatchRecords] = useState<MatchData[]>([]);
  const [teams] = useState<Team[]>(INITIAL_TEAMS);
  const [isConnected, setIsConnected] = useState(false);
  
  const socketRef = useRef<WebSocket | null>(null);

  // Onboarding States
  const [onboardingName, setOnboardingName] = useState('');
  const [onboardingRole, setOnboardingRole] = useState<'scout' | 'admin'>('scout');
  const [onboardingPassword, setOnboardingPassword] = useState('');

  // 1. Initialize User and WebSocket
  useEffect(() => {
    const savedUser = localStorage.getItem('avenger_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = new WebSocket(`${protocol}//${window.location.host}`);
      socketRef.current = socket;

      socket.onopen = () => setIsConnected(true);
      socket.onclose = () => {
        setIsConnected(false);
        setTimeout(connect, 3000); // Auto-reconnect
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        switch (data.type) {
          case 'INIT':
            setPitRecords(data.payload.pitRecords);
            setMatchRecords(data.payload.matchRecords);
            break;
          case 'PIT_UPDATED':
            setPitRecords(data.payload);
            break;
          case 'MATCH_UPDATED':
            setMatchRecords(data.payload);
            break;
          case 'DATA_CLEARED':
            setPitRecords([]);
            setMatchRecords([]);
            break;
        }
      };
    };

    connect();

    return () => {
      socketRef.current?.close();
    };
  }, []);

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardingName.trim()) return;

    if (onboardingRole === 'admin' && onboardingPassword !== 'malhaar') {
      alert('INCORRECT ADMIN PASSWORD');
      return;
    }

    const deviceId = `USR-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const user: User = { 
      name: onboardingName, 
      role: onboardingRole, 
      deviceId 
    };
    setCurrentUser(user);
    localStorage.setItem('avenger_user', JSON.stringify(user));
  };

  const savePitData = (data: PitData) => {
    socketRef.current?.send(JSON.stringify({ type: 'ADD_PIT', payload: data }));
  };

  const saveMatchData = (data: MatchData) => {
    socketRef.current?.send(JSON.stringify({ type: 'ADD_MATCH', payload: data }));
  };

  const toggleFlagPit = (id: string) => {
    if (currentUser?.role !== 'admin') return;
    socketRef.current?.send(JSON.stringify({ type: 'TOGGLE_FLAG_PIT', payload: id }));
  };

  const toggleFlagMatch = (id: string) => {
    if (currentUser?.role !== 'admin') return;
    socketRef.current?.send(JSON.stringify({ type: 'TOGGLE_FLAG_MATCH', payload: id }));
  };

  const clearAllData = () => {
    if (currentUser?.role !== 'admin') return;
    socketRef.current?.send(JSON.stringify({ type: 'CLEAR_DATA' }));
  };


  // Pre-filter data for display components (only show unflagged)
  const validPitRecords = pitRecords.filter(r => !r.flagged);
  const validMatchRecords = matchRecords.filter(r => !r.flagged);

  const renderContent = () => {
    switch (currentMode) {
      case 'pit': return <PitScouting onSave={savePitData} teams={teams} />;
      case 'match': return <MatchScouting onSave={saveMatchData} onClose={() => setCurrentMode('teams')} teams={teams} scoutName={currentUser?.name || 'Unknown'} />;
      case 'data': return (
        <DataDashboard 
          pitRecords={validPitRecords} 
          allMatchRecords={matchRecords} // Pass all so admin can see flagged ones in table
          onClearData={clearAllData} 
          onToggleFlagMatch={toggleFlagMatch}
          userRole={currentUser?.role} 
        />
      );
      case 'teams': return <TeamInfo teams={teams} pitRecords={validPitRecords} matchRecords={validMatchRecords} />;
      case 'chat': return <ChatBot pitRecords={validPitRecords} matchRecords={validMatchRecords} />;
      case 'manual': return <GameManual />;
      case 'admin': return (
        <AdminMonitor 
          pitRecords={pitRecords} 
          matchRecords={matchRecords} 
          onToggleFlagPit={toggleFlagPit} 
          onToggleFlagMatch={toggleFlagMatch} 
        />
      );
      default: return <TeamInfo teams={teams} pitRecords={validPitRecords} matchRecords={validMatchRecords} />;
    }
  };

  if (!currentUser) {
    if (!hasEntered) {
      return <LandingPage onEnter={() => setHasEntered(true)} />;
    }

    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-blue-600 blur-[100px] rounded-full animate-pulse"></div>
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-600 blur-[100px] rounded-full animate-pulse"></div>
        </div>

        <div className="max-w-md w-full bg-slate-950 border border-slate-900 rounded-[3rem] p-10 md:p-12 shadow-2xl relative z-10">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-2xl shadow-blue-900/40">
              <i className="fas fa-shield-halved text-3xl text-white"></i>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase mb-1">Access Portal</h1>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Establish Authorized Identity</p>
          </div>

          <form onSubmit={handleOnboardingSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">User Name</label>
                <input 
                  type="text" 
                  value={onboardingName}
                  onChange={(e) => setOnboardingName(e.target.value)}
                  placeholder="EX: MALHAAR"
                  className="w-full bg-black border border-slate-800 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 text-white font-bold uppercase transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Clearance Level</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button" 
                    onClick={() => setOnboardingRole('scout')}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${onboardingRole === 'scout' ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-black border-slate-800 text-slate-600'}`}
                  >Scout</button>
                  <button 
                    type="button" 
                    onClick={() => setOnboardingRole('admin')}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${onboardingRole === 'admin' ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-black border-slate-800 text-slate-600'}`}
                  >Admin</button>
                </div>
              </div>

              {onboardingRole === 'admin' && (
                <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 text-indigo-500">Security Phrase</label>
                  <input 
                    type="password" 
                    value={onboardingPassword}
                    onChange={(e) => setOnboardingPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-black border border-indigo-900/50 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-indigo-600 text-white font-bold transition-all"
                    required
                  />
                </div>
              )}
            </div>

            <button 
              type="submit" 
              className="w-full py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] transition-all shadow-xl active:scale-[0.98] mt-4 bg-white text-black hover:bg-blue-600 hover:text-white"
            >
              Enter Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-black text-slate-100 font-sans">
      <Navbar currentMode={currentMode} setMode={setCurrentMode} userRole={currentUser.role} />
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8 bg-black">
        <div className="max-w-7xl mx-auto">
          <header className="mb-8 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-3xl font-black bg-gradient-to-r from-blue-400 to-cyan-600 bg-clip-text text-transparent tracking-tight uppercase">
                Avenger Robotics
              </h1>
              <div className="h-6 w-[2px] bg-slate-800 hidden sm:block"></div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest hidden sm:block">
                Identity: <span className="text-blue-500">{currentUser.name}</span>
                {currentUser.role === 'admin' && <span className="ml-3 px-2 py-1 bg-indigo-900/30 text-indigo-500 border border-indigo-500/30 rounded-lg text-[8px] tracking-widest">ADMIN CLEARANCE</span>}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-full flex items-center gap-3">
                 <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px] ${isConnected ? 'bg-green-500 shadow-green-500' : 'bg-red-500 shadow-red-500'}`}></div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                   {isConnected ? 'Sync Active' : 'Sync Offline'}
                 </span>
              </div>
              <button 
                onClick={() => {
                  localStorage.removeItem('avenger_user');
                  window.location.reload();
                }}
                className="w-10 h-10 rounded-full bg-slate-950 border border-slate-900 flex items-center justify-center text-slate-600 hover:text-red-500 hover:border-red-900/50 transition-all"
                title="Logout"
              >
                <i className="fas fa-power-off"></i>
              </button>
            </div>
          </header>
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
