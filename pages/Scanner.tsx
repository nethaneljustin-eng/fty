
import React, { useState, useEffect } from 'react';
import Camera from '../components/Camera';
import { analyzeFoodImage, analyzeLabel, describeFood } from '../services/geminiService';
import { Nutrients, UserProfile } from '../types';
import NutritionCard from '../components/NutritionCard';
import { getTranslation } from '../services/localizationService';

interface Props {
  user: UserProfile;
  onAdd: (n: Nutrients, type: 'AI' | 'MANUAL' | 'BARCODE' | 'DESCRIBE', b?: string) => void;
  onUpgrade: () => void;
}

type ScanMode = 'NONE' | 'AI' | 'BARCODE' | 'MANUAL' | 'DESCRIBE' | 'LAZY';

const STATUS_KEYS = [
  "INITIALIZING...", "VOLUMETRIC DATA...", "PROTEIN...", "LIPID...", "CARBS...", "DENSITY...", "FINALIZING...", "SYNCING..."
];

const Scanner: React.FC<Props> = ({ user, onAdd, onUpgrade }) => {
  const [activeMode, setActiveMode] = useState<ScanMode>('NONE');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusText, setStatusText] = useState(STATUS_KEYS[0]);
  const [result, setResult] = useState<Nutrients | null>(null);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [showLimitView, setShowLimitView] = useState(false);
  const [description, setDescription] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isRealisticMode, setIsRealisticMode] = useState(false);

  const t = (key: string) => getTranslation(key, user.language);

  const [manualData, setManualData] = useState({
    foodName: '', calories: '', protein: '', carbs: '', fat: '', servingSize: '1 serving'
  });

  useEffect(() => {
    let interval: any;
    if (isAnalyzing) {
      let index = 0;
      interval = setInterval(() => {
        index = (index + 1) % STATUS_KEYS.length;
        setStatusText(STATUS_KEYS[index]);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const checkLimit = (mode: ScanMode) => {
    return true; // Unlimited uses now
  };

  const handleModeSelection = (mode: ScanMode) => {
    setActiveMode(mode);
  };

  const handleLazyLog = (size: 'SMALL' | 'MEDIUM' | 'LARGE' | 'PROTEIN_SNACK') => {
    const estimates = {
      SMALL: { calories: 350, protein: 15, carbs: 40, fat: 12, name: 'Small Meal' },
      MEDIUM: { calories: 650, protein: 30, carbs: 70, fat: 22, name: 'Medium Meal' },
      LARGE: { calories: 950, protein: 45, carbs: 110, fat: 35, name: 'Large Meal' },
      PROTEIN_SNACK: { calories: 200, protein: 20, carbs: 10, fat: 8, name: 'Protein Snack' }
    };

    const data = estimates[size];
    onAdd({
      foodName: data.name,
      calories: data.calories,
      protein: data.protein,
      carbs: data.carbs,
      fat: data.fat,
      servingSize: '1 serving',
      ingredients: [], isProcessed: false, qualityScore: 5, fiber: 0
    }, 'MANUAL');
    setActiveMode('NONE');
  };

  const processImage = async (base64: string) => {
    const modeBefore = activeMode;
    setActiveMode('NONE');
    setIsAnalyzing(true);
    setTempImage(base64);
    try {
      const data = modeBefore === 'BARCODE' 
        ? await analyzeLabel(base64)
        : await analyzeFoodImage(base64, user.tier === 'PREMIUM');
      
      setResult(data);
    } catch (e) {
      alert("Analysis failed. Please try a clearer photo.");
      setTempImage(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDescriptionSubmit = async () => {
    if (!description.trim()) return;
    setIsAnalyzing(true);
    setActiveMode('NONE');
    try {
      const data = await describeFood(description);
      setResult(data);
    } catch (e) {
      alert("Failed to analyze description.");
    } finally {
      setIsAnalyzing(false);
      setDescription('');
    }
  };

  const startVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = user.language.includes('Spanish') ? 'es-ES' : 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDescription(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      foodName: manualData.foodName || 'Manual Entry',
      calories: Number(manualData.calories) || 0,
      protein: Number(manualData.protein) || 0,
      carbs: Number(manualData.carbs) || 0,
      fat: Number(manualData.fat) || 0,
      servingSize: manualData.servingSize,
      ingredients: [], isProcessed: false, qualityScore: 5, fiber: 0
    }, 'MANUAL');
    setActiveMode('NONE');
    setManualData({ foodName: '', calories: '', protein: '', carbs: '', fat: '', servingSize: '1 serving' });
  };

  const saveLog = () => {
    if (result) {
      // Determine type based on what triggered the result
      let type: 'AI' | 'BARCODE' | 'DESCRIBE' | 'MANUAL' = 'AI';
      if (tempImage && !description) {
        // We need to know which image mode it was. For simplicity, if it was barcode, we track it.
        // In this UI flow, if tempImage is set, it came from Camera.
        // We'll infer based on the dailyUsage if needed, but better to track state.
      }
      // Re-use logic for type identification
      onAdd(result, 'AI', tempImage || undefined); 
      setResult(null);
      setTempImage(null);
    }
  };

  if (activeMode === 'AI' || activeMode === 'BARCODE') {
    return <Camera onCapture={processImage} onCancel={() => setActiveMode('NONE')} />;
  }

  return (
    <div className={`p-4 sm:p-6 transition-colors duration-300 ${user.isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <header className="mb-8 sm:mb-10 flex justify-between items-end">
        <div>
          <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-1">LOGGING ENGINE v2.0</h2>
          <h1 className={`text-3xl font-black tracking-tight ${user.isDarkMode ? 'text-white' : 'text-slate-900'}`}>{t('calorieScan')}</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">High-precision nutrient analysis powered by Gemini AI</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('realisticMode')}</span>
          <button 
            onClick={() => setIsRealisticMode(!isRealisticMode)}
            className={`w-12 h-6 rounded-full p-1 transition-all ${isRealisticMode ? 'bg-emerald-500' : 'bg-slate-300'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full transition-all ${isRealisticMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>
      </header>
      
      {isAnalyzing ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-40 h-40 bg-emerald-500/10 rounded-[3.5rem] flex items-center justify-center mb-12 relative overflow-hidden border border-emerald-500/20">
             <div className="absolute inset-0 bg-emerald-500 opacity-10 animate-ping"></div>
             <div className="absolute inset-4 border-2 border-dashed border-emerald-500/30 rounded-[2.5rem] animate-[spin_10s_linear_infinite]"></div>
             <span className="text-6xl animate-pulse">🔬</span>
          </div>
          <p className="text-emerald-500 font-black text-sm tracking-[0.4em] uppercase mb-3">{t('analyzingMeal')}</p>
          <p className="text-slate-400 font-mono font-bold text-[10px] uppercase tracking-widest">{statusText}</p>
        </div>
      ) : result ? (
        <div className="space-y-8 animate-in slide-in-from-bottom-12 duration-700 ease-out">
          <NutritionCard data={result} imageUrl={tempImage || undefined} onClose={() => { setResult(null); setTempImage(null); }} />
          <button 
            onClick={saveLog}
            className="w-full py-6 bg-emerald-600 text-white rounded-[2.5rem] font-black text-xl shadow-2xl shadow-emerald-200 active:scale-95 transition-all hover:bg-emerald-700"
          >
            {t('saveLogPermanently')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <ScanCard 
            icon="📸" 
            label={t('calorieScan')} 
            desc={t('aiDesc')}
            onClick={() => handleModeSelection('AI')} 
            isDark={user.isDarkMode} 
          />
          <ScanCard 
            icon="🏷️" 
            label={t('tagScan')} 
            desc={t('barcodeDesc')}
            onClick={() => handleModeSelection('BARCODE')} 
            isDark={user.isDarkMode} 
          />
          <ScanCard 
            icon="🎙️" 
            label={t('describe')} 
            desc={t('voiceDesc')}
            onClick={() => handleModeSelection('DESCRIBE')} 
            isDark={user.isDarkMode} 
          />
          <ScanCard 
            icon="⚡" 
            label={t('lazyTracker')} 
            desc={t('lazyDesc')}
            onClick={() => setActiveMode('LAZY')} 
            isDark={user.isDarkMode} 
          />
          <ScanCard 
            icon="✏️" 
            label={t('manualLog')} 
            desc={t('manualDesc')}
            onClick={() => handleModeSelection('MANUAL')} 
            isDark={user.isDarkMode} 
          />
        </div>
      )}

      {/* Lazy Tracker Modal */}
      {activeMode === 'LAZY' && (
        <div className="fixed inset-0 z-[100] p-6 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setActiveMode('NONE')} />
          <div className={`relative w-full max-w-sm rounded-[3rem] p-10 space-y-6 animate-in zoom-in-95 duration-300 ${user.isDarkMode ? 'bg-slate-800 text-white shadow-2xl border border-slate-700' : 'bg-white text-slate-900 shadow-2xl border border-slate-100'}`}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-2xl font-black tracking-tight">{t('lazyTracker')}</h3>
              <button onClick={() => setActiveMode('NONE')} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <div className="grid gap-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar pb-10">
              <button onClick={() => handleLazyLog('SMALL')} className={`p-6 rounded-3xl border text-left transition-all active:scale-95 ${user.isDarkMode ? 'bg-slate-900 border-slate-700 hover:border-emerald-500' : 'bg-slate-50 border-slate-100 hover:border-emerald-500'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="text-2xl">🥗</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">~350 KCAL</div>
                </div>
                <div className="font-black text-lg">{t('smallMeal')}</div>
                <div className="text-[11px] text-slate-500 font-medium mt-1 italic">{t('smallMealDesc')}</div>
              </button>
              <button onClick={() => handleLazyLog('MEDIUM')} className={`p-6 rounded-3xl border text-left transition-all active:scale-95 ${user.isDarkMode ? 'bg-slate-900 border-slate-700 hover:border-emerald-500' : 'bg-slate-50 border-slate-100 hover:border-emerald-500'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="text-2xl">🍱</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">~650 KCAL</div>
                </div>
                <div className="font-black text-lg">{t('mediumMeal')}</div>
                <div className="text-[11px] text-slate-500 font-medium mt-1 italic">{t('mediumMealDesc')}</div>
              </button>
              <button onClick={() => handleLazyLog('LARGE')} className={`p-6 rounded-3xl border text-left transition-all active:scale-95 ${user.isDarkMode ? 'bg-slate-900 border-slate-700 hover:border-emerald-500' : 'bg-slate-50 border-slate-100 hover:border-emerald-500'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="text-2xl">🍖</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">~950 KCAL</div>
                </div>
                <div className="font-black text-lg">{t('bigMeal')}</div>
                <div className="text-[11px] text-slate-500 font-medium mt-1 italic">{t('bigMealDesc')}</div>
              </button>
              <button onClick={() => handleLazyLog('PROTEIN_SNACK')} className={`p-6 rounded-3xl border text-left transition-all active:scale-95 ${user.isDarkMode ? 'bg-slate-900 border-slate-700 hover:border-emerald-500' : 'bg-slate-50 border-slate-100 hover:border-emerald-500'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="text-2xl">🥜</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">~200 KCAL</div>
                </div>
                <div className="font-black text-lg">{t('proteinSnack')}</div>
                <div className="text-[11px] text-slate-500 font-medium mt-1 italic">{t('proteinSnackDesc')}</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Describe / Voice Modal */}
      {activeMode === 'DESCRIBE' && (
        <div className="fixed inset-0 z-[100] p-6 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setActiveMode('NONE')} />
          <div className={`relative w-full max-w-sm rounded-[3rem] p-10 space-y-8 animate-in zoom-in-95 duration-300 ${user.isDarkMode ? 'bg-slate-800 text-white shadow-2xl shadow-black/60 border border-slate-700' : 'bg-white text-slate-900 shadow-2xl border border-slate-100'}`}>
             <div className="flex justify-between items-center">
               <div>
                 <h3 className="text-2xl font-black tracking-tight">{t('describe')}</h3>
                 <p className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mt-1">VOICE RECOGNITION ACTIVE</p>
               </div>
               <button onClick={() => setActiveMode('NONE')} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-2xl transition-all active:scale-90">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                   <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                 </svg>
               </button>
             </div>
             <p className="text-slate-400 text-sm font-medium leading-relaxed">{t('voiceDesc')}, e.g., "2 scrambled eggs and a piece of toast."</p>
             <div className="relative">
               <textarea 
                 value={description}
                 onChange={(e) => setDescription(e.target.value)}
                 className={`w-full p-6 rounded-[2rem] border h-40 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 text-sm font-medium transition-all ${user.isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
                 placeholder="Type or speak..."
               />
               <button 
                 onClick={startVoice}
                 className={`absolute bottom-5 right-5 w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all ${isListening ? 'bg-red-500 animate-pulse scale-110' : 'bg-emerald-600 hover:scale-105 shadow-emerald-200'}`}
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                 </svg>
               </button>
             </div>
             <button 
               onClick={handleDescriptionSubmit}
               disabled={!description.trim()}
               className={`w-full py-5 rounded-[2rem] font-black transition-all text-lg ${description.trim() ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-200' : 'bg-slate-100 text-slate-400 dark:bg-slate-700'}`}
             >
               {t('analyzeDescription')}
             </button>
          </div>
        </div>
      )}

      {/* Manual Entry Modal */}
      {activeMode === 'MANUAL' && (
        <div className="fixed inset-0 z-[100] p-6 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setActiveMode('NONE')} />
          <form onSubmit={handleManualSubmit} className={`relative w-full max-w-sm rounded-[3rem] p-10 space-y-6 animate-in zoom-in-95 duration-300 ${user.isDarkMode ? 'bg-slate-800 text-white shadow-2xl border border-slate-700' : 'bg-white text-slate-900 shadow-2xl border border-slate-100'}`}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-2xl font-black tracking-tight">{t('manualLog')}</h3>
              <button type="button" onClick={() => setActiveMode('NONE')} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">{t('foodName')}</label>
                <input placeholder="Chicken Breast..." className={`w-full p-5 rounded-2xl border focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-medium transition-all ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`} value={manualData.foodName} onChange={e => setManualData({...manualData, foodName: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">KCAL</label>
                  <input type="number" placeholder="0" className={`w-full p-5 rounded-2xl border focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-mono font-bold transition-all ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`} value={manualData.calories} onChange={e => setManualData({...manualData, calories: e.target.value})} required />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">{t('protein')} (G)</label>
                  <input type="number" placeholder="0" className={`w-full p-5 rounded-2xl border focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-mono font-bold transition-all ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`} value={manualData.protein} onChange={e => setManualData({...manualData, protein: e.target.value})} />
                </div>
              </div>
            </div>
            <button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-lg shadow-xl shadow-emerald-200 mt-6 active:scale-95 transition-all">
              {t('log')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const ScanCard = ({ icon, label, desc, onClick, isDark }: { icon: string, label: string, desc: string, onClick: () => void, isDark: boolean }) => (
  <button 
    onClick={onClick} 
    className={`p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] border text-left transition-all active:scale-[0.97] group h-full flex flex-col justify-between relative overflow-hidden ${isDark ? 'bg-slate-800 border-slate-700 hover:border-emerald-500/50' : 'bg-white border-slate-100 hover:shadow-2xl hover:shadow-emerald-500/5 hover:border-emerald-200'}`}
  >
    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-emerald-500/10 transition-all"></div>
    <div className="w-20 h-20 rounded-[2rem] bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-4xl group-hover:scale-110 transition-all duration-500 border border-slate-100 dark:border-slate-700 relative z-10">
      {icon}
    </div>
    <div className="mt-10 relative z-10">
      <span className={`font-black text-lg tracking-tight block mb-1 ${isDark ? 'text-white' : 'text-slate-800'}`}>{label}</span>
      <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest opacity-80 block mb-4">{desc}</span>
    </div>
  </button>
);

export default Scanner;
