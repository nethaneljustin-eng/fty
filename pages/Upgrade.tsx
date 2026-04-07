
import React from 'react';
import { SubscriptionTier } from '../types';

interface Props {
  onSubscribe: (tier: SubscriptionTier) => void;
  onClose: () => void;
}

const Upgrade: React.FC<Props> = ({ onSubscribe, onClose }) => {
  return (
    <div className="p-8 bg-slate-900 min-h-screen text-white relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full -ml-32 -mb-32 blur-3xl"></div>

      <button 
        onClick={onClose}
        className="absolute top-8 right-8 w-12 h-12 bg-white/5 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/10 transition-all z-50 border border-white/10 active:scale-90"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      <header className="text-center mb-12 pt-16 relative z-10">
        <div className="inline-block px-4 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Premium Access</span>
        </div>
        <h1 className="text-4xl font-black mb-3 tracking-tighter uppercase">Upgrade to Pro</h1>
        <p className="text-slate-400 font-medium text-sm">Unlock your AI-powered personal coach</p>
      </header>

      <div className="grid grid-cols-1 gap-6 mb-16 relative z-10">
        <FeatureItem title="Unlimited AI Scans" desc="Snap every meal, every day." />
        <FeatureItem title="Adaptive Calorie Intelligence" desc="Targets that move with your weight speed." />
        <FeatureItem title="AI Coach Chat" desc="3-5 personal coaching questions daily." />
        <FeatureItem title="Physique Impact Insights" desc="Face leanness and water weight tracking." />
        <FeatureItem title="Food Quality Scoring" desc="Ultra-processed food & fiber analysis." />
        <FeatureItem title="Weekly Coach Report" desc="Full performance audit every Sunday." />
      </div>

      <div className="space-y-5 relative z-10">
        <button 
          onClick={() => onSubscribe('PREMIUM')}
          className="w-full p-8 bg-emerald-600 rounded-[2.5rem] text-left flex justify-between items-center group active:scale-[0.98] transition-all shadow-2xl shadow-emerald-500/20 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/20 transition-all duration-700"></div>
          <div className="relative z-10">
            <div className="text-xl font-black uppercase tracking-widest mb-1">Yearly Pass</div>
            <div className="text-emerald-100 text-xs font-black uppercase tracking-widest opacity-80">$4.16 / month ($50 billed yearly)</div>
          </div>
          <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest relative z-10 border border-white/20">SAVE 20%</div>
        </button>

        <button 
          onClick={() => onSubscribe('PREMIUM')}
          className="w-full p-8 bg-slate-800/50 backdrop-blur-xl rounded-[2.5rem] text-left flex justify-between items-center group active:scale-[0.98] transition-all border-2 border-emerald-500/10 hover:border-emerald-500/30"
        >
          <div>
            <div className="text-xl font-black uppercase tracking-widest mb-1">Monthly Pro</div>
            <div className="text-slate-400 text-xs font-black uppercase tracking-widest">$5.00 / month</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        </button>
      </div>

      <p className="text-center text-[10px] text-slate-500 mt-12 font-black uppercase tracking-[0.2em] max-w-[240px] mx-auto leading-relaxed">
        Cancel anytime. Payments processed securely via App Store / Play Store.
      </p>
    </div>
  );
};

const FeatureItem = ({ title, desc }: { title: string, desc: string }) => (
  <div className="flex items-start gap-5 group">
    <div className="bg-emerald-500/10 p-2 rounded-xl mt-0.5 border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-all duration-300">
      <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
    </div>
    <div>
      <div className="font-black text-sm uppercase tracking-widest mb-0.5">{title}</div>
      <div className="text-xs text-slate-400 font-medium leading-relaxed">{desc}</div>
    </div>
  </div>
)

export default Upgrade;
