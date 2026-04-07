import React, { useState, useEffect } from 'react';
import { FastingSession, UserProfile, FastingLog } from '../types';
import { getTranslation } from '../services/localizationService';

interface Props {
  session: FastingSession | null;
  setSession: (s: FastingSession | null) => void;
  user: UserProfile;
  fastingLogs: FastingLog[];
  onAddLog: (l: FastingLog) => void;
  onUpgrade: () => void;
}

const Fasting: React.FC<Props> = ({ session, setSession, user, fastingLogs, onAddLog, onUpgrade }) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showIntelligenceModal, setShowIntelligenceModal] = useState(false);
  
  const t = (key: string) => getTranslation(key, user.language);

  const [manualLog, setManualLog] = useState({
    startDate: new Date().toISOString().split('T')[0],
    startTime: '20:00',
    endDate: new Date().toISOString().split('T')[0],
    endTime: '12:00',
    notes: '',
    type: 'Intermittent'
  });

  useEffect(() => {
    if (!session) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - session.startTime;
      const targetMs = session.targetDuration * 60 * 60 * 1000;
      const remaining = Math.max(0, targetMs - elapsed);
      setTimeLeft(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [session]);

  const startFast = (hours: number) => {
    setSession({
      startTime: Date.now(),
      targetDuration: hours
    });
  };

  const endFast = () => {
    if (session) {
      const endTime = Date.now();
      const durationMs = endTime - session.startTime;
      const durationHours = durationMs / (1000 * 60 * 60);
      
      onAddLog({
        id: Date.now().toString(),
        startTime: session.startTime,
        endTime: endTime,
        duration: Number(durationHours.toFixed(1)),
        type: `${session.targetDuration}h Window`,
        notes: 'Fast completed'
      });
    }
    setSession(null);
    setTimeLeft(0);
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getIntelligenceInsight = () => {
    if (!session) return "Start a fast to see your metabolic insights.";
    const elapsedHrs = (Date.now() - session.startTime) / (1000 * 60 * 60);
    if (elapsedHrs < 4) return "Absorptive State: Your body is currently processing your last meal. Blood glucose is slightly elevated.";
    if (elapsedHrs < 12) return "Post-Absorptive State: Your blood sugar is stabilizing. Your body is starting to look for stored glycogen for energy.";
    if (elapsedHrs < 16) return "Early Ketosis: Liver glycogen is depleting. Your body is transitioning to burning stored fat for fuel.";
    return "Autophagy Threshold: Your body is entering a deep repair mode, recycling damaged cells for efficiency.";
  };

  return (
    <div className={`p-4 sm:p-6 flex flex-col items-center space-y-8 transition-colors duration-300 ${user.isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <header className="w-full text-left">
        <h1 className={`text-2xl font-black ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t('fastingTimer')}</h1>
        <p className="text-slate-500 font-medium">{t('metabolicHealth')}</p>
      </header>

      <div className={`w-full max-w-sm rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 shadow-xl flex flex-col items-center border transition-all duration-300 ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/20 backdrop-blur-xl' : 'bg-white border-slate-100 shadow-sm'}`}>
        {!session ? (
          <div className="text-center space-y-6 w-full">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-full flex items-center justify-center mx-auto text-emerald-600 animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className={`text-lg sm:text-xl font-black uppercase tracking-tight ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t('readyToStart')}</h2>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">{t('chooseWindow')}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[16, 18, 20, 24].map(h => (
                <button key={h} onClick={() => startFast(h)} className="py-3 px-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-600 dark:text-slate-300 transition-all active:scale-95 border border-transparent hover:border-emerald-500/30">
                  {h === 24 ? 'OMAD' : `${h}:${24-h}`}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center w-full space-y-8">
            <div className="relative inline-block">
              <div className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full border-[8px] sm:border-[10px] flex items-center justify-center transition-colors relative ${user.isDarkMode ? 'border-slate-700' : 'border-slate-100'}`}>
                <div className="absolute inset-0 rounded-full border-[8px] sm:border-[10px] border-emerald-500 border-t-transparent animate-spin duration-[3000ms]" style={{ opacity: 0.3 }}></div>
                <div className={`text-3xl sm:text-4xl font-black font-mono tracking-tighter ${user.isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {timeLeft > 0 ? formatTime(timeLeft) : t('goalMet')}
                </div>
              </div>
            </div>
            <button onClick={endFast} className="w-full py-4 bg-red-50 dark:bg-red-900/20 text-red-600 font-black uppercase tracking-widest text-xs rounded-2xl transition-all active:scale-95 border border-red-200/20">{t('endLogFast')}</button>
          </div>
        )}
      </div>

      <div className="w-full max-w-sm space-y-4">
        <div className="flex justify-between items-center px-2">
          <button 
            onClick={() => setShowIntelligenceModal(true)}
            className={`font-black uppercase tracking-widest text-[10px] flex items-center gap-2 px-3 py-2 rounded-xl transition-all hover:bg-emerald-500/10 ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}
          >
            <span>{t('fastingIntelligence')}</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          <button onClick={() => setShowAddModal(true)} className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-500/20 active:scale-90 transition-all">+</button>
        </div>

        <button 
          onClick={() => setShowIntelligenceModal(true)}
          className={`w-full text-left p-6 rounded-3xl border transition-all active:scale-[0.98] relative overflow-hidden ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/20' : 'bg-white border-slate-100 shadow-sm'}`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full -mr-12 -mt-12"></div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500 mb-2 block">{t('metabolicLogic')}</span>
          <p className="text-xs text-slate-500 leading-relaxed font-medium">{session ? getIntelligenceInsight() : t('aiDailyInsight')}</p>
        </button>

        <div className="space-y-3 mt-6">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">{t('recentActivity')}</h4>
          {fastingLogs.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-8 font-medium italic">No fasting history yet.</p>
          ) : (
            fastingLogs.slice(0, 5).map(log => (
              <div key={log.id} className={`p-4 rounded-2xl border flex justify-between items-center transition-all hover:border-emerald-500/30 ${user.isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
                <div>
                  <div className={`font-mono font-black text-sm ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{log.duration}h</div>
                  <div className="text-[9px] text-slate-400 uppercase font-black tracking-widest">{log.type}</div>
                </div>
                <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{new Date(log.endTime).toLocaleDateString()}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Intelligence Modal */}
      {showIntelligenceModal && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowIntelligenceModal(false)} />
          <div className={`relative w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 border ${user.isDarkMode ? 'bg-slate-800 border-emerald-500/20 text-white' : 'bg-white border-slate-100 text-slate-900'}`}>
            <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner">🧬</div>
            <h3 className="text-2xl font-black mb-2 tracking-tight">{t('fastingIntelligence')}</h3>
            <p className="text-slate-500 text-xs mb-6 leading-relaxed font-medium">
              Our Metabolic Intelligence tracks your cellular state based on elapsed time since your last nutrient intake.
            </p>
            <div className="space-y-4 mb-8">
               <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-emerald-500/10 dark:border-emerald-500/10">
                  <div className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-500 mb-2">Current State</div>
                  <p className="text-sm font-bold leading-tight tracking-tight">{getIntelligenceInsight()}</p>
               </div>
            </div>
            <button onClick={() => setShowIntelligenceModal(false)} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition-all">
              {t('gotIt')}
            </button>
          </div>
        </div>
      )}

      {/* Manual Add Modal Placeholder */}
      {showAddModal && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowAddModal(false)} />
          <div className={`relative w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 ${user.isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}>
            <h3 className="text-2xl font-black mb-6">{t('addFast')}</h3>
            <div className="space-y-4">
              <p className="text-sm text-slate-400">Manual fasting logs are coming soon to this section.</p>
            </div>
            <button onClick={() => setShowAddModal(false)} className="w-full mt-8 py-4 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-2xl font-bold">
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fasting;