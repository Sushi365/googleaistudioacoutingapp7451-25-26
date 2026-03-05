import React, { useRef } from 'react';

interface FieldMapProps {
  onAction: (x: number, y: number, type: 'score' | 'miss' | 'pickup') => void;
  onStartPosSelect: (pos: number) => void;
  actions: { x: number; y: number; type: 'score' | 'miss' | 'pickup' }[];
  alliance: 'Red' | 'Blue';
  selectedStartPos?: number;
}

const FieldMap: React.FC<FieldMapProps> = ({ onAction, onStartPosSelect, actions, alliance, selectedStartPos }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const localX = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Map local coordinates to global field coordinates
    // Orientation: Scouted Alliance is always on the RIGHT (Local 100)
    // If Red is scouted: Local 100 (Right) is Red Wall (Global 0), Local 0 (Left) is Blue Wall (Global 100)
    // If Blue is scouted: Local 100 (Right) is Blue Wall (Global 100), Local 0 (Left) is Red Wall (Global 0)
    let x;
    if (alliance === 'Red') {
      x = 100 - localX;
    } else {
      x = localX;
    }
    
    onAction(x, y, 'pickup');
  };

  const startPositions = [1, 2, 3, 4, 5];

  return (
    <div className="relative w-full h-full bg-[#050505] rounded-xl overflow-hidden border border-slate-800 shadow-2xl group select-none">
      {/* Subtle Grid Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

      {/* Field Surface */}
      <div 
        ref={containerRef}
        onClick={handleClick}
        className="absolute inset-0 cursor-crosshair"
      >
        {/* Outer Border */}
        <div className="absolute inset-4 border border-slate-800/30 rounded-lg"></div>

        {/* Center Line & Neutral Zone Label */}
        <div className="absolute left-1/2 top-4 bottom-4 w-px bg-slate-700/20 flex items-center justify-center">
          <div className="absolute -rotate-90 whitespace-nowrap">
            <span className="text-[8px] font-black text-slate-700 uppercase tracking-[1em] opacity-30">Neutral Zone</span>
          </div>
        </div>

        {/* Tactical Zones Rendering */}
        <div className="absolute inset-4 overflow-hidden rounded-lg flex">
          
          {/* LEFT SIDE (Opponent Alliance) */}
          <div className="relative w-1/2 h-full border-r border-slate-800/50">
            {/* Opponent Starting Line */}
            <div className={`absolute left-[20%] top-0 bottom-0 w-0.5 ${alliance === 'Red' ? 'bg-blue-500/30' : 'bg-red-500/30'}`}></div>
            
            {/* Opponent Hub */}
            <div className={`absolute left-[60%] top-1/2 -translate-y-1/2 -translate-x-1/2 w-16 h-40 border ${alliance === 'Red' ? 'border-blue-500/20 bg-blue-500/5' : 'border-red-500/20 bg-red-500/5'} rounded-xl flex flex-col justify-between items-center py-2`}>
              <div className={`w-full h-2 ${alliance === 'Red' ? 'bg-blue-600/20' : 'bg-red-600/20'}`}></div>
              <div className="w-10 h-10 border border-white/10" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}></div>
              <div className={`w-full h-2 ${alliance === 'Red' ? 'bg-blue-600/20' : 'bg-red-600/20'}`}></div>
            </div>

            {/* Opponent Outpost */}
            <div className={`absolute top-2 left-2 w-10 h-10 border ${alliance === 'Red' ? 'border-blue-500/20 bg-blue-500/5' : 'border-red-500/20 bg-red-500/5'} rounded-md flex items-center justify-center`}>
              <span className="text-[5px] font-black text-white/20 uppercase">Outpost</span>
            </div>

            {/* Opponent Depot */}
            <div className={`absolute bottom-4 left-[25%] w-10 h-10 border ${alliance === 'Red' ? 'border-blue-500/20 bg-blue-500/5' : 'border-red-500/20 bg-red-500/5'} rounded-md flex items-center justify-center`}>
              <span className="text-[5px] font-black text-white/20 uppercase">Depot</span>
            </div>
          </div>

          {/* RIGHT SIDE (Scouted Alliance) */}
          <div className="relative w-1/2 h-full">
            {/* Scouted Alliance Starting Line */}
            <div className={`absolute right-[20%] top-0 bottom-0 w-1 ${alliance === 'Red' ? 'bg-red-600/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'bg-blue-600/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]'}`}></div>
            
            {/* Scouted Alliance Hub */}
            <div className={`absolute right-[60%] top-1/2 -translate-y-1/2 translate-x-1/2 w-20 h-56 border-2 ${alliance === 'Red' ? 'border-red-500/40 bg-red-500/10' : 'border-blue-500/40 bg-blue-500/10'} rounded-2xl flex flex-col justify-between items-center py-3 shadow-2xl`}>
              <div className={`w-full h-3 rounded-t-xl ${alliance === 'Red' ? 'bg-red-600/40' : 'bg-blue-600/40'}`}></div>
              <div className="w-14 h-14 bg-slate-900 border-2 border-white/10 shadow-inner" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}></div>
              <div className={`w-full h-3 rounded-b-xl ${alliance === 'Red' ? 'bg-red-600/40' : 'bg-blue-600/40'}`}></div>
            </div>

            {/* Scouted Alliance Outpost */}
            <div className={`absolute top-2 right-2 w-12 h-12 border ${alliance === 'Red' ? 'border-red-500/30 bg-red-500/5' : 'border-blue-500/30 bg-blue-500/5'} rounded-lg flex items-center justify-center`}>
              <span className={`text-[6px] font-black uppercase ${alliance === 'Red' ? 'text-red-500/40' : 'text-blue-500/40'}`}>Outpost</span>
            </div>

            {/* Scouted Alliance Depot */}
            <div className={`absolute bottom-4 right-[25%] w-12 h-12 border ${alliance === 'Red' ? 'border-red-500/30 bg-red-500/5' : 'border-blue-500/30 bg-blue-500/5'} rounded-lg flex items-center justify-center`}>
              <span className={`text-[6px] font-black uppercase ${alliance === 'Red' ? 'text-red-500/40' : 'text-blue-500/40'}`}>Depot</span>
            </div>

            {/* Starting Area (Alliance Area) - Large Grey Boxes */}
            <div className="absolute right-0 top-0 bottom-0 left-[82%] flex flex-col justify-center gap-1 p-1">
              {startPositions.map(pos => (
                <button
                  key={pos}
                  onClick={(e) => { e.stopPropagation(); onStartPosSelect(pos); }}
                  className={`flex-1 rounded-lg border-2 transition-all flex items-center justify-center ${
                    selectedStartPos === pos 
                    ? 'bg-slate-200 border-white shadow-[0_0_30px_rgba(255,255,255,0.4)] scale-[1.02] z-10' 
                    : 'bg-[#3a3a3a] border-slate-600/50 hover:bg-slate-600'
                  }`}
                >
                  <span className={`text-xs font-black ${selectedStartPos === pos ? 'text-black' : 'text-slate-500'}`}>{pos}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Render Actions */}
        {actions.map((action, i) => {
          let displayX;
          if (alliance === 'Red') {
            displayX = 100 - action.x;
          } else {
            displayX = action.x;
          }
          
          return (
            <div 
              key={i}
              className={`absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full shadow-2xl pointer-events-none z-40 flex items-center justify-center ${
                action.type === 'score' ? 'bg-blue-500' : 
                action.type === 'miss' ? 'bg-red-500' : 'bg-emerald-500'
              }`}
              style={{ left: `${displayX}%`, top: `${action.y}%` }}
            >
              <div className="absolute inset-0 rounded-full animate-ping opacity-40 bg-inherit"></div>
              <div className="w-1.5 h-1.5 bg-white/50 rounded-full"></div>
            </div>
          );
        })}
      </div>

      {/* Alliance Indicator */}
      <div className={`absolute bottom-6 left-6 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md text-[10px] font-black uppercase tracking-[0.2em] z-50 shadow-2xl ${alliance === 'Red' ? 'text-red-500 bg-red-500/10' : 'text-blue-500 bg-blue-500/10'}`}>
        {alliance} HUD ACTIVE
      </div>
    </div>
  );
};

export default FieldMap;
