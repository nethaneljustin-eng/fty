
import React, { useState, useEffect } from 'react';
import { AppPath, UserProfile, ScanRecord, WeightLog, FastingSession, Nutrients, FastingLog } from './types';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import Fasting from './pages/Fasting';
import Coach from './pages/Coach';
import Profile from './pages/Profile';
import Upgrade from './pages/Upgrade';
import Onboarding from './pages/Onboarding';
import Settings from './pages/Settings';
import SupportWidget from './components/SupportWidget';
import { getTranslation } from './services/localizationService';

export const calculateUserTargets = (user: Partial<UserProfile>) => {
  const weight = user.weight || 80;
  const height = user.height || 175;
  const age = user.age || 30;
  const gender = user.gender || 'male';
  const activityLevel = user.activityLevel || 'moderate';
  const goalMode = user.goalMode || 'MAINTAIN';
  
  // Mifflin-St Jeor Equation
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  if (gender === 'male') bmr += 5;
  else if (gender === 'female') bmr -= 161;
  else bmr -= 78;
  
  // Standard activity multipliers (increased for better accuracy)
  const multipliers = { 
    sedentary: 1.2,
    moderate: 1.5,
    active: 1.75
  };
  
  let tdee = bmr * (multipliers[activityLevel as keyof typeof multipliers] || 1.4);

  let dailyCalorieTarget = Math.round(tdee);
  if (goalMode === 'LEAN_FOR_EVENT') dailyCalorieTarget -= 500; 
  if (goalMode === 'BULK_SLOW') dailyCalorieTarget += 300;      

  const floor = gender === 'male' ? 1600 : 1300;
  dailyCalorieTarget = Math.max(floor, dailyCalorieTarget);

  // Protein: 1g per lb of body weight (~2.2g per kg) for men, ~0.9g per lb (~2.0g per kg) for women
  const proteinMultiplier = gender === 'male' ? 2.2 : 2.0;
  const protein = Math.round(weight * proteinMultiplier);
  
  // Fat: ~0.4g per lb (~0.9g per kg)
  const fat = Math.round(weight * 0.9);
  
  const proteinCals = protein * 4;
  const fatCals = fat * 9;
  const carbs = Math.round(Math.max(50, (dailyCalorieTarget - proteinCals - fatCals) / 4));

  return { dailyCalorieTarget, macroTargets: { protein, carbs, fat } };
};

const INITIAL_USER: UserProfile = {
  name: '',
  age: 25,
  weight: 80,
  targetWeight: 75,
  height: 180,
  gender: 'male',
  activityLevel: 'moderate',
  trainingDays: 3,
  bodyFat: 20,
  onboarded: false,
  tier: 'FREE',
  goalMode: 'MAINTAIN',
  dailyCalorieTarget: 2500,
  macroTargets: { protein: 175, carbs: 300, fat: 65 },
  isMetric: true,
  isDarkMode: false,
  language: 'English',
  dailyUsage: {
    date: new Date().toDateString(),
    aiScans: 0,
    barcodeScans: 0
  },
  streaks: {
    tracking: 0,
    calories: 0,
    protein: 0,
    lastUpdate: new Date().toDateString()
  },
  workouts: [],
  hasSeenNotificationPrompt: false,
  notificationsEnabled: false
};

