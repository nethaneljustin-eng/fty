import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, ScanRecord, WeightLog, CoachChat, CoachMessage } from '../types';
import { getCoachResponse } from '../services/geminiService';
import { getTranslation } from '../services/localizationService';

interface Props {
  user: UserProfile;
  history: ScanRecord[];
  weightLogs: WeightLog[];
  updateProfile: (updates: Partial<UserProfile>) => void;
  onUpgrade: () => void;
}

const Coach: React.FC<Props> = ({ user, history, weightLogs, updateProfile, onUpgrade }) => {
  const [isCalculatingGoal, setIsCalculatingGoal] = useState(false);
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [workoutData, setWorkoutData] = useState({
    type: '', duration: '', intensity: 'MEDIUM' as 'LOW' | 'MEDIUM' | 'HIGH'
  });

  const t = (key: string) => getTranslation(key, user.language);
  
  const [chats, setChats] = useState<CoachChat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // ... (rest of the component)

  const handleWorkoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const caloriesBurned = Math.round(Number(workoutData.duration) * (workoutData.intensity === 'HIGH' ? 10 : workoutData.intensity === 'MEDIUM' ? 7 : 4));
    
    const newWorkout = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      type: workoutData.type,
      duration: Number(workoutData.duration),
      intensity: workoutData.intensity,
      caloriesBurned
    };

    updateProfile({
      workouts: [newWorkout, ...user.workouts]
    });

    setShowWorkoutModal(false);
    setWorkoutData({ type: '', duration: '', intensity: 'MEDIUM' });

    // Add a coach message about protein
    const aiMsg: CoachMessage = { 
      role: 'ai', 
      text: `Great workout! You burned approximately ${caloriesBurned} calories. Don't forget to have a protein-rich snack (around 20-30g) within the next hour to support muscle recovery.`, 
      timestamp: Date.now() 
    };
    setChats(prev => prev.map(c => {
      if (c.id === currentChatId) return { ...c, messages: [...c.messages, aiMsg], lastUpdate: Date.now() };
      return c;
    }));
  };

  // Load chats from storage
  useEffect(() => {
    const saved = localStorage.getItem('snap_coach_chats');
    if (saved) {
      const parsed = JSON.parse(saved);
      setChats(parsed);
      if (parsed.length > 0) setCurrentChatId(parsed[0].id);
    } else {
      createNewChat();
    }
  }, []);

  // Save chats on update
  useEffect(() => {
    if (chats.length > 0) {
      localStorage.setItem('snap_coach_chats', JSON.stringify(chats));
    }
  }, [chats]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentChatId, chats, isLoading]);

  const createNewChat = () => {
    const newChat: CoachChat = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [{ role: 'ai', text: t('coachGreeting'), timestamp: Date.now() }],
      lastUpdate: Date.now()
    };
    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
    setShowHistory(false);
  };

  const currentChat = chats.find(c => c.id === currentChatId) || null;

  const handleSend = async () => {
    if (!input.trim() || isLoading || !currentChatId) return;
    
    const userText = input;
    setInput('');
    const userMsg: CoachMessage = { role: 'user', text: userText, timestamp: Date.now() };
    
    // Update local state immediately
    setChats(prev => prev.map(c => {
      if (c.id === currentChatId) {
        return {
          ...c,
          messages: [...c.messages, userMsg],
          lastUpdate: Date.now(),
          title: c.messages.length <= 1 ? (userText.length > 25 ? userText.slice(0, 25) + '...' : userText) : c.title
        };
      }
      return c;
    }));

    setIsLoading(true);

    try {
      const activeChat = chats.find(c => c.id === currentChatId)!;
      const response = await getCoachResponse(userText, user, history, weightLogs, activeChat.messages);
      
      const aiMsg: CoachMessage = { role: 'ai', text: response, timestamp: Date.now() };
      
      setChats(prev => prev.map(c => {
        if (c.id === currentChatId) {
          return { ...c, messages: [...c.messages, aiMsg], lastUpdate: Date.now() };
        }
        return c;
      }));
    } catch (e) {
      const errMsg: CoachMessage = { role: 'ai', text: t('coachError'), timestamp: Date.now() };
      setChats(prev => prev.map(c => {
        if (c.id === currentChatId) return { ...c, messages: [...c.messages, errMsg] };
        return c;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const deleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = chats.filter(c => c.id !== id);
    setChats(filtered);
    if (currentChatId === id) {
      if (filtered.length > 0) setCurrentChatId(filtered[0].id);
      else createNewChat();
    }
  };

  const handleBudgetSuggestions = async () => {
    setIsLoading(true);
    try {
      const { getBudgetSuggestions } = await import('../services/geminiService');
      const remainingProtein = user.macroTargets.protein - history.filter(h => new Date(h.timestamp).toDateString() === new Date().toDateString()).reduce((acc, curr) => acc + curr.protein, 0);
      const suggestions = await getBudgetSuggestions(remainingProtein, user.language);
      
      const aiMsg: CoachMessage = { role: 'ai', text: suggestions, timestamp: Date.now() };
      setChats(prev => prev.map(c => {
        if (c.id === currentChatId) return { ...c, messages: [...c.messages, aiMsg], lastUpdate: Date.now() };
        return c;
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const renderFormattedText = (text: string) => {
    // Very basic markdown parser for Headings and Bold
    return text.split('\n').map((line, i) => {
      if (line.startsWith('###')) {
        return <h3 key={i} className="font-black text-emerald-500 mt-4 mb-2 uppercase text-[10px] tracking-[0.2em]">{line.replace('###', '').trim()}</h3>;
      }
      if (line.startsWith('##')) {
        return <h2 key={i} className="font-black text-slate-800 dark:text-white mt-5 mb-2 text-lg tracking-tight">{line.replace('##', '').trim()}</h2>;
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <div key={i} className="flex gap-2 mb-2 ml-2"><span className="text-emerald-500 font-black">•</span><span className="text-sm font-medium leading-relaxed">{line.substring(2)}</span></div>;
      }
      
      // Handle bold
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={i} className="mb-3 text-sm leading-relaxed font-medium">
          {parts.map((part, pi) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={pi} className="font-black text-emerald-600 dark:text-emerald-400">{part.slice(2, -2)}</strong>;
            }
            return part;
          })}
        </p>
      );
    });
  };

  if (user.tier !== 'PREMIUM') {
    return (
      <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center transition-colors ${user.isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mb-8 animate-bounce">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </div>
        <h2 className={`text-3xl font-black tracking-tight mb-4 ${user.isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          {t('aiCoach')}
        </h2>
        <p className={`max-w-xs mb-10 text-lg font-medium leading-relaxed ${user.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {t('upgradeForCoach')}
        </p>
        <button 
          onClick={onUpgrade}
          className="px-10 py-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-[2rem] shadow-2xl shadow-emerald-500/20 transition-all active:scale-95 text-lg"
        >
          {t('goPremium')}
        </button>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-[calc(100vh-160px)] sm:h-[calc(100vh-120px)] transition-colors relative overflow-hidden ${user.isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* HEADER */}
      <header className={`px-6 py-5 border-b flex items-center justify-between sticky top-0 z-20 ${user.isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-100'} backdrop-blur-md`}>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowHistory(true)} 
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all active:scale-95 ${
              user.isDarkMode 
                ? 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700' 
                : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
            }`}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-[10px] font-black uppercase tracking-widest">{t('history') || 'History'}</span>
          </button>
          <div className="hidden sm:block">
            <h1 className={`text-xl font-black tracking-tight flex items-center gap-2 ${user.isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              {t('aiCoach')}
            </h1>
            <p className="text-[9px] text-emerald-500 font-black uppercase tracking-[0.2em] truncate max-w-[140px]">
              {currentChat?.title || 'Chat'}
            </p>
          </div>
        </div>
        <button onClick={createNewChat} className="w-11 h-11 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 active:scale-90 transition-all">
          <svg className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        </button>
      </header>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth custom-scrollbar" ref={scrollRef}>
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button 
            onClick={handleBudgetSuggestions}
            className={`p-4 rounded-3xl border flex flex-col items-center text-center gap-2 transition-all active:scale-95 ${user.isDarkMode ? 'bg-slate-800 border-slate-700 hover:border-emerald-500' : 'bg-white border-slate-100 shadow-sm hover:border-emerald-500'}`}
          >
            <span className="text-2xl">🥚</span>
            <span className="text-[10px] font-black uppercase tracking-widest">{t('budgetFriendly')}</span>
          </button>
          <button 
            onClick={() => setShowWorkoutModal(true)}
            className={`p-4 rounded-3xl border flex flex-col items-center text-center gap-2 transition-all active:scale-95 ${user.isDarkMode ? 'bg-slate-800 border-slate-700 hover:border-emerald-500' : 'bg-white border-slate-100 shadow-sm hover:border-emerald-500'}`}
          >
            <span className="text-2xl">🏋️</span>
            <span className="text-[10px] font-black uppercase tracking-widest">{t('gymIntegration')}</span>
          </button>
        </div>

        {currentChat?.messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[88%] p-6 rounded-[2.2rem] shadow-sm transition-all ${
              m.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-br-none shadow-emerald-500/10' 
                : user.isDarkMode ? 'bg-slate-800/50 text-slate-200 border border-emerald-500/10 rounded-bl-none backdrop-blur-sm' : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none shadow-sm'
            }`}>
              {m.role === 'ai' ? renderFormattedText(m.text) : <p className="text-sm font-bold tracking-tight">{m.text}</p>}
            </div>
            <span className="text-[9px] font-black text-slate-400 mt-2.5 px-3 uppercase tracking-widest opacity-60">
              {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className={`p-6 rounded-[2.2rem] rounded-bl-none flex gap-1.5 ${user.isDarkMode ? 'bg-slate-800/50 border border-emerald-500/10' : 'bg-white shadow-sm border border-slate-100'}`}>
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      {/* Workout Modal */}
      {showWorkoutModal && (
        <div className="fixed inset-0 z-[100] p-6 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowWorkoutModal(false)} />
          <form onSubmit={handleWorkoutSubmit} className={`relative w-full max-w-sm rounded-[3rem] p-10 space-y-6 animate-in zoom-in-95 duration-300 ${user.isDarkMode ? 'bg-slate-800 text-white shadow-2xl border border-slate-700' : 'bg-white text-slate-900 shadow-2xl border border-slate-100'}`}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-2xl font-black tracking-tight">{t('gymIntegration')}</h3>
              <button type="button" onClick={() => setShowWorkoutModal(false)} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">Workout Type</label>
                <input placeholder="Running, Weightlifting..." className={`w-full p-5 rounded-2xl border focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-medium transition-all ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`} value={workoutData.type} onChange={e => setWorkoutData({...workoutData, type: e.target.value})} required />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">Duration (minutes)</label>
                <input type="number" placeholder="30" className={`w-full p-5 rounded-2xl border focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-mono font-bold transition-all ${user.isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'}`} value={workoutData.duration} onChange={e => setWorkoutData({...workoutData, duration: e.target.value})} required />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">Intensity</label>
                <div className="grid grid-cols-3 gap-2">
                  {['LOW', 'MEDIUM', 'HIGH'].map(int => (
                    <button 
                      key={int}
                      type="button"
                      onClick={() => setWorkoutData({...workoutData, intensity: int as any})}
                      className={`py-3 rounded-xl font-black text-[10px] tracking-widest transition-all ${workoutData.intensity === int ? 'bg-emerald-600 text-white' : user.isDarkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}
                    >
                      {int}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-lg shadow-xl shadow-emerald-200 mt-6 active:scale-95 transition-all">
              {t('log')}
            </button>
          </form>
        </div>
      )}

      {/* INPUT AREA */}
      <div className={`p-5 border-t transition-colors ${user.isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-100'} backdrop-blur-md`}>
        <div className="relative max-w-2xl mx-auto">
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('askCoach')}
            className={`w-full border rounded-[1.5rem] py-4.5 px-7 pr-16 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 shadow-sm font-bold text-sm transition-all ${user.isDarkMode ? 'bg-slate-800/50 border-emerald-500/20 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend} 
            disabled={!input.trim() || isLoading}
            className={`absolute right-2.5 top-2.5 bottom-2.5 w-11 rounded-2xl flex items-center justify-center transition-all ${input.trim() ? 'bg-emerald-600 text-white active:scale-90 shadow-lg shadow-emerald-500/20' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'}`}
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
      </div>

      {/* HISTORY SIDEBAR / DRAWER */}
      {showHistory && (
        <div className="fixed inset-0 z-[100] flex">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowHistory(false)} />
          <div className={`relative w-[300px] h-full shadow-2xl animate-in slide-in-from-left-8 duration-300 flex flex-col border-r ${user.isDarkMode ? 'bg-slate-800 border-emerald-500/10' : 'bg-white border-slate-100'}`}>
            <div className="p-7 border-b flex justify-between items-center">
              <h3 className={`font-black uppercase text-[10px] tracking-[0.3em] ${user.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Conversations</h3>
              <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-emerald-500 transition-colors"><svg className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
              {chats.map(chat => (
                <div 
                  key={chat.id}
                  onClick={() => { setCurrentChatId(chat.id); setShowHistory(false); }}
                  className={`p-5 rounded-[1.5rem] cursor-pointer group flex items-center justify-between transition-all border ${
                    currentChatId === chat.id 
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 border-emerald-500' 
                      : user.isDarkMode ? 'hover:bg-slate-700/50 text-slate-300 border-transparent hover:border-emerald-500/20' : 'hover:bg-slate-50 text-slate-600 border-transparent hover:border-slate-200'
                  }`}
                >
                  <div className="flex flex-col truncate pr-4">
                    <span className="text-sm font-black truncate tracking-tight">{chat.title}</span>
                    <span className={`text-[9px] font-black uppercase tracking-widest opacity-60 mt-1`}>
                      {new Date(chat.lastUpdate).toLocaleDateString()}
                    </span>
                  </div>
                  <button onClick={(e) => deleteChat(chat.id, e)} className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-500 rounded-lg transition-all">
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coach;