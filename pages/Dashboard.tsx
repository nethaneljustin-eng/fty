
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { UserProfile, ScanRecord, WorkoutRecord } from '../types';
import { getTranslation } from '../services/localizationService';
import { getDailyFeedback } from '../services/geminiService';

interface Props {
  user: UserProfile;
  history: ScanRecord[];
  onSettings: () => void;
  today: string;
}

const Dashboard: React.FC<Props> = ({ user, history, onSettings, today }) => {
  const [selectedDate, setSelectedDate] = useState(today);
  const [dailyFeedback, setDailyFeedback] = useState<string[]>([]);
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastTodayRef = useRef(today);

  useEffect(() => {
    if (today !== lastTodayRef.current) {
      // If user was looking at "today", follow the day change
      if (selectedDate === lastTodayRef.current) {
        setSelectedDate(today);
      }
      lastTodayRef.current = today;
    }
  }, [today, selectedDate]);

  const t = (key: string) => getTranslation(key, user.language);

  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = -14; i <= 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }, []);

  const headerDate = useMemo(() => {
    const d = new Date(selectedDate);
    return d.toLocaleDateString(user.language.includes('Spanish') ? 'es-ES' : 'en-US', { month: 'long', year: 'numeric' });
  }, [selectedDate, user.language]);

  useEffect(() => {
    if (scrollRef.current) {
      const todayEl = scrollRef.current.querySelector('[data-today="true"]');
      if (todayEl) {
        todayEl.scrollIntoView({ behavior: 'smooth', inline: 'center' });
      }
    }
  }, []);

  useEffect(() => {
    const fetchFeedback = async () => {
      if (selectedDate !== new Date().toDateString()) return;
      setIsFeedbackLoading(true);
      try {
        const feedback = await getDailyFeedback(user, history);
        setDailyFeedback(feedback);
      } catch (e) {
        console.error(e);
      } finally {
        setIsFeedbackLoading(false);
      }
    };
    fetchFeedback();
  }, [selectedDate, user, history]);

  const todaysLogs = history.filter(h => new Date(h.timestamp).toDateString() === selectedDate);
  const todaysWorkouts = (user.workouts || []).filter(w => new Date(w.timestamp).toDateString() === selectedDate);
  
  const consumed = useMemo(() => {
    return todaysLogs.reduce((acc, curr) => ({
      calories: acc.calories + curr.calories,
      protein: acc.protein + curr.protein,
      carbs: acc.carbs + curr.carbs,
      fat: acc.fat + curr.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [todaysLogs]);

  const burned = useMemo(() => {
    return todaysWorkouts.reduce((acc, curr) => acc + curr.caloriesBurned, 0);
  }, [todaysWorkouts]);

  const remaining = Math.max(0, user.dailyCalorieTarget - consumed.calories + burned);
  const progressPercent = (consumed.calories / (user.dailyCalorieTarget + burned)) * 100;

  // Progress Prediction Logic
  const weightDiff = user.weight - user.targetWeight;
  const estimatedWeeks = Math.abs(Math.round(weightDiff / 0.5)); // Assuming 0.5kg per week

  return (
    <div className={`flex flex-col transition-colors duration-300 ${user.isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <div className={`border-b pt-8 pb-6 transition-colors duration-300 ${user.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className="px-6 mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-1">{headerDate}</h2>
            <h1 className={`text-2xl font-black tracking-tight ${user.isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {t('hi')}, {user.name || 'Champion'}
            </h1>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-1 bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full border border-orange-500/20">
              <span className="text-xs font-black">🔥 {user.streaks?.tracking || 0}</span>
            </div>
            <button 
              onClick={onSettings}
              className={`p-3 rounded-2xl transition-all active:scale-95 ${user.isDarkMode ? 'bg-slate-800 text-slate-300 border border-slate-700' : 'bg-slate-50 text-slate-500 border border-slate-100'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto no-scrollbar scroll-smooth" ref={scrollRef}>
          <div className="flex px-6 gap-3">
            {calendarDays.map((date, i) => {
              const isSelected = date.toDateString() === selectedDate;
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <button
                  key={i}
                  data-today={isToday}
                  onClick={() => setSelectedDate(date.toDateString())}
                  className={`flex flex-col items-center min-w-[60px] py-4 rounded-2xl transition-all duration-300 border ${
                    isSelected 
                      ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-200 border-emerald-500' 
                      : user.isDarkMode 
                        ? 'text-slate-500 bg-slate-800 border-slate-700 hover:border-emerald-500/50' 
                        : 'text-slate-400 bg-white border-slate-100 hover:border-emerald-200'
                  }`}
                >
                  <span className="text-[9px] font-black uppercase mb-1 tracking-wider">
                    {date.toLocaleDateString(user.language.includes('Spanish') ? 'es-ES' : 'en-US', { weekday: 'short' })}
                  </span>
                  <span className="text-lg font-mono font-bold">{date.getDate()}</span>
                  {isToday && !isSelected && <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1"></div>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-8 flex-1">
        {/* Progress Prediction Card */}
        <div className={`p-6 rounded-[2.5rem] border flex items-center gap-4 transition-all ${user.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-2xl">🔮</div>
          <div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{t('progressPrediction')}</div>
            <div className={`text-sm font-bold ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              {t('reachGoalIn')} <span className="text-emerald-500">{estimatedWeeks} {t('weeks')}</span>
            </div>
          </div>
        </div>

        <div className={`relative rounded-[2.5rem] sm:rounded-[3rem] p-6 sm:p-10 shadow-2xl border transition-all overflow-hidden ${user.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
          
          <div className="flex justify-between items-start mb-8 sm:mb-10 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-emerald-500 font-black uppercase text-[10px] tracking-[0.3em]">{t(user.goalMode)}</span>
              </div>
              <div className={`text-5xl sm:text-7xl font-mono font-bold tracking-tighter leading-none transition-colors ${user.isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {remaining}
              </div>
              <div className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-4">{t('caloriesLeft')}</div>
              
              <div className="flex gap-6 sm:gap-8 mt-8 sm:mt-10">
                <div>
                  <div className={`text-lg sm:text-xl font-mono font-bold transition-colors ${user.isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{consumed.calories}</div>
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{t('eaten')}</div>
                </div>
                <div className={`w-px h-10 transition-colors ${user.isDarkMode ? 'bg-slate-700' : 'bg-slate-100'}`}></div>
                <div>
                  <div className={`text-lg sm:text-xl font-mono font-bold transition-colors ${user.isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{user.dailyCalorieTarget}</div>
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{t('goal')}</div>
                </div>
              </div>
            </div>

            {/* HIGH-FIDELITY TOON GORILLA MASCOT - Integrated better */}
            <div className="absolute top-[-20px] right-[-40px] sm:top-[-40px] sm:right-[-30px] w-48 h-48 sm:w-72 sm:h-72 pointer-events-none opacity-10 sm:opacity-20 lg:opacity-100">
              <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_20px_30px_rgba(0,0,0,0.2)]">
                <defs>
                  <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#10b981', stopOpacity: 0.8 }} />
                    <stop offset="100%" style={{ stopColor: '#064e3b', stopOpacity: 0.8 }} />
                  </linearGradient>
                </defs>
                <circle cx="100" cy="130" r="62" fill="#10b981" opacity="0.05" />
                <path d="M40 130 Q40 60 100 60 Q160 60 160 130 Q160 190 100 190 Q40 190 40 130" fill="url(#bodyGrad)" stroke="#10b981" strokeWidth="1" />
                <path d="M65 80 Q65 35 100 35 Q135 35 135 80 Q135 105 100 105 Q65 105 65 80" fill="#064e3b" opacity="0.4" />
              </svg>
            </div>
          </div>
          
          <div className={`h-4 rounded-full overflow-hidden border p-1 transition-colors ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
            <div 
              className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(16,185,129,0.5)]" 
              style={{ width: `${Math.min(100, progressPercent)}%` }}
            />
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4 mt-8 sm:mt-10">
            <MacroPill label={t('protein')} current={consumed.protein} target={user.macroTargets.protein} color="emerald" isDark={user.isDarkMode} />
            <MacroPill label={t('carbs')} current={consumed.carbs} target={user.macroTargets.carbs} color="emerald" isDark={user.isDarkMode} />
            <MacroPill label={t('fat')} current={consumed.fat} target={user.macroTargets.fat} color="emerald" isDark={user.isDarkMode} />
          </div>
        </div>

        {/* Daily Feedback Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 ml-2">
            <div className="w-1 h-4 bg-emerald-500 rounded-full"></div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">{t('dailyFeedback')}</h3>
          </div>
          <div className={`p-6 rounded-[2.5rem] border space-y-3 ${user.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
            {isFeedbackLoading ? (
              <div className="flex items-center gap-3 animate-pulse">
                <div className="w-4 h-4 bg-slate-200 rounded-full"></div>
                <div className="h-3 w-48 bg-slate-200 rounded-full"></div>
              </div>
            ) : dailyFeedback.length > 0 ? (
              dailyFeedback.map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-emerald-500">✨</span>
                  <span className={`text-xs font-bold ${user.isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{f}</span>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-400 font-bold italic">{t('logMoreForFeedback')}</div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">{t('todaysLogs')}</h3>
            <div className="flex gap-2">
              <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">{todaysLogs.length} {t('items')}</span>
              {todaysWorkouts.length > 0 && (
                <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">{todaysWorkouts.length} {t('workouts')}</span>
              )}
            </div>
          </div>
          
          {todaysLogs.length === 0 && todaysWorkouts.length === 0 ? (
            <div className={`py-20 text-center rounded-[3rem] border border-dashed transition-colors ${user.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
               <div className="text-4xl mb-4 animate-float">🥗</div>
               <span className="text-slate-400 font-bold text-sm tracking-tight">{t('nothingLogged')}</span>
            </div>
          ) : (
            <div className="grid gap-4">
              {todaysWorkouts.map(w => (
                <div key={w.id} className={`p-6 rounded-[2.5rem] border flex items-center justify-between shadow-sm transition-all group ${user.isDarkMode ? 'bg-slate-800 border-slate-700 hover:border-blue-500/50' : 'bg-white border-slate-100 hover:shadow-xl hover:shadow-blue-500/5'}`}>
                  <div className="flex items-center gap-5">
                    <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl border transition-all group-hover:scale-110 ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-blue-50 border-blue-100'}`}>
                      🏋️
                    </div>
                    <div>
                      <div className={`font-black text-lg tracking-tight transition-colors ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{w.type}</div>
                      <div className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest mt-1">
                        <span className="text-blue-500">{w.caloriesBurned} KCAL BURNED</span> • {w.duration} MIN • {w.intensity}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {todaysLogs.map(log => (
                <div key={log.id} className={`p-6 rounded-[2.5rem] border flex items-center justify-between shadow-sm transition-all group ${user.isDarkMode ? 'bg-slate-800 border-slate-700 hover:border-emerald-500/50' : 'bg-white border-slate-100 hover:shadow-xl hover:shadow-emerald-500/5'}`}>
                  <div className="flex items-center gap-5">
                    <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl border transition-all group-hover:scale-110 ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                      {log.type === 'AI' ? '📸' : log.type === 'BARCODE' ? '🏷️' : log.type === 'DESCRIBE' ? '🎙️' : '✏️'}
                    </div>
                    <div>
                      <div className={`font-black text-lg tracking-tight transition-colors ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{log.foodName}</div>
                      <div className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest mt-1">
                        <span className="text-emerald-500">{log.calories} KCAL</span> • {log.protein}G P • {log.carbs}G C • {log.fat}G F
                      </div>
                    </div>
                  </div>
                  <div className={`p-3 rounded-2xl transition-all group-hover:bg-emerald-500 group-hover:text-white ${user.isDarkMode ? 'bg-slate-700 text-slate-500' : 'bg-slate-50 text-slate-300'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

const MacroPill = ({ label, current, target, color, isDark }: { label: string, current: number, target: number, color: string, isDark: boolean }) => {
  const percent = Math.min(100, (current / (target || 1)) * 100);
  return (
    <div className={`p-5 rounded-[2rem] border transition-all ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
      <div className="text-[8px] font-black uppercase text-slate-400 mb-2 tracking-[0.2em]">{label}</div>
      <div className="flex items-baseline gap-1 mb-3">
        <span className={`text-lg font-mono font-bold transition-colors ${isDark ? 'text-white' : 'text-slate-900'}`}>{current}</span>
        <span className="text-[10px] text-slate-400 font-bold">/ {target}G</span>
      </div>
      <div className={`h-1.5 rounded-full overflow-hidden transition-colors ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
        <div className="h-full bg-emerald-500 transition-all duration-1000 shadow-[0_0_8px_rgba(16,185,129,0.3)]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default Dashboard;
