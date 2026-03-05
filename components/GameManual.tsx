import React from 'react';

const GameManual: React.FC = () => {
  const manualUrl = "https://firstfrc.blob.core.windows.net/frc2026/Manual/2026GameManual.pdf";

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-slate-950 border border-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-6 bg-black border-b border-slate-900 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/20">
            <i className="fas fa-book-open text-white"></i>
          </div>
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">2026 Game Manual</h2>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">REBUILT℠ presented by Haas</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-3">
          <a 
            href={manualUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all flex items-center gap-2"
          >
            <i className="fas fa-external-link-alt"></i>
            Open External
          </a>
        </div>
      </div>

      {/* PDF Embed */}
      <div className="flex-1 bg-slate-900 relative">
        <iframe
          src={`${manualUrl}#view=FitH`}
          className="w-full h-full border-none"
          title="FRC 2026 Game Manual"
        />
        
        {/* Fallback / Loading Message */}
        <div className="absolute inset-0 flex flex-col items-center justify-center -z-10 text-slate-500">
          <i className="fas fa-circle-notch fa-spin text-3xl mb-4"></i>
          <p className="text-xs font-black uppercase tracking-widest">Loading Official Document...</p>
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="p-4 bg-black border-t border-slate-900 flex flex-col items-center justify-center gap-2">
        <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.5em]">Official FIRST® Robotics Competition Documentation</p>
        <p className="text-[8px] font-black text-blue-500/30 uppercase tracking-[0.3em]">Curated by Sushant Laguri</p>
      </div>
    </div>
  );
};

export default GameManual;
