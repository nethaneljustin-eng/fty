import React, { useState, useMemo } from 'react';
import { UserProfile, ScanRecord } from '../types';
import { getTranslation } from '../services/localizationService';

interface Props {
  user: UserProfile;
  history: ScanRecord[];
  updateUser: (updates: Partial<UserProfile>) => void;
  onBack: () => void;
  onUpgrade: () => void;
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

const Settings: React.FC<Props> = ({ user, history, updateUser, onBack, onUpgrade }) => {
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showStatsDetail, setShowStatsDetail] = useState(false);
  const [showEmailChooser, setShowEmailChooser] = useState(false);

  const t = (key: string) => getTranslation(key, user.language);

  const stats = useMemo(() => {
    const uniqueDays = new Set(history.map(h => new Date(h.timestamp).toDateString()));
    let totalCalories = 0;
    let goalsMet = 0;
    
    uniqueDays.forEach(dayStr => {
      const dayLogs = history.filter(h => new Date(h.timestamp).toDateString() === dayStr);
      const consumed = dayLogs.reduce((acc, curr) => acc + curr.calories, 0);
      totalCalories += consumed;
      if (consumed > 0 && consumed <= user.dailyCalorieTarget) goalsMet++;
    });

    const avgCalories = uniqueDays.size > 0 ? Math.round(totalCalories / uniqueDays.size) : 0;

    return {
      trackingDays: uniqueDays.size,
      goalsMet,
      totalEntries: history.length,
      avgCalories,
    };
  }, [history, user.dailyCalorieTarget]);

  const toggleDarkMode = () => updateUser({ isDarkMode: !user.isDarkMode });
  const toggleMetric = () => updateUser({ isMetric: !user.isMetric });
  const toggleNotifications = () => updateUser({ notificationsEnabled: !user.notificationsEnabled });

  const contactGmail = () => {
    window.location.href = 'mailto:teammacrosnap@gmail.com?subject=MacroSnap%20Support%20Request';
    setShowEmailChooser(false);
  };

  const contactOutlook = () => {
    window.location.href = 'mailto:MacroSnap26@outlook.com?subject=MacroSnap%20Support%20Request';
    setShowEmailChooser(false);
  };

  const openPrivacyPolicy = () => {
    window.open('https://nethaneljustin-eng.github.io/macrosnap-privacy/privacy.html', '_blank');
  };

  const openTerms = () => {
    window.open('https://nethaneljustin-eng.github.io/macrosnap-privacy/terms.html', '_blank');
  };

  return (
    <div className={`flex flex-col transition-colors duration-300 relative ${user.isDarkMode ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <header className={`p-6 sm:p-8 flex items-center gap-5 sticky top-0 z-10 ${user.isDarkMode ? 'bg-slate-900/80' : 'bg-slate-50/80'} backdrop-blur-xl border-b border-emerald-500/10`}>
        <button onClick={onBack} className={`p-3 rounded-full transition-all active:scale-90 ${user.isDarkMode ? 'bg-slate-800 border border-emerald-500/20' : 'bg-white shadow-sm border border-slate-100'}`}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <h1 className="text-2xl font-black tracking-tight uppercase">{t('settings')}</h1>
      </header>

      <div className="px-4 sm:px-8 pb-32 space-y-10 mt-6">
        <section className={`rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 border transition-all relative overflow-hidden group ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/10 backdrop-blur-xl' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-500/10 transition-all duration-700"></div>
          <div className="grid grid-cols-2 gap-8 mb-8 relative z-10">
            <div className="text-center">
              <div className="text-4xl font-black text-emerald-500 tracking-tighter">{stats.trackingDays}</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">{t('trackingDays')}</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-emerald-400 tracking-tighter">{stats.goalsMet}</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">{t('goalsMet')}</div>
            </div>
          </div>
          <button onClick={() => setShowStatsDetail(true)} className="w-full py-4 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 active:scale-[0.98] transition-all border border-emerald-500/20">
            {t('viewStats')}
          </button>
        </section>

        <section className="space-y-5">
          <div className="flex items-center gap-3 ml-2">
            <div className="w-1 h-4 bg-emerald-500 rounded-full"></div>
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('appSettings')}</h2>
          </div>
          <div className={`rounded-[2rem] border overflow-hidden transition-all ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/10 backdrop-blur-xl' : 'bg-white border-slate-100 shadow-sm'}`}>
            <SettingRow label={t('metricSystem')} onClick={toggleMetric} active={user.isMetric} />
            <SettingRow label={t('darkMode')} onClick={toggleDarkMode} active={user.isDarkMode} />
            <SettingRow label={t('notifications')} onClick={toggleNotifications} active={user.notificationsEnabled} />
            {user.notificationsEnabled && (
              <div className="px-6 pb-4 -mt-2">
                <p className="text-[10px] font-medium text-slate-400 italic leading-relaxed">
                  {t('notificationExamples')}
                </p>
              </div>
            )}
            <SettingRow label={t('language')} value={user.language} onClick={() => setShowLanguageSelector(true)} />
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-center gap-3 ml-2">
            <div className="w-1 h-4 bg-emerald-500 rounded-full"></div>
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('subscriptions')}</h2>
          </div>
          <div className={`rounded-[2rem] border overflow-hidden transition-all ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/10 backdrop-blur-xl' : 'bg-white border-slate-100 shadow-sm'}`}>
            <button onClick={onUpgrade} className="w-full px-8 py-6 flex items-center justify-between bg-gradient-to-r from-emerald-500 to-emerald-700 text-white active:scale-[0.99] transition-all shadow-xl shadow-emerald-500/20">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">👑</div>
                <span className="font-black text-xs uppercase tracking-[0.2em]">{t('goPremium')}</span>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
            </button>
          </div>
        </section>

