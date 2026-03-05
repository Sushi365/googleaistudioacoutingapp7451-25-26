import React, { useState } from 'react';
import { PitData, Team } from '../types';
import { DRIVE_TYPES } from '../constants';
import QRScanner from './QRScanner';
import ConfirmationModal from './ConfirmationModal';
import { QrCode } from 'lucide-react';

interface PitScoutingProps {
  onSave: (data: PitData) => void;
  teams: Team[];
}

const ROBOT_QUESTIONS = [
  { id: 'obstacles', label: 'Can the robot cross field obstacles?' },
  { id: 'high_fuel', label: 'Can the robot score in the High Hub?' },
  { id: 'low_fuel', label: 'Can the robot score in the Low Hub?' },
  { id: 'ground_intake', label: 'Does the robot have a ground intake?' },
  { id: 'tower_climb', label: 'Can the robot climb the Tower?' },
];

const CLIMB_LEVELS = ['None', 'Parked', 'Shallow', 'Deep'];

const PitScouting: React.FC<PitScoutingProps> = ({ onSave, teams }) => {
  const [formData, setFormData] = useState<Partial<PitData>>({
    teamNumber: '',
    driveType: 'Swerve',
    weight: 0,
    autoCapabilities: [],
    intakeType: '',
    dimensions: '',
    climbLevel: 'None',
    indexType: '',
    swerveModel: '',
    intakeEfficiency: 5,
    indexEfficiency: 5,
    shooterEfficiency: 5,
    notes: '',
  });

  const [previewMedia, setPreviewMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleQRScan = (data: string) => {
    // Try to parse JSON if possible, otherwise assume it's just the team number
    try {
      const parsed = JSON.parse(data);
      if (parsed.teamNumber) {
        setFormData(prev => ({ ...prev, teamNumber: parsed.teamNumber.toString() }));
      } else if (typeof parsed === 'number' || typeof parsed === 'string') {
        setFormData(prev => ({ ...prev, teamNumber: parsed.toString() }));
      }
    } catch (e) {
      // If not JSON, assume it's the team number directly
      setFormData(prev => ({ ...prev, teamNumber: data.trim() }));
    }
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const isVideo = file.type.startsWith('video');
        setPreviewMedia({ 
          url: base64String, 
          type: isVideo ? 'video' : 'image' 
        });
        
        if (isVideo) {
          setFormData(prev => ({ ...prev, videoUrl: base64String, imageUrl: undefined }));
        } else {
          setFormData(prev => ({ ...prev, imageUrl: base64String, videoUrl: undefined }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuestionChange = (questionLabel: string, value: boolean) => {
    const currentCaps = formData.autoCapabilities || [];
    if (value) {
      if (!currentCaps.includes(questionLabel)) {
        setFormData({ ...formData, autoCapabilities: [...currentCaps, questionLabel] });
      }
    } else {
      setFormData({ ...formData, autoCapabilities: currentCaps.filter(c => c !== questionLabel) });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.teamNumber) {
      alert("Please select a team.");
      return;
    }
    setIsModalOpen(true);
  };

  const handleConfirmSave = () => {
    const fullData: PitData = {
      id: crypto.randomUUID(),
      teamNumber: formData.teamNumber || '',
      teamName: teams.find(t => t.number === formData.teamNumber)?.name || 'Unknown Team',
      driveType: formData.driveType || '',
      weight: formData.weight || 0,
      autoCapabilities: formData.autoCapabilities || [],
      intakeType: formData.intakeType || '',
      dimensions: formData.dimensions || '',
      climbLevel: formData.climbLevel || 'N/A',
      indexType: formData.indexType || '',
      swerveModel: formData.swerveModel || '',
      intakeEfficiency: formData.intakeEfficiency || 5,
      indexEfficiency: formData.indexEfficiency || 5,
      shooterEfficiency: formData.shooterEfficiency || 5,
      imageUrl: formData.imageUrl,
      videoUrl: formData.videoUrl,
      notes: formData.notes || '',
      timestamp: Date.now(),
    };
    onSave(fullData);
    alert('Pit Data Saved Successfully!');
    setIsModalOpen(false);
    setFormData({ 
      teamNumber: '', 
      driveType: 'Swerve', 
      weight: 0, 
      autoCapabilities: [], 
      intakeType: '', 
      dimensions: '', 
      climbLevel: 'None',
      indexType: '',
      swerveModel: '',
      intakeEfficiency: 5,
      indexEfficiency: 5,
      shooterEfficiency: 5,
      notes: '' 
    });
    setPreviewMedia(null);
  };

  const EfficiencySlider = ({ label, value, onChange }: { label: string, value: number, onChange: (val: number) => void }) => (
    <div className="space-y-3 p-4 rounded-xl border border-slate-900 bg-slate-950/50">
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
        <span className="text-blue-500 font-black text-sm">{value}/10</span>
      </div>
      <input
        type="range"
        min="1"
        max="10"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
    </div>
  );

  return (
    <div className="bg-black rounded-3xl p-8 border border-slate-900 shadow-2xl">
      <h2 className="text-2xl font-black mb-8 flex items-center gap-3 uppercase tracking-tighter">
        <i className="fas fa-wrench text-blue-500"></i>
        PIT SCOUTING
      </h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest">Team Selection</label>
              <button 
                type="button"
                onClick={() => setIsQRScannerOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/30 rounded-xl text-[10px] font-black text-blue-500 uppercase tracking-widest transition-all"
              >
                <QrCode className="w-4 h-4" />
                Scan QR
              </button>
            </div>
            <select
              value={formData.teamNumber}
              onChange={(e) => setFormData({ ...formData, teamNumber: e.target.value })}
              className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-4 focus:ring-2 focus:ring-blue-600 outline-none text-slate-100 font-black"
              required
            >
              <option value="">Select a team</option>
              {teams.map(t => (
                <option key={t.number} value={t.number}>Team {t.number} - {t.name}</option>
              ))}
            </select>
          </div>

          <QRScanner 
            isOpen={isQRScannerOpen} 
            onClose={() => setIsQRScannerOpen(false)} 
            onScan={handleQRScan} 
          />

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Drive Base</label>
              <select
                value={formData.driveType}
                onChange={(e) => setFormData({ ...formData, driveType: e.target.value })}
                className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-4 focus:ring-2 focus:ring-blue-600 outline-none text-slate-100 font-bold"
              >
                {DRIVE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Weight (lbs)</label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-4 focus:ring-2 focus:ring-blue-600 outline-none text-slate-100 font-bold"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">If you have a swerve drive, what model and gearing are you using?</label>
              <input
                type="text"
                value={formData.swerveModel}
                onChange={(e) => setFormData({ ...formData, swerveModel: e.target.value })}
                placeholder="e.g. MK4i L2, SDS MK3..."
                className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 outline-none text-slate-100 text-sm font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Robot Questions</label>
            <div className="space-y-4">
              {ROBOT_QUESTIONS.map(q => (
                <div key={q.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-900 bg-slate-950/50">
                  <span className="text-xs font-black uppercase tracking-widest text-slate-300">{q.label}</span>
                  <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleQuestionChange(q.label, true)}
                      className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${
                        formData.autoCapabilities?.includes(q.label) 
                          ? 'bg-blue-600 text-white shadow-lg' 
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuestionChange(q.label, false)}
                      className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${
                        !formData.autoCapabilities?.includes(q.label) 
                          ? 'bg-slate-800 text-slate-300' 
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-900 bg-slate-950/50">
                <span className="text-xs font-black uppercase tracking-widest text-slate-300">What level can the robot climb to?</span>
                <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 shrink-0 gap-1">
                  {CLIMB_LEVELS.map(level => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFormData({ ...formData, climbLevel: level })}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${
                        formData.climbLevel === level 
                          ? 'bg-blue-600 text-white shadow-lg' 
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-900 bg-slate-950/50 space-y-3">
                <label className="block text-xs font-black text-slate-300 uppercase tracking-widest">What type of index do you have?</label>
                <input
                  type="text"
                  value={formData.indexType}
                  onChange={(e) => setFormData({ ...formData, indexType: e.target.value })}
                  placeholder="e.g. rollers, spindex, ect."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 outline-none text-slate-100 text-sm font-bold"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Efficiency Ratings (1-10)</label>
            <div className="space-y-4">
              <EfficiencySlider 
                label="How efficient is your intake?" 
                value={formData.intakeEfficiency || 5} 
                onChange={(val) => setFormData({ ...formData, intakeEfficiency: val })}
              />
              <EfficiencySlider 
                label="How efficient is your index?" 
                value={formData.indexEfficiency || 5} 
                onChange={(val) => setFormData({ ...formData, indexEfficiency: val })}
              />
              <EfficiencySlider 
                label="How efficient is your shooter?" 
                value={formData.shooterEfficiency || 5} 
                onChange={(val) => setFormData({ ...formData, shooterEfficiency: val })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Robot Media (Photo or Video)</label>
            <div className="relative group">
              <div className={`w-full h-64 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center transition-all overflow-hidden ${previewMedia ? 'border-transparent' : 'border-slate-800 hover:border-blue-600 bg-slate-950'}`}>
                {previewMedia ? (
                  previewMedia.type === 'image' ? (
                    <img src={previewMedia.url} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <video src={previewMedia.url} controls className="w-full h-full object-cover" />
                  )
                ) : (
                  <>
                    <i className="fas fa-photo-video text-5xl text-slate-800 mb-4 group-hover:text-blue-600 transition-colors"></i>
                    <p className="text-slate-600 font-black text-xs uppercase tracking-[0.2em]">UPLOAD MEDIA ASSET</p>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleMediaChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              {previewMedia && (
                <button
                  type="button"
                  onClick={() => setPreviewMedia(null)}
                  className="absolute top-4 right-4 bg-red-600 text-white w-10 h-10 rounded-full hover:bg-red-700 transition-colors shadow-lg flex items-center justify-center z-10"
                >
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Technical Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
              placeholder="Design highlights, driver experience, unique mechanisms..."
              className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-4 focus:ring-2 focus:ring-blue-600 outline-none resize-none text-slate-100 font-medium"
            />
          </div>
        </div>

        <div className="md:col-span-2 flex flex-col items-center pt-8 border-t border-slate-900 gap-4">
          <button 
            type="submit" 
            className="w-full max-w-xl py-5 rounded-2xl font-black transition-all active:scale-[0.98] shadow-2xl uppercase tracking-[0.3em] bg-blue-600 hover:bg-blue-700 text-white shadow-blue-900/40"
          >
            Submit Scouting Data
          </button>
          <p className="text-[9px] font-black text-slate-800 uppercase tracking-[0.5em]">System Architecture by Sushant Laguri</p>
        </div>
      </form>

      <ConfirmationModal 
        isOpen={isModalOpen}
        onConfirm={handleConfirmSave}
        onCancel={() => setIsModalOpen(false)}
        title="Confirm Pit Intelligence"
        message={`Are you sure you want to upload scouting data for Team ${formData.teamNumber}? This will synchronize the intelligence with the central database.`}
        confirmText="Upload Data"
        type="info"
      />
    </div>
  );
};

export default PitScouting;