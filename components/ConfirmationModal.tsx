import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'info' | 'success';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = 'info'
}) => {
  if (!isOpen) return null;

  const colors = {
    danger: {
      bg: 'bg-red-600',
      hover: 'hover:bg-red-700',
      text: 'text-red-500',
      border: 'border-red-500/30',
      glow: 'shadow-red-900/20',
      icon: <AlertTriangle className="w-8 h-8 text-red-500" />
    },
    info: {
      bg: 'bg-blue-600',
      hover: 'hover:bg-blue-700',
      text: 'text-blue-500',
      border: 'border-blue-500/30',
      glow: 'shadow-blue-900/20',
      icon: <CheckCircle2 className="w-8 h-8 text-blue-500" />
    },
    success: {
      bg: 'bg-emerald-600',
      hover: 'hover:bg-emerald-700',
      text: 'text-emerald-500',
      border: 'border-emerald-500/30',
      glow: 'shadow-emerald-900/20',
      icon: <CheckCircle2 className="w-8 h-8 text-emerald-500" />
    }
  };

  const activeColor = colors[type];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-slate-950 border border-slate-900 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
        >
          {/* Decorative Background Elements */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-600/50 to-transparent"></div>
          
          <div className="flex flex-col items-center text-center space-y-6">
            <div className={`w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center border ${activeColor.border} mb-2 shadow-inner`}>
              {activeColor.icon}
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">{title}</h3>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                {message}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full pt-4">
              <button 
                onClick={onCancel}
                className="px-6 py-4 rounded-2xl bg-slate-900 text-slate-400 font-black uppercase tracking-widest text-[10px] hover:bg-slate-800 transition-all border border-slate-800 flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                {cancelText}
              </button>
              <button 
                onClick={onConfirm}
                className={`px-6 py-4 rounded-2xl ${activeColor.bg} text-white font-black uppercase tracking-widest text-[10px] ${activeColor.hover} transition-all shadow-lg ${activeColor.glow} flex items-center justify-center gap-2`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {confirmText}
              </button>
            </div>
          </div>

          {/* Footer Branding */}
          <div className="mt-8 pt-6 border-t border-slate-900/50 flex justify-center">
            <p className="text-[8px] font-black text-slate-700 uppercase tracking-[0.4em]">Avenger Tactical Confirmation System</p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ConfirmationModal;
