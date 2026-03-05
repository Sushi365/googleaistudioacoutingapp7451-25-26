
import React from 'react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onEnter: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative font-sans">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-900/20 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-900/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
      </div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20"></div>

      {/* Stats Marquee */}
      <div className="absolute top-0 left-0 w-full overflow-hidden bg-blue-600/5 border-b border-slate-900 py-2 z-20">
        <div className="flex whitespace-nowrap animate-[marquee_30s_linear_infinite]">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-8 px-8">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">System Status: Nominal</span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500">Uplink: 7451-Alpha</span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Database: Syncing</span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">Latency: 14ms</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Rail */}
      <div className="absolute left-10 top-0 bottom-0 w-px bg-slate-800/50 hidden lg:block">
        <div className="absolute top-1/4 -left-1.5 w-3 h-3 bg-blue-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.8)]"></div>
        <div className="absolute top-1/2 -left-1.5 w-3 h-3 bg-slate-800 rounded-full"></div>
        <div className="absolute top-3/4 -left-1.5 w-3 h-3 bg-slate-800 rounded-full"></div>
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Content */}
          <div className="lg:col-span-7 space-y-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-4">
                <span className="px-4 py-1 bg-blue-600/10 border border-blue-500/30 rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">
                  System Version 4.0.2
                </span>
                <div className="h-px w-20 bg-slate-800"></div>
              </div>
              
              <h1 className="text-7xl md:text-9xl font-black tracking-tighter leading-[0.85] uppercase">
                Avenger <br />
                <span className="text-blue-600">7451</span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-400 font-medium max-w-xl leading-relaxed">
                The definitive intelligence platform for FRC Team 7451. 
                Real-time scouting, predictive analytics, and AI-driven robot analysis.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex flex-wrap gap-6"
            >
              <button 
                onClick={onEnter}
                className="group relative px-10 py-5 bg-blue-600 rounded-2xl font-black uppercase tracking-[0.2em] text-sm transition-all hover:bg-blue-500 hover:scale-105 active:scale-95 shadow-2xl shadow-blue-900/40"
              >
                <span className="relative z-10 flex items-center gap-3">
                  Initialize Portal
                  <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </span>
              </button>
              
              <button className="px-10 py-5 bg-slate-950 border border-slate-800 rounded-2xl font-black uppercase tracking-[0.2em] text-sm text-slate-400 hover:text-white hover:border-slate-600 transition-all">
                View Documentation
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="grid grid-cols-3 gap-8 pt-12 border-t border-slate-900"
            >
              <div>
                <div className="text-3xl font-black text-white">240<span className="text-blue-600">s</span></div>
                <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1">Match Tracking</div>
              </div>
              <div>
                <div className="text-3xl font-black text-white">100<span className="text-blue-600">%</span></div>
                <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1">Data Integrity</div>
              </div>
              <div>
                <div className="text-3xl font-black text-white">AI</div>
                <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1">Vision Analysis</div>
              </div>
            </motion.div>
          </div>

          {/* Visual Element */}
          <div className="lg:col-span-5 relative hidden lg:block">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="relative aspect-square"
            >
              {/* Decorative Rings */}
              <div className="absolute inset-0 border border-slate-800 rounded-full animate-[spin_20s_linear_infinite]"></div>
              <div className="absolute inset-10 border border-blue-600/20 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
              <div className="absolute inset-20 border border-slate-800 rounded-full animate-[spin_30s_linear_infinite]"></div>
              
              {/* Central Core */}
              <div className="absolute inset-[30%] bg-slate-950 rounded-[3rem] border border-slate-800 flex items-center justify-center overflow-hidden shadow-2xl shadow-blue-900/20 group">
                <div className="absolute inset-0 bg-blue-600/5 group-hover:bg-blue-600/10 transition-colors"></div>
                <i className="fas fa-shield-halved text-7xl text-blue-600 drop-shadow-[0_0_20px_rgba(37,99,235,0.5)]"></i>
                
                {/* Scanning Line */}
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/50 blur-sm animate-[scan_4s_ease-in-out_infinite]"></div>
              </div>

              {/* Floating Data Points */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute top-0 right-0 bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Uplink Active</span>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                className="absolute bottom-10 left-0 bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node 7451-B</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer Micro-details */}
      <footer className="absolute bottom-10 left-0 right-0 px-10 flex justify-between items-center">
        <div className="flex gap-8">
          <span className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">© 2026 AVENGER SCOUTING</span>
          <span className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">DESIGNED BY MALHAAR</span>
        </div>
        <div className="flex gap-6 text-slate-700">
          <i className="fab fa-github hover:text-blue-600 transition-colors cursor-pointer"></i>
          <i className="fab fa-twitter hover:text-blue-600 transition-colors cursor-pointer"></i>
          <i className="fab fa-discord hover:text-blue-600 transition-colors cursor-pointer"></i>
        </div>
      </footer>

      <style>{`
        @keyframes scan {
          0%, 100% { top: 0%; }
          50% { top: 100%; }
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