        <section className="space-y-5">
          <div className={`rounded-[2rem] border overflow-hidden transition-all ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/10 backdrop-blur-xl' : 'bg-white border-slate-100 shadow-sm'}`}>
            <SettingRow label={t('rateApp')} onClick={() => window.open('https://play.google.com/store/apps', '_blank')} />
            <SettingRow label={t('contactSupport')} onClick={() => setShowEmailChooser(true)} />
            <SettingRow label={t('terms')} onClick={openTerms} />
            <SettingRow label={t('privacy')} onClick={openPrivacyPolicy} />
          </div>
        </section>
      </div>

      {/* Language Selector Modal */}
      {showLanguageSelector && (
        <div className="fixed inset-0 z-[170] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowLanguageSelector(false)} />
          <div className={`relative w-full max-w-sm rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-emerald-500/20 ${user.isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}>
            <h3 className="text-3xl font-black mb-8 text-center tracking-tight uppercase">{t('language')}</h3>
            <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {LANGUAGES.map(lang => (
                <button 
                  key={lang.name} 
                  onClick={() => { 
                    updateUser({ language: lang.name }); 
                    setShowLanguageSelector(false); 
                  }} 
                  className={`flex items-center justify-between px-8 py-5 rounded-2xl border-2 transition-all ${user.language === lang.name ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl shadow-emerald-500/20 scale-[1.02]' : 'bg-slate-50 dark:bg-slate-900/50 border-transparent text-slate-600 dark:text-slate-400 hover:border-emerald-500/30'}`}
                >
                  <span className="font-black text-sm uppercase tracking-widest">{lang.name}</span>
                  <span className="text-2xl">{lang.flag}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setShowLanguageSelector(false)} className="w-full mt-8 py-4 text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] hover:text-emerald-500 transition-colors">
              {t('cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Email Chooser Modal */}
      {showEmailChooser && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowEmailChooser(false)} />
          <div className={`relative w-full max-w-sm rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-emerald-500/20 ${user.isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}>
            <h3 className="text-3xl font-black mb-2 tracking-tight uppercase">{t('contactSupport')}</h3>
            <p className="text-[10px] text-slate-400 mb-10 font-black uppercase tracking-[0.2em]">{t('supportMethod')}</p>
            <div className="space-y-4">
              <button onClick={contactGmail} className="w-full p-6 bg-slate-50 dark:bg-slate-900/50 rounded-[1.5rem] flex items-center gap-5 transition-all border-2 border-transparent hover:border-emerald-500/30 active:scale-[0.98]">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-2xl">📧</div>
                <span className="text-xs font-black uppercase tracking-widest">{t('primaryEmail')}</span>
              </button>
              <button onClick={contactOutlook} className="w-full p-6 bg-slate-50 dark:bg-slate-900/50 rounded-[1.5rem] flex items-center gap-5 transition-all border-2 border-transparent hover:border-emerald-500/30 active:scale-[0.98]">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-2xl">Ⓜ️</div>
                <span className="text-xs font-black uppercase tracking-widest">{t('secondaryEmail')}</span>
              </button>
              <button onClick={() => setShowEmailChooser(false)} className="w-full py-4 mt-4 text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] hover:text-emerald-500 transition-colors">
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showStatsDetail && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowStatsDetail(false)} />
          <div className={`relative w-full max-w-sm rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-emerald-500/20 ${user.isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}>
            <h3 className="text-3xl font-black mb-8 text-center tracking-tight uppercase">{t('stats')}</h3>
            <div className="space-y-6">
               <div className="flex justify-between items-center py-4 border-b border-emerald-500/10">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Total Entries</span>
                  <span className="text-xl font-black tracking-tighter">{stats.totalEntries}</span>
               </div>
               <div className="flex justify-between items-center py-4 border-b border-emerald-500/10">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Daily Average</span>
                  <span className="text-xl font-black tracking-tighter">{stats.avgCalories} <span className="text-xs text-emerald-500 ml-1">kcal</span></span>
               </div>
            </div>
            <button onClick={() => setShowStatsDetail(false)} className="w-full mt-10 py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest">Done</button>
          </div>
        </div>
      )}
    </div>
  );
};

const SettingRow = ({ label, value, onClick, active }: { label: string, value?: string, onClick?: () => void, active?: boolean }) => (
  <button onClick={onClick} className="w-full px-8 py-6 flex items-center justify-between hover:bg-emerald-500/5 transition-all border-b border-slate-100 dark:border-slate-700/50 last:border-0 group">
    <span className="text-[10px] font-black uppercase tracking-[0.15em] opacity-70 group-hover:opacity-100 transition-opacity">{label}</span>
    <div className="flex items-center gap-4">
      {value && <span className="text-[10px] text-emerald-500 font-black uppercase tracking-widest">{value}</span>}
      {active !== undefined && (
        <div className={`w-12 h-7 rounded-full relative transition-all duration-300 ${active ? 'bg-emerald-600 shadow-[0_0_10px_#10b981]' : 'bg-slate-200 dark:bg-slate-700'}`}>
          <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-sm ${active ? 'right-1' : 'left-1'}`} />
        </div>
      )}
      {active === undefined && !value && (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300 group-hover:text-emerald-500 transition-colors" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
        </svg>
      )}
    </div>
  </button>
);

export default Settings;