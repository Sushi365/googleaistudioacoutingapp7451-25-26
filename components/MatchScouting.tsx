
import React, { useState, useEffect, useRef } from 'react';
import { MatchData, Team, AlliancePosition, RobotRole, AccuracyRange, FeederType, DefenseEffectiveness, DriverAbility } from '../types';
import FieldMap from './FieldMap';
import { motion, AnimatePresence } from 'motion/react';
import QRScanner from './QRScanner';
import ConfirmationModal from './ConfirmationModal';
import { QrCode } from 'lucide-react';

interface MatchScoutingProps {
  onSave: (data: MatchData) => void;
  onClose: () => void;
  teams: Team[];
  scoutName: string;
}

const MatchScouting: React.FC<MatchScoutingProps> = ({ onSave, onClose, teams, scoutName }) => {
  const [formData, setFormData] = useState<Partial<MatchData>>({
    matchNumber: 1,
    alliancePosition: 'Red 1',
    teamNumber: '',
    events: [],
    roles: [],
    feederTypes: [],
    intakeGround: false,
    intakeOutpost: false,
    traversedObstacles: [],
    autoMobility: false,
    towerClimbStatus: 'none',
    fuelScoredHigh: 0,
    fuelScoredLow: 0,
    beachedOnFuel: false,
    beachedOnBump: false,
    driverAbility: 'average',
    scoresWhileMoving: false,
    robotBroke: false,
    generalNotes: '',
    minorFouls: 0,
    majorFouls: 0,
  });

  const [timeLeft, setTimeLeft] = useState(160);
  const [currentPhase, setCurrentPhase] = useState<'PRE-MATCH' | 'AUTO' | 'TRANSITION' | 'SHIFT 1' | 'SHIFT 2' | 'SHIFT 3' | 'SHIFT 4' | 'END GAME' | 'POST-MATCH'>('PRE-MATCH');
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleQRScan = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.teamNumber) {
        setFormData(prev => ({ ...prev, teamNumber: parsed.teamNumber.toString() }));
      }
      if (parsed.matchNumber) {
        setFormData(prev => ({ ...prev, matchNumber: Number(parsed.matchNumber) }));
      }
      if (parsed.alliancePosition) {
        setFormData(prev => ({ ...prev, alliancePosition: parsed.alliancePosition as AlliancePosition }));
      }
    } catch (e) {
      // If not JSON, assume it's just the team number
      setFormData(prev => ({ ...prev, teamNumber: data.trim() }));
    }
  };

  // Drag Interaction States
  const [isDragging, setIsDragging] = useState<'score_high' | 'score_low' | 'feed' | null>(null);
  const [dragStartPos, setDragStartPos] = useState<{ x: number, y: number } | null>(null);
  const [dragCurrentPos, setDragCurrentPos] = useState<{ x: number, y: number } | null>(null);
  const [dragDuration, setDragDuration] = useState(0);
  const [dragPendingCount, setDragPendingCount] = useState(0);
  const dragTimerRef = useRef<NodeJS.Timeout | null>(null);
  const dragCounterRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isDragging && dragStartPos && dragCurrentPos) {
      if (dragCounterRef.current) clearInterval(dragCounterRef.current);
      
      const dist = Math.sqrt(Math.pow(dragCurrentPos.x - dragStartPos.x, 2) + Math.pow(dragCurrentPos.y - dragStartPos.y, 2));
      
      // Rate mode: distance determines interval speed
      // Threshold of 20px to start counting
      if (dist > 20) {
        const interval = Math.max(100, 1000 - (dist * 5)); // Faster as you drag further
        dragCounterRef.current = setInterval(() => {
          setDragPendingCount(prev => prev + 1);
        }, interval);
      }
    } else {
      if (dragCounterRef.current) clearInterval(dragCounterRef.current);
    }
    return () => {
      if (dragCounterRef.current) clearInterval(dragCounterRef.current);
    };
  }, [isDragging, dragStartPos, dragCurrentPos]);

  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          const next = prev - 1;
          if (next > 140) setCurrentPhase('AUTO');
          else if (next > 130) setCurrentPhase('TRANSITION');
          else if (next > 105) setCurrentPhase('SHIFT 1');
          else if (next > 80) setCurrentPhase('SHIFT 2');
          else if (next > 55) setCurrentPhase('SHIFT 3');
          else if (next > 30) setCurrentPhase('SHIFT 4');
          else if (next > 0) setCurrentPhase('END GAME');
          else {
            setCurrentPhase('POST-MATCH');
            setIsTimerRunning(false);
          }
          return next;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, timeLeft]);

  const addEvent = (type: MatchData['events'][0]['type'], extra?: Partial<MatchData['events'][0]>) => {
    const event = {
      time: 160 - timeLeft,
      type,
      ...extra
    };
    setFormData(prev => ({
      ...prev,
      events: [...(prev.events || []), event]
    }));

    // Update summary fields for dashboard compatibility
    if (type === 'score_high') {
      setFormData(prev => ({ ...prev, fuelScoredHigh: (prev.fuelScoredHigh || 0) + (extra?.count || 1) }));
    } else if (type === 'score_low') {
      setFormData(prev => ({ ...prev, fuelScoredLow: (prev.fuelScoredLow || 0) + (extra?.count || 1) }));
    } else if (type === 'auto_mobility') {
      setFormData(prev => ({ ...prev, autoMobility: true }));
    }
  };

  const startTimer = () => {
    setIsTimerRunning(true);
    if (timeLeft === 160) setCurrentPhase('AUTO');
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(160);
    setCurrentPhase('PRE-MATCH');
    setFormData(prev => ({
      ...prev,
      events: [],
      fuelScoredHigh: 0,
      fuelScoredLow: 0,
      autoMobility: false,
      towerClimbStatus: 'none'
    }));
  };

  const handleDragStart = (type: 'score_high' | 'score_low' | 'feed', e: React.MouseEvent | React.TouchEvent) => {
    if (!isTimerRunning) return;
    setIsDragging(type);
    const pos = 'touches' in e ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
    setDragStartPos(pos);
    setDragCurrentPos(pos);
    setDragDuration(0);
    setDragPendingCount(0);
    dragTimerRef.current = setInterval(() => {
      setDragDuration(prev => prev + 0.1);
    }, 100);
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const pos = 'touches' in e ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
    setDragCurrentPos(pos);
  };

  const handleDragEnd = () => {
    if (!isDragging || !dragStartPos || !dragCurrentPos) return;
    if (dragTimerRef.current) clearInterval(dragTimerRef.current);
    if (dragCounterRef.current) clearInterval(dragCounterRef.current);

    const count = Math.max(1, dragPendingCount);
    addEvent(isDragging, { duration: dragDuration, count });

    setIsDragging(null);
    setDragStartPos(null);
    setDragCurrentPos(null);
    setDragPendingCount(0);
  };

  const handleSubmit = () => {
    if (!formData.teamNumber) return alert("Select team");
    setIsModalOpen(true);
  };

  const handleConfirmSave = () => {
    const finalData: MatchData = {
      id: crypto.randomUUID(),
      matchNumber: Number(formData.matchNumber) || 1,
      alliancePosition: formData.alliancePosition as AlliancePosition,
      teamNumber: formData.teamNumber,
      startingPosition: formData.startingPosition,
      events: formData.events || [],
      roles: formData.roles || [],
      accuracy: formData.accuracy,
      feederTypes: formData.feederTypes || [],
      defenseEffectiveness: formData.defenseEffectiveness,
      intakeGround: !!formData.intakeGround,
      intakeOutpost: !!formData.intakeOutpost,
      traversedObstacles: formData.traversedObstacles || [],
      autoMobility: !!formData.autoMobility,
      towerClimbStatus: formData.towerClimbStatus || 'none',
      fuelScoredHigh: Number(formData.fuelScoredHigh) || 0,
      fuelScoredLow: Number(formData.fuelScoredLow) || 0,
      beachedOnFuel: !!formData.beachedOnFuel,
      beachedOnBump: !!formData.beachedOnBump,
      driverAbility: formData.driverAbility as DriverAbility || 'average',
      scoresWhileMoving: !!formData.scoresWhileMoving,
      robotBroke: !!formData.robotBroke,
      breakDescription: formData.breakDescription,
      minorFouls: Number(formData.minorFouls) || 0,
      majorFouls: Number(formData.majorFouls) || 0,
      winStatus: !!formData.winStatus,
      finalRedScore: Number(formData.finalRedScore) || 0,
      finalBlueScore: Number(formData.finalBlueScore) || 0,
      rankingPoints: Number(formData.rankingPoints) || 0,
      generalNotes: formData.generalNotes || '',
      scoutName: scoutName,
      timestamp: Date.now(),
      // Legacy fields for compatibility
      autoFuelScored: (formData.fuelScoredHigh || 0) + (formData.fuelScoredLow || 0),
      autoClimb: formData.towerClimbStatus !== 'none',
      active1Score: (formData.fuelScoredHigh || 0),
      active2Score: (formData.fuelScoredLow || 0),
    };
    onSave(finalData);
    alert("Data saved!");
    setIsModalOpen(false);
    resetTimer();
    setFormData(prev => ({ ...prev, matchNumber: (prev.matchNumber || 0) + 1, teamNumber: '' }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden text-white font-sans" onMouseMove={handleDragMove} onMouseUp={handleDragEnd} onTouchMove={handleDragMove} onTouchEnd={handleDragEnd}>
      {/* Top Bar */}
      <div className="h-16 bg-slate-950 border-b border-slate-900 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Match</span>
            <span className="text-xl font-black font-mono">#{formData.matchNumber}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Team</span>
            <span className="text-xl font-black text-blue-500 font-mono">{formData.teamNumber || '---'}</span>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">{currentPhase}</span>
          <span className={`text-4xl font-black font-mono ${timeLeft <= 30 ? 'text-red-500 animate-pulse' : ''}`}>{formatTime(timeLeft)}</span>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 text-slate-600 hover:text-white transition-colors mr-2">
            <i className="fas fa-arrow-left mr-2"></i>
            <span className="text-[10px] font-black uppercase tracking-widest">Back</span>
          </button>
          {currentPhase === 'PRE-MATCH' ? (
            <button onClick={startTimer} className="px-8 py-2 bg-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 transition-all">Start Match</button>
          ) : currentPhase !== 'POST-MATCH' ? (
            <button onClick={() => setIsTimerRunning(!isTimerRunning)} className={`px-8 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isTimerRunning ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-emerald-600 hover:bg-emerald-500'}`}>
              {isTimerRunning ? 'Pause' : 'Resume'}
            </button>
          ) : null}
          <button onClick={resetTimer} className="p-2 text-slate-600 hover:text-white transition-colors"><i className="fas fa-undo"></i></button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex relative overflow-hidden">
        {currentPhase === 'POST-MATCH' ? (
          <div className="flex-1 overflow-y-auto p-8 bg-slate-950">
            <div className="max-w-4xl mx-auto space-y-12 pb-20">
              <h2 className="text-4xl font-black uppercase tracking-tighter border-b border-slate-800 pb-4">Post-Match Report</h2>
              
              {/* Roles */}
              <section className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Robot Roles</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {(['cycling', 'scoring', 'feeding', 'defending', 'immobile'] as RobotRole[]).map(role => (
                    <button
                      key={role}
                      onClick={() => {
                        const roles = formData.roles || [];
                        setFormData({ ...formData, roles: roles.includes(role) ? roles.filter(r => r !== role) : [...roles, role] });
                      }}
                      className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${formData.roles?.includes(role) ? 'bg-blue-600 border-blue-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                    >{role}</button>
                  ))}
                </div>
              </section>

              {/* Accuracy */}
              <section className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Shooting Accuracy</h3>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                  {(['90-100%', '80-90%', '70-80%', '60-70%', '50-60%', '<50%'] as AccuracyRange[]).map(acc => (
                    <button
                      key={acc}
                      onClick={() => setFormData({ ...formData, accuracy: acc })}
                      className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${formData.accuracy === acc ? 'bg-emerald-600 border-emerald-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                    >{acc}</button>
                  ))}
                </div>
              </section>

              {/* Driver Ability */}
              <section className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Driver Ability</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {(['exceptional', 'great', 'average', 'below_average', 'poor'] as DriverAbility[]).map(ability => (
                    <button
                      key={ability}
                      onClick={() => setFormData({ ...formData, driverAbility: ability })}
                      className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${formData.driverAbility === ability ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                    >{ability.replace('_', ' ')}</button>
                  ))}
                </div>
              </section>

              {/* Tower Climb */}
              <section className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tower Climb Status</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {(['none', 'parked', 'shallow', 'deep', 'failed'] as MatchData['towerClimbStatus'][]).map(status => (
                    <button
                      key={status}
                      onClick={() => setFormData({ ...formData, towerClimbStatus: status })}
                      className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${formData.towerClimbStatus === status ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                    >{status}</button>
                  ))}
                </div>
              </section>
              <section className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Final Match Results</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-2">Red Score</label>
                    <input
                      type="number"
                      value={formData.finalRedScore || ''}
                      onChange={(e) => setFormData({ ...formData, finalRedScore: parseInt(e.target.value) || 0 })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white font-black outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-2">Blue Score</label>
                    <input
                      type="number"
                      value={formData.finalBlueScore || ''}
                      onChange={(e) => setFormData({ ...formData, finalBlueScore: parseInt(e.target.value) || 0 })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white font-black outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-2">Ranking Points</label>
                    <input
                      type="number"
                      value={formData.rankingPoints || ''}
                      onChange={(e) => setFormData({ ...formData, rankingPoints: parseInt(e.target.value) || 0 })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white font-black outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-2">Win Status</label>
                    <button
                      onClick={() => setFormData({ ...formData, winStatus: !formData.winStatus })}
                      className={`w-full py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${formData.winStatus ? 'bg-green-600 border-green-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                    >{formData.winStatus ? 'Victory' : 'Defeat'}</button>
                  </div>
                </div>
              </section>

              {/* Notes */}
              <section className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tactical Notes</h3>
                <textarea
                  value={formData.generalNotes}
                  onChange={(e) => setFormData({ ...formData, generalNotes: e.target.value })}
                  className="w-full h-40 bg-slate-900 border border-slate-800 rounded-3xl p-6 focus:ring-2 focus:ring-blue-600 outline-none text-slate-200"
                  placeholder="Specific, short, and readable observations..."
                />
              </section>

              <button 
                onClick={handleSubmit} 
                className="w-full py-6 rounded-3xl font-black uppercase tracking-[0.4em] transition-all bg-white text-black hover:bg-blue-600 hover:text-white"
              >
                Submit Intelligence Report
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Left Side: Field & Contextual Buttons */}
            <div className="flex-1 p-4 bg-slate-950 flex flex-col gap-4">
              <div className="flex-1 relative">
                <FieldMap 
                  alliance={formData.alliancePosition?.startsWith('Red') ? 'Red' : 'Blue'}
                  actions={(formData.events || []).filter(e => e.x !== undefined).map(e => ({ x: e.x!, y: e.y!, type: e.type === 'score' ? 'score' : 'pickup' }))}
                  selectedStartPos={formData.startingPosition}
                  onStartPosSelect={(pos) => setFormData({ ...formData, startingPosition: pos })}
                  onAction={(x, y) => addEvent('intake_fuel', { x, y })}
                />

                {/* Contextual Overlays */}
                <AnimatePresence>
                  {currentPhase === 'AUTO' && (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="grid grid-cols-3 gap-8 pointer-events-auto">
                        <button onClick={() => addEvent('intake_fuel')} className="w-24 h-24 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all"><i className="fas fa-flag text-black text-2xl"></i></button>
                        <button onClick={() => addEvent('tower_climb_start')} className="w-32 h-24 bg-purple-600 rounded-2xl flex items-center justify-center shadow-lg hover:scale-110 transition-all"><span className="font-black uppercase tracking-widest text-[10px]">Tower Climb</span></button>
                        <button onClick={() => addEvent('intake_fuel')} className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all"><i className="fas fa-bomb text-white text-2xl"></i></button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Contextual Bar */}
              <div className="h-32 flex gap-4">
                {currentPhase === 'AUTO' ? (
                  <>
                    <button onClick={() => addEvent('cross_obstacle')} className="flex-1 bg-purple-900/40 border border-purple-500/30 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-purple-800/50">Cross Obstacle</button>
                    <button onClick={() => addEvent('auto_mobility')} className="flex-1 bg-purple-900/40 border border-purple-500/30 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-purple-800/50">Auto Mobility</button>
                  </>
                ) : (
                  <>
                    <button onMouseDown={(e) => handleDragStart('feed', e)} onTouchStart={(e) => handleDragStart('feed', e)} className="flex-1 bg-orange-600/20 border border-orange-500/30 rounded-2xl font-black uppercase tracking-widest text-[10px] flex flex-col items-center justify-center gap-2">
                      <i className="fas fa-share text-2xl text-orange-500"></i>
                      Feed Fuel
                    </button>
                    <button className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl font-black uppercase tracking-widest text-[10px] flex flex-col items-center justify-center gap-2">
                      <i className="fas fa-shield-halved text-2xl text-blue-500"></i>
                      Defense
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Right Side: Primary Actions */}
            <div className="w-64 bg-slate-900 border-l border-slate-800 p-6 flex flex-col gap-6 shrink-0 relative">
              <div className="flex-1 flex flex-col gap-6">
                <div className="relative flex-1 flex flex-col gap-4">
                  <button 
                    onMouseDown={(e) => handleDragStart('score_high', e)}
                    onTouchStart={(e) => handleDragStart('score_high', e)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 rounded-3xl flex flex-col items-center justify-center gap-4 shadow-xl active:scale-95 transition-all relative overflow-hidden"
                  >
                    <div className="w-16 h-16 border-4 border-white/20 rounded-2xl rotate-45 flex items-center justify-center">
                      <i className="fas fa-crosshairs text-2xl -rotate-45"></i>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Score High</span>
                    {isDragging === 'score_high' && (
                      <div className="absolute inset-0 bg-emerald-400/20 flex items-center justify-center">
                        <span className="text-4xl font-black font-mono animate-bounce">{dragPendingCount}</span>
                      </div>
                    )}
                  </button>

                  <button 
                    onMouseDown={(e) => handleDragStart('score_low', e)}
                    onTouchStart={(e) => handleDragStart('score_low', e)}
                    className="flex-1 bg-emerald-800 hover:bg-emerald-700 rounded-3xl flex flex-col items-center justify-center gap-4 shadow-xl active:scale-95 transition-all relative overflow-hidden"
                  >
                    <div className="w-16 h-16 border-4 border-white/20 rounded-2xl rotate-45 flex items-center justify-center">
                      <i className="fas fa-bullseye text-2xl -rotate-45"></i>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Score Low</span>
                    {isDragging === 'score_low' && (
                      <div className="absolute inset-0 bg-emerald-400/20 flex items-center justify-center">
                        <span className="text-4xl font-black font-mono animate-bounce">{dragPendingCount}</span>
                      </div>
                    )}
                  </button>
                  
                  {/* Drag Indicator */}
                  {isDragging === 'score' && dragStartPos && dragCurrentPos && (
                    <div className="fixed pointer-events-none z-[100]" style={{ left: dragStartPos.x, top: dragStartPos.y }}>
                      <div className="w-1 h-1 bg-white rounded-full"></div>
                      <div className="absolute border-2 border-emerald-500 rounded-full" style={{ 
                        width: Math.sqrt(Math.pow(dragCurrentPos.x - dragStartPos.x, 2) + Math.pow(dragCurrentPos.y - dragStartPos.y, 2)) * 2,
                        height: Math.sqrt(Math.pow(dragCurrentPos.x - dragStartPos.x, 2) + Math.pow(dragCurrentPos.y - dragStartPos.y, 2)) * 2,
                        left: -Math.sqrt(Math.pow(dragCurrentPos.x - dragStartPos.x, 2) + Math.pow(dragCurrentPos.y - dragStartPos.y, 2)),
                        top: -Math.sqrt(Math.pow(dragCurrentPos.x - dragStartPos.x, 2) + Math.pow(dragCurrentPos.y - dragStartPos.y, 2)),
                      }}></div>
                    </div>
                  )}
                </div>

                <div className="h-48 bg-black rounded-3xl border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-blue-600/20"></div>
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Total Scored</span>
                  <span className="text-6xl font-black font-mono">{(formData.fuelScoredHigh || 0) + (formData.fuelScoredLow || 0)}</span>
                </div>
              </div>

              {timeLeft <= 30 && (currentPhase === 'SHIFT 4' || currentPhase === 'END GAME') && (
                <button onClick={() => addEvent('tower_climb_start')} className="h-24 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg animate-bounce">Initiate Climb</button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Pre-Match Overlay */}
      {!formData.teamNumber && currentPhase === 'PRE-MATCH' && (
        <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl z-[100] flex items-center justify-center p-8">
          <QRScanner 
            isOpen={isQRScannerOpen} 
            onClose={() => setIsQRScannerOpen(false)} 
            onScan={handleQRScan} 
          />
          <button onClick={onClose} className="absolute top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-white transition-all">
            <i className="fas fa-arrow-left"></i>
            <span className="text-[10px] font-black uppercase tracking-widest">Exit HUD</span>
          </button>
          <div className="max-w-md w-full space-y-12">
            <div className="text-center space-y-2">
              <h2 className="text-5xl font-black uppercase tracking-tighter italic">Avenger Scout</h2>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Tactical Collection Interface</p>
              <p className="text-[9px] text-blue-500/40 font-black uppercase tracking-widest pt-2">Developed by Sushant Laguri</p>
            </div>

            <div className="flex justify-center">
              <button 
                onClick={() => setIsQRScannerOpen(true)}
                className="flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-xs font-black text-white uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-900/20"
              >
                <QrCode className="w-5 h-5" />
                Scan Match QR
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-4">Match Parameters</label>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Match #"
                    value={formData.matchNumber}
                    onChange={(e) => setFormData({ ...formData, matchNumber: parseInt(e.target.value) || 0 })}
                    className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-white font-black focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                  <select
                    value={formData.alliancePosition}
                    onChange={(e) => setFormData({ ...formData, alliancePosition: e.target.value as AlliancePosition })}
                    className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-white font-black focus:ring-2 focus:ring-blue-600 outline-none"
                  >
                    {['Red 1', 'Red 2', 'Red 3', 'Blue 1', 'Blue 2', 'Blue 3'].map(pos => <option key={pos} value={pos}>{pos}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-4">Target Team</label>
                <select
                  value={formData.teamNumber}
                  onChange={(e) => setFormData({ ...formData, teamNumber: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-white font-black focus:ring-2 focus:ring-blue-600 outline-none"
                >
                  <option value="">Select Team</option>
                  {teams.map(t => <option key={t.number} value={t.number}>{t.number} - {t.name}</option>)}
                </select>
              </div>
            </div>

            <p className="text-[10px] text-slate-600 text-center uppercase tracking-widest leading-relaxed">
              Select match parameters to synchronize with the field.<br/>
              Contextual interface will unlock upon match start.
            </p>
          </div>
        </div>
      )}

      <ConfirmationModal 
        isOpen={isModalOpen}
        onConfirm={handleConfirmSave}
        onCancel={() => setIsModalOpen(false)}
        title="Confirm Match Intelligence"
        message={`Are you sure you want to upload the tactical report for Match #${formData.matchNumber} (Team ${formData.teamNumber})? This action will finalize the scouting record.`}
        confirmText="Finalize Report"
        type="success"
      />
    </div>
  );
};

export default MatchScouting;
