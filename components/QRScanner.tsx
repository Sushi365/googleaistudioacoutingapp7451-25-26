import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, X, Camera, RefreshCw } from 'lucide-react';

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
  isOpen: boolean;
}

const QRScanner: React.FC<QRScannerProps> = ({ onScan, onClose, isOpen }) => {
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Initialize scanner when modal opens
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          onScan(decodedText);
          scanner.clear();
          onClose();
        },
        (errorMessage) => {
          // Quietly handle errors during scanning
          // console.warn(errorMessage);
        }
      );

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
      }
    };
  }, [isOpen, onScan, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-950 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
              <QrCode className="text-white w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">QR Intelligence</h3>
              <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">Scanner Interface</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scanner Body */}
        <div className="p-8">
          <div id="qr-reader" className="w-full overflow-hidden rounded-3xl border-2 border-slate-800 bg-black"></div>
          
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 p-4 bg-slate-900/50 rounded-2xl border border-slate-800/50">
              <Camera className="w-5 h-5 text-blue-500" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
                Position the QR code within the frame to automatically extract team and match intelligence.
              </p>
            </div>

            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-slate-900 hover:bg-slate-800 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Camera
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-black border-t border-slate-900 flex flex-col items-center justify-center gap-1">
          <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.4em]">Avenger Scouting Tactical Systems</p>
          <p className="text-[7px] font-black text-blue-500/20 uppercase tracking-[0.2em]">Engineered by Sushant Laguri</p>
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
