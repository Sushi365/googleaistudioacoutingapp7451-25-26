import React, { useState } from 'react';
import { gemini } from '../services/geminiService';

const VideoAnalyzer: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
      setAnalysisResult(null);
      setError(null);
    }
  };

  const runAnalysis = async () => {
    if (!videoFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = (reader.result as string).split(',')[1];
        const result = await gemini.analyzeRobotVideo(
          base64String, 
          "Analyze this FRC robot in the video. Identify its drivetrain, intake mechanism, scoring speed, and any noticeable design weaknesses. Be technically specific."
        );
        setAnalysisResult(result || "No response received.");
        setIsAnalyzing(false);
      };
      reader.onerror = () => {
        setError("Failed to read file.");
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(videoFile);
    } catch (err) {
      setError("An error occurred during analysis.");
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-slate-950 p-6 rounded-3xl border border-slate-900 shadow-inner">
      <div className="flex flex-col gap-5">
        {!videoFile ? (
          <div className="w-full border-2 border-dashed border-slate-900 rounded-2xl p-10 flex flex-col items-center justify-center relative hover:border-blue-600/50 transition-colors bg-black/40">
            <i className="fas fa-video text-4xl text-slate-800 mb-3"></i>
            <span className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">UPLOAD COMBAT VIDEO</span>
            <input 
              type="file" 
              accept="video/mp4" 
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer" 
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-black p-4 rounded-xl border border-slate-900">
              <span className="text-[10px] font-black text-slate-400 truncate max-w-[200px] uppercase tracking-widest">{videoFile.name}</span>
              <button onClick={() => setVideoFile(null)} className="text-red-600 hover:text-red-500 transition-colors">
                <i className="fas fa-times"></i>
              </button>
            </div>
            {!analysisResult && (
              <button
                onClick={runAnalysis}
                disabled={isAnalyzing}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-900 text-white rounded-xl font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-900/20"
              >
                {isAnalyzing ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    PROCESSING...
                  </>
                ) : (
                  <>
                    <i className="fas fa-brain"></i>
                    RUN ANALYTICS
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {analysisResult && (
          <div className="mt-4 p-5 bg-black border border-blue-900/30 rounded-2xl text-sm leading-relaxed text-slate-400 max-h-[250px] overflow-y-auto">
            <div className="font-black text-blue-500 mb-3 flex items-center gap-2 uppercase tracking-widest text-[10px]">
              <i className="fas fa-bolt"></i>
              TACTICAL INTEL REPORT:
            </div>
            <div className="whitespace-pre-wrap font-medium">{analysisResult}</div>
          </div>
        )}

        {error && (
          <div className="mt-2 text-red-500 text-[10px] text-center font-black uppercase tracking-widest">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoAnalyzer;