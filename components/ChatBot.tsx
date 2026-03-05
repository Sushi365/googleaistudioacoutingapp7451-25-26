import React, { useState, useRef, useEffect } from 'react';
import { gemini } from '../services/geminiService';
import { PitData, MatchData } from '../types';

interface ChatBotProps {
  pitRecords: PitData[];
  matchRecords: MatchData[];
}

interface Message {
  role: 'user' | 'model';
  text: string;
  media?: string;
  mediaType?: 'image' | 'video';
}

const ChatBot: React.FC<ChatBotProps> = ({ pitRecords, matchRecords }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Systems online. I am the Avenger Tactical AI. Provide scouting data or match media for immediate strategic assessment." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedMedia, setAttachedMedia] = useState<{ data: string, type: 'image' | 'video' } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleMediaAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedMedia({
          data: reader.result as string,
          type: file.type.startsWith('video') ? 'video' : 'image'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachedMedia) || isLoading) return;

    const userMsg = input.trim();
    const media = attachedMedia;
    
    setInput('');
    setAttachedMedia(null);
    setMessages(prev => [...prev, { 
      role: 'user', 
      text: userMsg || (media?.type === 'image' ? "[IMAGE ENCRYPTED]" : "[VIDEO ENCRYPTED]"),
      media: media?.data,
      mediaType: media?.type
    }]);
    
    setIsLoading(true);

    try {
      let response: string | undefined;

      if (media) {
        const prompt = userMsg || "Identify key mechanisms and scoring capabilities.";
        response = await gemini.analyzeMultimodal(prompt, { 
          data: media.data, 
          mimeType: media.type === 'image' ? 'image/png' : 'video/mp4' 
        });
      } else {
        response = await gemini.getDataAnalysis(userMsg, pitRecords, matchRecords);
      }

      setMessages(prev => [...prev, { role: 'model', text: response || "Analysis failure. Verify input protocols." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "Critical system error. Tactical mainframe unreachable." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] bg-black border border-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl">
      <div className="bg-slate-950 p-6 border-b border-slate-900 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/40">
            <i className="fas fa-brain text-white"></i>
          </div>
          <div>
            <h3 className="font-black text-white uppercase tracking-widest text-sm">TACTICAL MAINFRAME</h3>
            <p className="text-[9px] text-blue-500 font-black uppercase tracking-[0.3em] flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_#3b82f6]"></span>
              NEURAL SYNC ACTIVE
            </p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] space-y-3 ${msg.role === 'user' ? 'flex flex-col items-end' : ''}`}>
              {msg.media && (
                <div className="mb-2 rounded-2xl overflow-hidden border border-slate-900 max-w-sm shadow-2xl">
                  {msg.mediaType === 'image' ? (
                    <img src={msg.media} alt="Upload" className="w-full object-contain" />
                  ) : (
                    <video src={msg.media} controls className="w-full" />
                  )}
                </div>
              )}
              <div className={`p-5 rounded-3xl ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none font-bold' 
                  : 'bg-slate-950 text-slate-300 rounded-tl-none border border-slate-900 shadow-xl'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </p>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-950 p-5 rounded-3xl rounded-tl-none border border-slate-900 flex gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-slate-950 border-t border-slate-900">
        {attachedMedia && (
          <div className="mb-4 flex items-center gap-3 p-3 bg-black rounded-xl border border-blue-600/30 animate-in slide-in-from-bottom-2">
            <div className="w-14 h-14 bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
              {attachedMedia.type === 'image' ? <img src={attachedMedia.data} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full"><i className="fas fa-video text-blue-500"></i></div>}
            </div>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex-1">ENCRYPTED FILE READY FOR UPLOAD</span>
            <button onClick={() => setAttachedMedia(null)} className="p-2 text-red-600 hover:text-red-500"><i className="fas fa-times"></i></button>
          </div>
        )}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-3"
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-14 h-14 bg-black text-slate-500 rounded-2xl flex items-center justify-center hover:bg-slate-900 border border-slate-900 transition-colors shadow-lg"
          >
            <i className="fas fa-paperclip text-xl"></i>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleMediaAttach} 
            accept="image/*,video/*" 
            className="hidden" 
          />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="INPUT COMMAND OR ANALYSIS QUERY..."
            className="flex-1 bg-black border border-slate-900 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 text-sm font-bold text-white transition-all uppercase placeholder:text-slate-800"
          />
          <button
            type="submit"
            disabled={isLoading || (!input.trim() && !attachedMedia)}
            className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 disabled:bg-slate-900 transition-all shadow-xl shadow-blue-900/40"
          >
            <i className="fas fa-bolt text-xl"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBot;