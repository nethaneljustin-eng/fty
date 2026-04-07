import React, { useState } from 'react';
import { UserProfile, GoalMode, WeightLog } from '../types';
import { getTranslation } from '../services/localizationService';
import { calculateBodyGoal } from '../services/geminiService';

interface Props {
  user: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  weightLogs: WeightLog[];
  setWeightLogs: (w: WeightLog[]) => void;
  onUpgrade: () => void;
}

interface GoalInfo {
  id: GoalMode;
  label: string;
  icon: string;
  premium: boolean;
  desc: string;
  premiumBenefit: string;
}

const Profile: React.FC<Props> = ({ user, updateProfile, weightLogs, setWeightLogs, onUpgrade }) => {
  const [newWeight, setNewWeight] = useState('');
  const [showPremiumModal, setShowPremiumModal] = useState<GoalInfo | null>(null);
  const [activeGoalFeedback, setActiveGoalFeedback] = useState<GoalInfo | null>(null);
  const [isCalculatingGoal, setIsCalculatingGoal] = useState(false);
  const [goalResult, setGoalResult] = useState<string | null>(null);

  const t = (key: string) => getTranslation(key, user.language);

  const handleNumericUpdate = (field: string, value: string) => {
    const cleaned = value.replace(/^0+/, '');
    updateProfile({ [field]: Number(cleaned) });
  };

  const handleScanBodyGoal = async () => {
    setIsCalculatingGoal(true);
    try {
      const result = await calculateBodyGoal(user);
      setGoalResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCalculatingGoal(false);
    }
  };

  const addWeightLog = () => {
    const cleaned = newWeight.replace(/^0+/, '');
    const val = parseFloat(cleaned);
    if (isNaN(val)) return;
    const log: WeightLog = { date: new Date().toISOString(), value: val };
    setWeightLogs([...weightLogs, log]);
    updateProfile({ weight: val });
    setNewWeight('');
  };

  const goals: GoalInfo[] = [
    { 
      id: 'MAINTAIN', 
      label: t('MAINTAIN'), 
      icon: '⚖️', 
      premium: false,
      desc: 'Balanced calories for maintenance and steady energy.',
      premiumBenefit: ''
    },
    { 
      id: 'BULK_SLOW', 
      label: t('BULK_SLOW'), 
      icon: '💪', 
      premium: false,
      desc: 'Controlled surplus for muscle growth without excess fat.',
      premiumBenefit: ''
    },
    { 
      id: 'LEAN_FOR_EVENT', 
      label: t('LEAN_FOR_EVENT'), 
      icon: '🔥', 
      premium: false,
      desc: 'Calorie deficit aimed at maximizing fat loss.',
      premiumBenefit: ''
    },
    { 
      id: 'EXAM_MODE', 
      label: t('EXAM_MODE'), 
      icon: '📚', 
      premium: true,
      desc: 'High brain-energy focus for low activity stress periods.',
      premiumBenefit: 'Dynamic macro shifts prioritize brain glucose stability during study blocks.'
    },
    { 
      id: 'TRAVELLING', 
      label: t('TRAVELLING'), 
      icon: '✈️', 
      premium: true,
      desc: 'Flexible targets for travel stress and irregular meals.',
      premiumBenefit: 'AI adjusts caloric drift based on timezone shifts and detected movement.'
    }
  ];

  const handleGoalClick = (goal: GoalInfo) => {
    if (user.tier === 'FREE' && goal.premium) {
      setShowPremiumModal(goal);
      return;
    }
    updateProfile({ goalMode: goal.id });
    setActiveGoalFeedback(goal);
  };

  return (
    <div className={`p-4 sm:p-6 space-y-8 transition-colors duration-300 ${user.isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <section className="bg-emerald-600 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 text-white shadow-2xl shadow-emerald-500/20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-white/20 transition-all duration-700"></div>
        <div className="flex justify-between items-center mb-8 relative z-10">
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-100 mb-1 opacity-80">{t('currentPlan')}</h2>
            <h3 className="text-2xl font-black tracking-tight">{t(user.goalMode)}</h3>
          </div>
          <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20">
            <span className="text-[10px] font-black uppercase tracking-widest">
              {user.tier}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
          <TargetItem label={t('kcal')} value={user.dailyCalorieTarget} unit="kcal" />
          <TargetItem label={t('pro')} value={user.macroTargets.protein} unit="g" />
          <TargetItem label={t('carb')} value={user.macroTargets.carbs} unit="g" />
          <TargetItem label={t('fat')} value={user.macroTargets.fat} unit="g" />
        </div>
      </section>

      <section className={`rounded-[2rem] p-8 border shadow-sm space-y-6 transition-all ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/10 backdrop-blur-xl' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-1 h-6 bg-emerald-500 rounded-full"></div>
          <h2 className={`text-xl font-black tracking-tight uppercase ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t('yourStats')}</h2>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-2 ml-2">{t('age')}</label>
            <input 
              type="number"
              value={user.age === 0 ? '' : user.age}
              onChange={e => handleNumericUpdate('age', e.target.value)}
              className={`w-full border-2 rounded-2xl px-5 py-3 text-lg font-black focus:outline-none transition-all ${user.isDarkMode ? 'bg-slate-900 border-transparent text-white focus:border-emerald-500/50' : 'bg-slate-50 border-transparent text-slate-900 focus:border-emerald-500/50'}`}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-2 ml-2">{t('bodyFat')} (%)</label>
            <input 
              type="number"
              value={user.bodyFat === 0 ? '' : user.bodyFat}
              onChange={e => handleNumericUpdate('bodyFat', e.target.value)}
              className={`w-full border-2 rounded-2xl px-5 py-3 text-lg font-black focus:outline-none transition-all ${user.isDarkMode ? 'bg-slate-900 border-transparent text-white focus:border-emerald-500/50' : 'bg-slate-50 border-transparent text-slate-900 focus:border-emerald-500/50'}`}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-2 ml-2">{t('sex')}</label>
            <div className="relative">
              <select 
                value={user.gender}
                onChange={e => updateProfile({ gender: e.target.value as any })}
                className={`w-full border-2 rounded-2xl px-5 py-3 text-lg font-black focus:outline-none appearance-none transition-all ${user.isDarkMode ? 'bg-slate-900 border-transparent text-white focus:border-emerald-500/50' : 'bg-slate-50 border-transparent text-slate-900 focus:border-emerald-500/50'}`}
              >
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
                <option value="other">{t('otherGender')}</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
          <div className="col-span-2">
            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-2 ml-2">{t('height')} (cm)</label>
            <input 
              type="number"
              value={user.height === 0 ? '' : user.height}
              onChange={e => handleNumericUpdate('height', e.target.value)}
              className={`w-full border-2 rounded-2xl px-5 py-3 text-lg font-black focus:outline-none transition-all ${user.isDarkMode ? 'bg-slate-900 border-transparent text-white focus:border-emerald-500/50' : 'bg-slate-50 border-transparent text-slate-900 focus:border-emerald-500/50'}`}
            />
          </div>
          <div className="col-span-2">
            <button 
              onClick={handleScanBodyGoal}
              disabled={isCalculatingGoal}
              className={`w-full py-5 rounded-2xl font-black text-lg transition-all shadow-xl uppercase tracking-widest flex items-center justify-center gap-3 ${isCalculatingGoal ? 'bg-slate-200 text-slate-400' : 'bg-emerald-600 text-white shadow-emerald-500/20 active:scale-95'}`}
            >
              {isCalculatingGoal ? (
                <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              ) : '✨'} {t('scanBodyGoal')}
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="flex justify-between items-end mb-6 px-2">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 bg-emerald-500 rounded-full"></div>
            <h2 className={`text-xl font-black tracking-tight uppercase ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t('chooseGoal')}</h2>
          </div>
          {user.tier === 'FREE' && (
            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-[0.2em] bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-full border border-emerald-500/20">{t('proAvailable')}</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {goals.map(g => (
            <button 
              key={g.id}
              onClick={() => handleGoalClick(g)}
              className={`p-6 rounded-[2rem] border-2 text-left transition-all relative group shadow-sm ${
                user.goalMode === g.id 
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl shadow-emerald-500/20 scale-[1.02]' 
                  : user.isDarkMode ? 'bg-slate-800/50 border-transparent text-slate-400 hover:border-emerald-500/30' : 'bg-white border-transparent text-slate-600 hover:border-emerald-500/30'
              }`}
            >
              {g.premium && user.tier === 'FREE' && (
                <div className="absolute top-4 right-4 text-xs opacity-60">🔒</div>
              )}
              <div className="text-3xl mb-3 transform group-hover:scale-110 transition-transform duration-300">{g.icon}</div>
              <div className="font-black text-xs uppercase tracking-[0.15em] leading-tight">{g.label}</div>
            </button>
          ))}
        </div>
      </section>

      <section className={`rounded-[2rem] p-8 border shadow-sm transition-all ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/10 backdrop-blur-xl' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-6 bg-emerald-500 rounded-full"></div>
          <h2 className={`text-xl font-black tracking-tight uppercase ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t('weightTracking')}</h2>
        </div>
        <div className="flex gap-3">
          <input 
            type="number" 
            value={newWeight}
            onChange={e => setNewWeight(e.target.value.replace(/^0+/, ''))}
            placeholder="e.g. 78.5"
            className={`flex-1 border-2 rounded-2xl px-5 py-4 focus:outline-none transition-all font-black text-lg ${user.isDarkMode ? 'bg-slate-900 border-transparent text-white focus:border-emerald-500/50' : 'bg-slate-50 border-transparent text-slate-900 focus:border-emerald-500/50'}`}
          />
          <button 
            onClick={addWeightLog}
            className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-lg active:scale-95 transition-all shadow-xl shadow-emerald-500/20 uppercase tracking-widest"
          >
            {t('log')}
          </button>
        </div>
        
        <div className="mt-8 space-y-3">
           {weightLogs.length === 0 ? (
             <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
               <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{t('noLogsYet')}</p>
             </div>
           ) : (
             weightLogs.slice(-3).reverse().map((log, i) => (
               <div key={i} className={`flex justify-between items-center p-5 rounded-2xl border-2 transition-all ${user.isDarkMode ? 'bg-slate-900/50 border-transparent' : 'bg-slate-50 border-transparent'}`}>
                 <div className="flex flex-col">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{new Date(log.date).toLocaleDateString()}</span>
                   <span className={`font-black text-lg tracking-tight ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>{log.value} <span className="text-xs font-black text-emerald-500 uppercase ml-0.5">kg</span></span>
                 </div>
                 <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                 </div>
               </div>
             ))
           )}
        </div>
      </section>

      {/* Premium Modal Teaser */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowPremiumModal(null)} />
          <div className={`relative w-full max-w-sm rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-emerald-500/20 ${user.isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}>
            <div className="text-6xl mb-6 transform hover:scale-110 transition-transform duration-300">{showPremiumModal.icon}</div>
            <h3 className="text-3xl font-black mb-3 tracking-tight">{showPremiumModal.label}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed font-medium">{showPremiumModal.desc}</p>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-[2rem] p-6 mb-10 border border-emerald-100 dark:border-emerald-800/50 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full -mr-10 -mt-10"></div>
               <div className="text-emerald-600 dark:text-emerald-400 font-black text-[10px] uppercase tracking-[0.2em] mb-2">Premium Intelligence</div>
               <p className="text-emerald-900 dark:text-emerald-100 text-sm font-black leading-tight tracking-tight">{showPremiumModal.premiumBenefit}</p>
            </div>
            <button 
              onClick={() => { setShowPremiumModal(null); onUpgrade(); }}
              className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest"
            >
              {t('unlockPremiumGoals')}
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Feedback */}
      {activeGoalFeedback && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setActiveGoalFeedback(null)} />
          <div className={`relative w-full max-w-sm rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300 text-center border border-emerald-500/20 ${user.isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}>
             <div className="text-6xl mb-6 transform hover:scale-110 transition-transform duration-300">{activeGoalFeedback.icon}</div>
             <h3 className="text-3xl font-black mb-3 tracking-tight">{t('goalUpdated')}</h3>
             <p className="text-slate-500 dark:text-slate-400 text-sm mb-10 leading-relaxed font-medium">Your nutritional targets have been adjusted for {activeGoalFeedback.label}.</p>
             <button 
               onClick={() => setActiveGoalFeedback(null)}
               className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest"
             >
               {t('gotIt')}
             </button>
          </div>
        </div>
      )}
      {/* Goal Result Modal */}
      {goalResult && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setGoalResult(null)} />
          <div className={`relative w-full max-w-lg rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-emerald-500/20 max-h-[80vh] flex flex-col ${user.isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}>
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-black tracking-tight">{t('bodyGoalResult')}</h3>
               <button onClick={() => setGoalResult(null)} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                   <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                 </svg>
               </button>
             </div>
             <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
               <div className="prose prose-sm dark:prose-invert max-w-none">
                 {goalResult.split('\n').map((line, i) => (
                   <p key={i} className="mb-4 text-sm leading-relaxed font-medium">{line}</p>
                 ))}
               </div>
             </div>
             <button 
               onClick={() => setGoalResult(null)}
               className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest mt-8"
             >
               {t('gotIt')}
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

const TargetItem = ({ label, value, unit }: { label: string, value: number, unit: string }) => (
  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center border border-white/10 group hover:bg-white/20 transition-all duration-300">
    <div className="text-[9px] font-black uppercase text-emerald-100 mb-1 tracking-[0.2em] opacity-80">{label}</div>
    <div className="flex items-baseline justify-center gap-0.5">
      <span className="text-lg font-black tracking-tighter">{value}</span>
      <span className="text-[8px] font-black text-emerald-200 uppercase ml-0.5">{unit}</span>
    </div>
  </div>
);

export default Profile;