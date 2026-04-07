
import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraProps {
  onCapture: (base64: string) => void;
  onCancel: () => void;
  onGalleryClick?: () => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture, onCancel, onGalleryClick }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Camera access denied. Please check your settings.");
      console.error(err);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center">
      <div className="relative w-full flex-1 max-w-lg mx-auto flex items-center justify-center overflow-hidden">
        {error ? (
          <div className="text-white text-center p-10 bg-slate-900 rounded-[3rem] border border-emerald-500/20 m-6">
            <div className="text-4xl mb-6">⚠️</div>
            <p className="mb-8 font-medium text-slate-400 leading-relaxed">{error}</p>
            <button 
              onClick={onCancel}
              className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest active:scale-95 transition-all"
            >
              Go Back
            </button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="h-full w-full object-cover"
            />
            {/* Advanced Scanning Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-72 h-72 border-2 border-emerald-500/30 rounded-[3rem] relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500/5"></div>
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-2xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-2xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-2xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-2xl"></div>
                
                {/* Scanning Line Animation */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent animate-scan-line shadow-[0_0_15px_#10b981]"></div>
              </div>
              
              {/* Technical Labels */}
              <div className="absolute top-10 left-10 text-[8px] font-black text-emerald-500/50 uppercase tracking-[0.3em]">
                Auto-Focus: Active<br/>
                ISO: 400<br/>
                Exposure: 0.0
              </div>
              <div className="absolute bottom-10 right-10 text-[8px] font-black text-emerald-500/50 uppercase tracking-[0.3em] text-right">
                MacroSnap AI v2.5<br/>
                Neural Engine: Ready<br/>
                REC: 1080p
              </div>
            </div>
          </>
        )}
      </div>

      <div className="w-full max-w-lg p-10 bg-slate-950/90 backdrop-blur-xl flex items-center justify-between pb-16 border-t border-emerald-500/10">
        {onGalleryClick ? (
          <button 
            onClick={onGalleryClick}
            className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-emerald-500 border border-white/10 hover:bg-white/10 transition-all active:scale-90"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
        ) : (
          <div className="w-14"></div>
        )}
        
        <button 
          onClick={capture}
          className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center border-8 border-emerald-500/20 active:scale-90 transition-all shadow-2xl shadow-emerald-500/40 relative"
        >
          <div className="w-16 h-16 bg-white rounded-full shadow-inner"></div>
          <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping opacity-20"></div>
        </button>
        
        <button 
          onClick={onCancel}
          className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] bg-white/5 px-6 py-3 rounded-2xl border border-white/10 hover:bg-white/10 transition-all active:scale-90"
        >
          Cancel
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
      
      <style>{`
        @keyframes scan-line {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-line {
          animation: scan-line 3s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Camera;
