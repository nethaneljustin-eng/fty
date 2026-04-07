import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UserProfile } from '../types';
import { getTranslation } from '../services/localizationService';

interface Props {
  user: UserProfile;
}

const SupportWidget: React.FC<Props> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  
  // Dragging state
  const [position, setPosition] = useState({ x: window.innerWidth - 80, y: window.innerHeight - 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  const t = (key: string) => getTranslation(key, user.language);

  // Handle Drag Start
  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    // Prevent dragging from accidental clicks
    setIsDragging(false); 
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    dragStartPos.current = {
      x: clientX - position.x,
      y: clientY - position.y
    };
    
    // Use a small timeout to distinguish between click and drag
    const timer = setTimeout(() => setIsDragging(true), 150);
    const clearTimer = () => clearTimeout(timer);
    
    window.addEventListener('mouseup', clearTimer, { once: true });
    window.addEventListener('touchend', clearTimer, { once: true });
  };

  // Handle Dragging
  const handleMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDragging) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

    const newX = clientX - dragStartPos.current.x;
    const newY = clientY - dragStartPos.current.y;

    // Boundaries
    const maxX = window.innerWidth - 60;
    const maxY = window.innerHeight - 60;
    
    setPosition({
      x: Math.min(Math.max(10, newX), maxX),
      y: Math.min(Math.max(10, newY), maxY)
    });
  }, [isDragging]);

  const handleEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, handleMove, handleEnd]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    try {
      const body = new URLSearchParams();
      body.append('name', formData.name || user.name);
      body.append('email', formData.email);
      body.append('message', formData.message);
      body.append('_subject', `MacroSnap Direct Feedback: ${user.name || 'Anonymous'}`);

      const response = await fetch('https://formspree.io/f/mnpkrkvz', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: body.toString(),
      });

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => {
          setStatus('idle');
          setIsOpen(false);
        }, 3000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Submission error:', error);
      setStatus('error');
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    // Only toggle if we weren't just dragging
    if (!isDragging) {
      setIsOpen(!isOpen);
    }
  };

  // Determine popup position (up or down)
  const showAbove = position.y > 400;
  const showLeft = position.x > window.innerWidth / 2;

  return (
    <div 
      className="fixed z-[200] touch-none select-none"
      style={{ left: position.x, top: position.y }}
    >
      {/* Floating Button */}
      <button 
        ref={buttonRef}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
        onClick={handleToggle}
        aria-label="Support"
        className={`w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform border-2 border-white/20 ${isDragging ? 'scale-125 cursor-grabbing' : 'hover:scale-110 active:scale-95 cursor-grab'}`}
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
      </button>

      {/* Form Modal */}
      {isOpen && (
        <div 
          className={`absolute w-[300px] bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-2xl border border-slate-100 dark:border-slate-700 animate-in fade-in zoom-in duration-200 pointer-events-auto
            ${showAbove ? 'bottom-20' : 'top-20'}
            ${showLeft ? 'right-0' : 'left-0'}
          `}
        >
          <h3 className="text-xl font-black mb-1 dark:text-white">{t('contactSupport')}</h3>
          <p className="text-xs text-slate-400 mb-6 font-medium leading-relaxed">Need help? Send us a message.</p>

          {status === 'success' ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/20 rounded-full flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{t('messageSent')}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 ml-1">{t('email')}</label>
                <input 
                  required
                  type="email" 
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full p-3 rounded-xl border border-slate-100 dark:border-slate-700 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm font-medium dark:text-white"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 ml-1">{t('message')}</label>
                <textarea 
                  required
                  value={formData.message}
                  onChange={e => setFormData({...formData, message: e.target.value})}
                  className="w-full p-3 rounded-xl border border-slate-100 dark:border-slate-700 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm font-medium h-24 resize-none dark:text-white"
                  placeholder="..."
                />
              </div>
              
              <button 
                type="submit"
                disabled={status === 'sending'}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {status === 'sending' ? t('sending') : t('send')}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default SupportWidget;