const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<AppPath>(AppPath.DASHBOARD);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [fastingLogs, setFastingLogs] = useState<FastingLog[]>([]);
  const [fasting, setFasting] = useState<FastingSession | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [today, setToday] = useState(new Date().toDateString());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().toDateString();
      if (now !== today) {
        setToday(now);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [today]);

  useEffect(() => {
    if (!isReady) return;
    if (user.dailyUsage.date !== today) {
      setUser(prev => ({
        ...prev,
        dailyUsage: {
          date: today,
          aiScans: 0,
          barcodeScans: 0
        }
      }));
    }
  }, [today, isReady, user.dailyUsage.date]);
  
  useEffect(() => {
    const loadData = () => {
      const savedUser = localStorage.getItem('snap_user');
      const savedHistory = localStorage.getItem('snap_history');
      const savedWeight = localStorage.getItem('snap_weight');
      const savedFast = localStorage.getItem('snap_fast');
      const savedFastLogs = localStorage.getItem('snap_fast_logs');
      
      let userData = savedUser ? JSON.parse(savedUser) : INITIAL_USER;
      
      // Ensure new fields are present for existing users
      if (!userData.workouts) userData.workouts = [];
      if (!userData.streaks) userData.streaks = INITIAL_USER.streaks;
      if (userData.bodyFat === undefined) userData.bodyFat = 20;
      if (userData.hasSeenNotificationPrompt === undefined) userData.hasSeenNotificationPrompt = false;
      if (userData.notificationsEnabled === undefined) userData.notificationsEnabled = false;
      
      const today = new Date().toDateString();
      if (!userData.dailyUsage || userData.dailyUsage.date !== today) {
        userData.dailyUsage = {
          date: today,
          aiScans: 0,
          barcodeScans: 0
        };
      }

      if (userData.language && userData.language.includes(' ')) {
        userData.language = userData.language.split(' ')[0];
      }

      setUser(userData);
      if (userData.onboarded) {
        setCurrentPath(AppPath.DASHBOARD);
      } else {
        setCurrentPath(AppPath.ONBOARDING);
      }
      
      if (savedHistory) setHistory(JSON.parse(savedHistory));
      if (savedWeight) setWeightLogs(JSON.parse(savedWeight));
      if (savedFast && savedFast !== "null") setFasting(JSON.parse(savedFast));
      if (savedFastLogs) setFastingLogs(JSON.parse(savedFastLogs));
      
      setIsReady(true);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!isReady) return;
    localStorage.setItem('snap_user', JSON.stringify(user));
    localStorage.setItem('snap_history', JSON.stringify(history));
    localStorage.setItem('snap_weight', JSON.stringify(weightLogs));
    localStorage.setItem('snap_fast', JSON.stringify(fasting));
    localStorage.setItem('snap_fast_logs', JSON.stringify(fastingLogs));

    if (user.isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#0f172a';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc';
    }
  }, [user, history, weightLogs, fasting, fastingLogs, isReady]);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUser(prev => {
      const newUser = { ...prev, ...updates };
      const targets = calculateUserTargets(newUser);
      return { ...newUser, ...targets };
    });
  };

  const t = (key: string) => getTranslation(key, user.language);

  const addScan = (nutrients: Nutrients, type: 'AI' | 'MANUAL' | 'BARCODE' | 'DESCRIBE', base64?: string) => {
    const now = Date.now();
    const todayStr = new Date(now).toDateString();
    
    const newRecord: ScanRecord = {
      ...nutrients,
      id: now.toString(),
      timestamp: now,
      imageUrl: base64,
      type
    };

    setHistory(prev => [newRecord, ...prev]);

    // Update streaks
    setUser(prev => {
      const lastUpdate = prev.streaks?.lastUpdate;
      let newTracking = prev.streaks?.tracking || 0;

      if (lastUpdate !== todayStr) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        if (lastUpdate === yesterdayStr) {
          newTracking += 1;
        } else {
          newTracking = 1;
        }
      }

      return {
        ...prev,
        streaks: {
          ...prev.streaks,
          tracking: newTracking,
          lastUpdate: todayStr
        }
      };
    });
  };

  const handleReset = () => {
    localStorage.clear();
    setUser(INITIAL_USER);
    setHistory([]);
    setWeightLogs([]);
    setFastingLogs([]);
    setFasting(null);
    setCurrentPath(AppPath.ONBOARDING);
  };

  const renderPage = () => {
    if (!isReady) return <div className="flex-1 flex items-center justify-center font-bold text-slate-400">Initializing...</div>;

    switch (currentPath) {
      case AppPath.ONBOARDING: return <Onboarding onComplete={(data) => {
        const targets = calculateUserTargets(data);
        const finalUser = { ...INITIAL_USER, ...data, ...targets, onboarded: true };
        setUser(finalUser);
        setCurrentPath(AppPath.DASHBOARD);
      }} />;
      case AppPath.DASHBOARD: return <Dashboard user={user} history={history} onSettings={() => setCurrentPath(AppPath.SETTINGS)} today={today} />;
      case AppPath.SCAN: return (
        <Scanner 
          user={user} 
          onAdd={addScan} 
          onUpgrade={() => setCurrentPath(AppPath.UPGRADE)} 
        />
      );
      case AppPath.FASTING: return (
        <Fasting 
          session={fasting} 
          setSession={setFasting} 
          user={user} 
          fastingLogs={fastingLogs}
          onAddLog={(log) => setFastingLogs(prev => [log, ...prev])}
          onUpgrade={() => setCurrentPath(AppPath.UPGRADE)} 
        />
      );
      case AppPath.COACH: return <Coach user={user} history={history} weightLogs={weightLogs} updateProfile={updateProfile} onUpgrade={() => setCurrentPath(AppPath.UPGRADE)} />;
      case AppPath.PROFILE: return (
        <Profile 
          user={user} 
          updateProfile={updateProfile}
          weightLogs={weightLogs} 
          setWeightLogs={setWeightLogs} 
          onUpgrade={() => setCurrentPath(AppPath.UPGRADE)} 
        />
      );
      case AppPath.UPGRADE: return (
        <Upgrade 
          onSubscribe={(tier) => { setUser({...user, tier}); setCurrentPath(AppPath.DASHBOARD); }} 
          onClose={() => setCurrentPath(AppPath.DASHBOARD)} 
        />
      );
      case AppPath.SETTINGS: return (
        <Settings 
          user={user} 
          history={history} 
          updateUser={updateProfile} 
          onBack={() => setCurrentPath(AppPath.DASHBOARD)} 
          onUpgrade={() => setCurrentPath(AppPath.UPGRADE)}
        />
      );
      default: return <Dashboard user={user} history={history} onSettings={() => setCurrentPath(AppPath.SETTINGS)} today={today} />;
    }
  };

  const showNav = currentPath !== AppPath.ONBOARDING && currentPath !== AppPath.UPGRADE && currentPath !== AppPath.SETTINGS;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${user.isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <main className={`flex-1 ${showNav ? 'pb-32' : ''}`}>
        {renderPage()}
      </main>
      
      {showNav && (
        <>
          <div className="fixed bottom-8 left-0 right-0 flex justify-center z-[100] px-4 pointer-events-none">
          <nav className={`w-full max-w-md pointer-events-auto flex justify-around items-center p-4 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] border transition-all duration-500 ${
            user.isDarkMode 
              ? 'bg-slate-900/80 border-emerald-500/10 backdrop-blur-2xl' 
              : 'bg-white/90 border-slate-100 backdrop-blur-2xl'
          }`}>
            <NavButton 
              active={currentPath === AppPath.DASHBOARD} 
              onClick={() => setCurrentPath(AppPath.DASHBOARD)} 
              label={getTranslation('home', user.language)} 
              icon="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" 
            />
            <NavButton 
              active={currentPath === AppPath.FASTING} 
              onClick={() => setCurrentPath(AppPath.FASTING)} 
              label={getTranslation('fast', user.language)} 
              icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
            />
            
            <div className="relative -translate-y-6">
              <div className={`absolute inset-0 rounded-full blur-xl transition-all duration-500 ${currentPath === AppPath.SCAN ? 'bg-emerald-500/40 scale-125' : 'bg-emerald-500/20 scale-100'}`}></div>
              <button 
                onClick={() => setCurrentPath(AppPath.SCAN)}
                className={`relative w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 active:scale-90 border-4 ${
                  currentPath === AppPath.SCAN 
                    ? 'bg-emerald-500 text-white border-emerald-400 scale-110' 
                    : 'bg-emerald-600 text-white border-emerald-500 hover:scale-105'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>

            <NavButton 
              active={currentPath === AppPath.COACH} 
              onClick={() => setCurrentPath(AppPath.COACH)} 
              label={getTranslation('coach', user.language)} 
              icon="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" 
            />
            <NavButton 
              active={currentPath === AppPath.PROFILE} 
              onClick={() => setCurrentPath(AppPath.PROFILE)} 
              label={getTranslation('profile', user.language)} 
              icon="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
            />
          </nav>
        </div>
        <SupportWidget user={user} />
      </>
    )}

    {user.onboarded && !user.hasSeenNotificationPrompt && (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
        <div className={`w-full max-w-sm p-8 rounded-[2.5rem] shadow-2xl border transition-all duration-500 ${
          user.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
        }`}>
          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-center mb-2">{t('notifications')}</h3>
          <p className={`text-center mb-8 ${user.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t('notificationExamples')}
          </p>
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => updateProfile({ hasSeenNotificationPrompt: true, notificationsEnabled: true })}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              {t('continue')}
            </button>
            <button 
              onClick={() => updateProfile({ hasSeenNotificationPrompt: true, notificationsEnabled: false })}
              className={`w-full py-4 font-bold rounded-2xl transition-all active:scale-95 ${
                user.isDarkMode ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {t('maybeLater')}
            </button>
          </div>
        </div>
      </div>
    )}
    </div>
  );
};

const NavButton = ({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: string }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1.5 transition-all duration-500 group ${active ? 'text-emerald-500 scale-110' : 'text-slate-500 hover:text-emerald-400'}`}>
    <div className={`p-1 rounded-xl transition-all duration-500 ${active ? 'bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-transparent'}`}>
      <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-all duration-500 ${active ? 'stroke-[2.5px]' : 'stroke-2'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
      </svg>
    </div>
    <span className={`text-[8px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${active ? 'opacity-100' : 'opacity-50 group-hover:opacity-100'}`}>{label}</span>
  </button>
);

export default App;
