import React, { useState } from 'react';
import { UserProfile, GoalMode } from '../types';
import { getTranslation } from '../services/localizationService';

interface Props {
  onComplete: (data: Partial<UserProfile>) => void;
}

const LANGUAGES = [
  { name: 'English', flag: '🇺🇸' },
  { name: 'Hindi', flag: '🇮🇳' },
  { name: 'Spanish', flag: '🇪🇸' },
  { name: 'French', flag: '🇫🇷' },
  { name: 'German', flag: '🇩🇪' },
  { name: 'Arabic', flag: '🇸🇦' },
  { name: 'Chinese', flag: '🇨🇳' },
  { name: 'Japanese', flag: '🇯🇵' },
  { name: 'Korean', flag: '🇰🇷' },
  { name: 'Portuguese', flag: '🇧🇷' },
  { name: 'Turkish', flag: '🇹🇷' },
  { name: 'Vietnamese', flag: '🇻🇳' },
  { name: 'Thai', flag: '🇹🇭' },
  { name: 'Russian', flag: '🇷🇺' },
  { name: 'Italian', flag: '🇮🇹' },
  { name: 'Indonesian', flag: '🇮🇩' },
];

const Onboarding: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState(0); 
  const [data, setData] = useState<Partial<UserProfile>>({
    name: '',
    age: 25,
    weight: 70,
    height: 175,
    gender: 'male',
    goalMode: 'MAINTAIN',
    trainingDays: 3,
    activityLevel: 'moderate',
    language: 'English' 
  });

  const [trackingHistory, setTrackingHistory] = useState('');
  const [rating, setRating] = useState(0);

  const t = (key: string) => getTranslation(key, data.language || 'English');

  const handleSelection = (field: string, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    setTimeout(() => {
      setStep(prev => prev + 1);
    }, 400);
  };

  const handleNumericInput = (field: string, value: string) => {
    const cleaned = value.replace(/^0+/, '');
    const numericValue = cleaned === '' ? 0 : Number(cleaned);
    setData(prev => ({ ...prev, [field]: numericValue }));
  };

  const goBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const renderWelcome = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-700">
      <div className="relative w-40 h-40 mb-8">
        <div className="absolute inset-0 bg-white dark:bg-slate-800 rounded-[3rem] flex items-center justify-center text-6xl shadow-2xl border border-emerald-500/20 overflow-hidden">
          🥗
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 shadow-[0_0_20px_#10b981] animate-[scan_2s_infinite]"></div>
          <div className="absolute inset-0 bg-emerald-500/5 backdrop-blur-[2px]"></div>
        </div>
      </div>

      <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tighter">MacroSnap AI</h1>
      <p className="text-emerald-500 mb-8 max-w-[240px] mx-auto text-[10px] font-black uppercase tracking-[0.3em]">
        Advanced Nutritional Engine
      </p>

      <div className="w-full max-w-sm space-y-6">
        <div className="bg-white dark:bg-slate-800/50 rounded-[2rem] p-6 shadow-sm border border-slate-100 dark:border-emerald-500/10 backdrop-blur-xl">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-5 text-center">{t('selectAppLanguage')}</label>
          <div className="grid grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.name}
                onClick={() => setData(prev => ({ ...prev, language: lang.name }))}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border transition-all duration-300 text-xs font-black uppercase tracking-widest ${
                  data.language === lang.name
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20 scale-[1.02]'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-transparent text-slate-400 hover:border-emerald-500/30'
                }`}
              >
                <span className="truncate">{lang.name}</span>
                <span className="text-base">{lang.flag}</span>
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={() => setStep(1)}
          className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest"
        >
          {t('initialize')}
        </button>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(16, 185, 129, 0.2); border-radius: 10px; }
      `}</style>
    </div>
  );

  const renderNameInput = () => (
    <div className="flex-1 flex flex-col p-8 animate-in slide-in-from-right-8 duration-400">
      <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-3 mt-12 text-center tracking-tight">{t('whatCallYou')}</h2>
      <p className="text-slate-400 mb-12 font-medium text-center leading-relaxed text-sm">Let's personalize your coaching experience.</p>
      
      <div className="mt-4">
        <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-3 ml-2">{t('identityTag')}</label>
        <div className="relative">
          <input 
            type="text" 
            value={data.name}
            onChange={(e) => setData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="..."
            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-emerald-500/20 rounded-[1.5rem] px-8 py-6 text-3xl font-black text-black dark:text-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 placeholder:text-slate-300 transition-all"
            autoFocus
          />
        </div>
      </div>

      <button 
        disabled={!data.name?.trim()}
        onClick={() => setStep(prev => prev + 1)}
        className={`w-full py-5 rounded-[2rem] font-black text-xl shadow-xl mt-12 transition-all uppercase tracking-widest ${
          !data.name?.trim() ? 'bg-slate-200 text-slate-400' : 'bg-emerald-600 text-white active:scale-95 shadow-emerald-500/20'
        }`}
      >
        {t('thatMe')}
      </button>
    </div>
  );

  const renderGender = () => (
    <div className="flex-1 flex flex-col p-8 animate-in slide-in-from-right-8 duration-400">
      <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-12 mt-12 tracking-tight">{t('iAm')}</h2>
      <div className="space-y-4">
        {[
          { id: 'male', label: t('male') },
          { id: 'female', label: t('female') },
          { id: 'other', label: t('otherGender') }
        ].map((g) => (
          <button
            key={g.id}
            onClick={() => handleSelection('gender', g.id)}
            className={`w-full p-7 rounded-[2rem] text-left font-black text-xl transition-all duration-300 border-2 ${
              data.gender === g.id 
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                : 'bg-slate-50 dark:bg-slate-800/50 border-transparent text-slate-600 dark:text-slate-400'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderActivity = () => (
    <div className="flex-1 flex flex-col p-8 animate-in slide-in-from-right-8 duration-400">
      <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-3 mt-12 text-center tracking-tight">{t('dailyActivity')}</h2>
      <div className="space-y-4 mt-10">
        {[
          { id: 'sedentary', title: t('sedentary'), desc: 'Mostly sitting' },
          { id: 'moderate', title: t('moderate'), desc: 'Active daily life' },
          { id: 'active', title: t('active'), desc: 'Consistent exercise' },
        ].map((act) => (
          <button
            key={act.id}
            onClick={() => handleSelection('activityLevel', act.id)}
            className={`w-full p-7 rounded-[2rem] text-left transition-all duration-300 border-2 ${
              data.activityLevel === act.id 
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                : 'bg-white dark:bg-slate-800/50 border-slate-100 dark:border-emerald-500/10 text-slate-600 dark:text-slate-400'
            }`}
          >
            <div className="font-black text-xl tracking-tight">{act.title}</div>
            <div className={`text-xs font-black uppercase tracking-widest mt-1 ${data.activityLevel === act.id ? 'text-emerald-200' : 'text-slate-400'}`}>{act.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderWorkoutFreq = () => (
    <div className="flex-1 flex flex-col p-8 animate-in slide-in-from-right-8 duration-400">
      <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-10 mt-12 text-center tracking-tight">{t('trainingFreq')}</h2>
      <div className="grid grid-cols-2 gap-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((days) => (
          <button
            key={days}
            onClick={() => handleSelection('trainingDays', days)}
            className={`w-full p-6 rounded-[1.5rem] text-center font-black text-xl transition-all duration-300 border-2 ${
              data.trainingDays === days 
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                : 'bg-slate-50 dark:bg-slate-800/50 border-transparent text-slate-600 dark:text-slate-400'
            }`}
          >
            {days} <span className="text-xs uppercase tracking-widest ml-1">{days === 1 ? 'Day' : 'Days'}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="flex-1 flex flex-col p-8 animate-in slide-in-from-right-8 duration-400">
      <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-3 mt-12 text-center tracking-tight">{t('calTrackingHistory')}</h2>
      <p className="text-slate-400 mb-10 text-center font-medium text-sm leading-relaxed">Knowing your past experience helps us set realistic goals.</p>
      <div className="space-y-4">
        {[
          { id: 'tried', label: t('historyTried') },
          { id: 'doing', label: t('historyDoing') },
          { id: 'never', label: t('historyNever') }
        ].map((hist) => (
          <button
            key={hist.id}
            onClick={() => { setTrackingHistory(hist.id); setTimeout(() => setStep(prev => prev + 1), 400); }}
            className={`w-full p-7 rounded-[2rem] text-left font-black text-xl transition-all duration-300 border-2 ${
              trackingHistory === hist.id 
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                : 'bg-slate-50 dark:bg-slate-800/50 border-transparent text-slate-600 dark:text-slate-400'
            }`}
          >
            {hist.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderStatsInput = () => (
    <div className="flex-1 flex flex-col p-8 animate-in slide-in-from-right-8 duration-400">
      <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-10 mt-12 text-center tracking-tight">{t('vitalStats')}</h2>
      <div className="space-y-8">
        <div>
          <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-3 ml-2">{t('age')}</label>
          <input 
            type="number" 
            value={data.age === 0 ? '' : data.age}
            onChange={(e) => handleNumericInput('age', e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-emerald-500/20 rounded-[1.5rem] px-8 py-5 text-2xl font-black text-black dark:text-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
          />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-3 ml-2">{t('height')} (cm)</label>
            <input 
              type="number" 
              value={data.height === 0 ? '' : data.height}
              onChange={(e) => handleNumericInput('height', e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-emerald-500/20 rounded-[1.5rem] px-8 py-5 text-2xl font-black text-black dark:text-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] block mb-3 ml-2">{t('weight')} (kg)</label>
            <input 
              type="number" 
              value={data.weight === 0 ? '' : data.weight}
              onChange={(e) => handleNumericInput('weight', e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-emerald-500/20 rounded-[1.5rem] px-8 py-5 text-2xl font-black text-black dark:text-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
            />
          </div>
        </div>
      </div>
      <button 
        disabled={!data.age || !data.weight || !data.height}
        onClick={() => setStep(prev => prev + 1)}
        className={`w-full py-5 rounded-[2rem] font-black text-xl shadow-xl mt-auto transition-all uppercase tracking-widest ${
          !data.age || !data.weight || !data.height ? 'bg-slate-200 text-slate-400' : 'bg-emerald-600 text-white active:scale-95 shadow-emerald-500/20'
        }`}
      >
        {t('continue')}
      </button>
    </div>
  );

  const renderSupport = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in zoom-in-95 duration-700">
      <div className="w-full h-80 flex items-center justify-center mb-10 overflow-visible relative">
        <svg viewBox="0 0 200 200" className="w-full h-full max-w-[280px] drop-shadow-2xl">
          <path d="M80 150 Q100 190 120 150" fill="#10b981">
            <animate attributeName="d" values="M80 150 Q100 190 120 150;M80 150 Q100 200 120 150;M80 150 Q100 190 120 150" dur="0.2s" repeatCount="indefinite" />
          </path>
          <path d="M85 150 Q100 175 115 150" fill="#34d399">
            <animate attributeName="d" values="M85 150 Q100 175 115 150;M85 150 Q100 185 115 150;M85 150 Q100 175 115 150" dur="0.15s" repeatCount="indefinite" />
          </path>
          <path d="M100 20 C60 100 60 140 60 150 L140 150 C140 140 140 100 100 20" fill="#f8fafc" stroke="#10b981" strokeWidth="1" />
          <path d="M100 20 C115 60 120 100 120 150 L100 150 Z" fill="#10b981" opacity="0.1" />
          <path d="M100 20 C85 50 115 50 100 20" fill="#10b981" />
          <path d="M60 120 L40 150 L60 150 Z" fill="#059669" stroke="#064e3b" strokeWidth="1" />
          <path d="M140 120 L160 150 L140 150 Z" fill="#059669" stroke="#064e3b" strokeWidth="1" />
          <circle cx="100" cy="85" r="15" fill="#064e3b" stroke="#10b981" strokeWidth="3" />
          <circle cx="100" cy="85" r="10" fill="#10b981" />
          <path d="M95 80 Q100 78 105 80" stroke="white" strokeWidth="1" fill="none" opacity="0.6" />
        </svg>
      </div>
      <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">{t('ready')}, {data.name}!</h2>
      <p className="text-slate-500 mb-12 max-w-[280px] leading-relaxed font-medium text-sm">
        {t('nutritionalProfileReady')}
      </p>
      <button 
        onClick={() => setStep(prev => prev + 1)}
        className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest"
      >
        {t('letGo')}
      </button>
    </div>
  );

  const renderRating = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
      <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-[2rem] flex items-center justify-center text-5xl mb-8 shadow-inner">⭐</div>
      <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tighter">{t('finalStep')}</h2>
      <p className="text-slate-500 mb-12 max-w-xs font-medium text-sm leading-relaxed">{t('onboardingFeedback')}</p>
      
      <div className="flex gap-5 mb-12">
        {[1, 2, 3, 4, 5].map(star => (
          <button 
            key={star} 
            onClick={() => setRating(star)}
            className={`text-4xl transition-all duration-300 transform active:scale-150 ${rating >= star ? 'grayscale-0 scale-125 opacity-100' : 'grayscale opacity-20 hover:opacity-40'}`}
          >
            ⭐
          </button>
        ))}
      </div>

      <div className="w-full space-y-5">
        <button 
          onClick={() => onComplete(data)}
          className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest"
        >
          {t('rateUs')}
        </button>
        <button 
          onClick={() => onComplete(data)}
          className="w-full py-3 text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] hover:text-emerald-500 transition-colors"
        >
          {t('maybeLater')}
        </button>
      </div>
    </div>
  );

  const steps = [
    renderWelcome(),
    renderNameInput(),
    renderGender(),
    renderActivity(),
    renderWorkoutFreq(),
    renderHistory(),
    renderStatsInput(),
    renderSupport(),
    renderRating()
  ];

  const totalSteps = steps.length - 2;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex flex-col relative transition-colors duration-300">
      {step > 0 && step < steps.length - 1 && (
        <button 
          onClick={goBack}
          className="absolute top-8 left-8 z-50 p-3 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-400 border border-transparent hover:border-emerald-500/30 transition-all active:scale-90"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {step > 0 && step < steps.length - 2 && (
        <div className="px-10 pt-12">
          <div className="h-1.5 bg-slate-100 dark:bg-slate-800 w-full rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-700 ease-out shadow-[0_0_10px_#10b981]" 
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      )}
      {steps[step]}
    </div>
  );
};

export default Onboarding;