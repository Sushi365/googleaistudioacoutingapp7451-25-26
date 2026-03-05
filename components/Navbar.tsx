
import React from 'react';
import { Mode } from '../types';

interface NavbarProps {
  currentMode: Mode;
  setMode: (mode: Mode) => void;
  userRole?: string;
}

const Navbar: React.FC<NavbarProps> = ({ currentMode, setMode, userRole }) => {
  const navItems = [
    { id: 'teams', label: 'Team Info', icon: 'fa-users' },
    { id: 'pit', label: 'Pit Scouting', icon: 'fa-wrench' },
    { id: 'match', label: 'Match Scouting', icon: 'fa-gamepad' },
    { id: 'data', label: 'Data', icon: 'fa-chart-line' },
    { id: 'manual', label: 'Game Manual', icon: 'fa-book-open' },
    { id: 'chat', label: 'Strategy AI', icon: 'fa-robot' },
  ];

  if (userRole === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Tools', icon: 'fa-shield-halved' });
  }

  return (
    <nav className="w-full md:w-64 bg-black border-r border-slate-900 flex flex-row md:flex-col items-center py-4 md:py-8 sticky top-0 z-50 md:h-screen shadow-2xl">
      <div className="hidden md:flex flex-col items-center mb-10 px-4">
        <div className="mb-4">
          <i className="fas fa-robot text-4xl text-blue-600"></i>
        </div>
        <span className="font-black text-xl tracking-[0.2em] text-slate-100 uppercase italic">7451</span>
        <div className="w-12 h-1 bg-blue-600 rounded-full mt-2 shadow-[0_0_10px_rgba(37,99,235,0.5)]"></div>
      </div>

      <div className="flex-1 flex flex-row md:flex-col justify-around md:justify-start w-full px-4 gap-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setMode(item.id as Mode)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 shrink-0 ${
              currentMode === item.id
                ? (item.id === 'admin' ? 'bg-indigo-600 text-white shadow-indigo-900/40' : 'bg-blue-600 text-white shadow-blue-900/40')
                : 'text-slate-500 hover:bg-slate-900 hover:text-slate-200'
            } shadow-lg`}
          >
            <i className={`fas ${item.icon} text-lg w-6`}></i>
            <span className="hidden md:inline font-bold uppercase tracking-tight text-xs">{item.label}</span>
          </button>
        ))}
      </div>
      <div className="hidden md:flex flex-col items-center mt-auto pt-8 pb-4 px-4 border-t border-slate-900/50 w-full">
        <p className="text-[8px] font-black text-slate-700 uppercase tracking-[0.3em] mb-1">Tactical Interface</p>
        <p className="text-[9px] font-black text-blue-500/60 uppercase tracking-widest text-center">
          Made by <span className="text-blue-400">Sushant Laguri</span>
        </p>
      </div>
    </nav>
  );
};

export default Navbar;
