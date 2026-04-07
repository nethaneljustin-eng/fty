
import React from 'react';
import { Nutrients } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface NutritionCardProps {
  data: Nutrients;
  imageUrl?: string;
  onClose: () => void;
}

const NutritionCard: React.FC<NutritionCardProps> = ({ data, imageUrl, onClose }) => {
  const chartData = [
    { name: 'Protein', value: data.protein * 4, color: '#059669' }, // Emerald 600
    { name: 'Carbs', value: data.carbs * 4, color: '#34d399' },   // Emerald 400
    { name: 'Fat', value: data.fat * 9, color: '#064e3b' },     // Emerald 900
  ];

  return (
    <div className="bg-slate-900 rounded-[3.5rem] shadow-2xl overflow-hidden max-w-lg w-full mx-auto border-2 border-emerald-500/10 relative transition-all duration-500 animate-in zoom-in-95">
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-[100px] -mr-24 -mt-24 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-[100px] -ml-24 -mb-24"></div>
      
      {imageUrl && (
        <div className="h-64 w-full overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent z-10"></div>
          <img src={`data:image/jpeg;base64,${imageUrl}`} alt={data.foodName} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
          <div className="absolute top-6 left-6 z-20 bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 text-emerald-400 text-[10px] font-black px-4 py-2 rounded-full shadow-xl uppercase tracking-[0.2em]">
            AI NEURAL SCAN COMPLETE
          </div>
          <div className="absolute bottom-6 left-6 z-20">
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">{data.foodName}</h2>
          </div>
        </div>
      )}
      
      <div className="p-10 relative z-20">
        {!imageUrl && (
          <div className="flex justify-between items-start mb-10">
            <div>
              <h2 className="text-4xl font-black text-white tracking-tighter uppercase">{data.foodName}</h2>
              <p className="text-emerald-500/60 text-[10px] font-black uppercase tracking-[0.3em] mt-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                EST. SERVING: {data.servingSize}
              </p>
            </div>
            <button 
              onClick={onClose}
              className="p-4 bg-white/5 backdrop-blur-md rounded-2xl text-emerald-500 hover:text-emerald-400 transition-all active:scale-90 border border-white/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}

        {imageUrl && (
          <div className="flex justify-between items-center mb-10">
            <p className="text-emerald-500/60 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              EST. SERVING: {data.servingSize}
            </p>
            <button 
              onClick={onClose}
              className="p-3 bg-white/5 backdrop-blur-md rounded-xl text-emerald-500 hover:text-emerald-400 transition-all active:scale-90 border border-white/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
          <StatBox label="KCAL" value={data.calories} />
          <StatBox label="PRO" value={`${data.protein}G`} />
          <StatBox label="CARB" value={`${data.carbs}G`} />
          <StatBox label="FAT" value={`${data.fat}G`} />
        </div>

        <div className="flex flex-col md:flex-row items-center gap-12 mb-12 bg-slate-800/30 backdrop-blur-xl p-8 rounded-[3rem] border border-emerald-500/10">
          <div className="w-full h-56 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={10}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #10b98133', borderRadius: '16px', color: '#fff', fontWeight: 'bold' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-[8px] font-black text-emerald-500/50 uppercase tracking-[0.3em]">RATIO</span>
               <span className="text-2xl font-black text-white tracking-tighter">100%</span>
            </div>
          </div>
          <div className="w-full space-y-5">
            <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-[0.3em] border-b border-emerald-500/10 pb-3">MACRO DISTRIBUTION</h3>
            {chartData.map(item => (
              <div key={item.name} className="flex justify-between items-center text-sm group">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: item.color, color: item.color }}></div>
                  <span className="text-slate-300 font-black uppercase tracking-widest text-[10px] group-hover:text-emerald-400 transition-colors">{item.name}</span>
                </div>
                <span className="font-black text-white tracking-tighter text-lg">{Math.round((item.value / (data.calories || 1)) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
            <div className="w-1 h-3 bg-emerald-500 rounded-full"></div>
            INGREDIENTS DETECTED
          </h3>
          <div className="flex flex-wrap gap-3">
            {data.ingredients.map((ing, i) => (
              <span key={i} className="px-5 py-3 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl text-[10px] text-emerald-400 font-black uppercase tracking-widest hover:bg-emerald-500/10 transition-all cursor-default">
                {ing}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value }: { label: string, value: string | number }) => (
  <div className="text-center p-6 bg-slate-800/50 border border-emerald-500/10 rounded-[2rem] hover:border-emerald-500/40 transition-all group relative overflow-hidden">
    <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
    <div className="text-2xl font-black text-white mb-1 tracking-tighter relative z-10">{value}</div>
    <div className="text-[8px] font-black text-emerald-500 uppercase tracking-[0.2em] relative z-10">{label}</div>
  </div>
);

export default NutritionCard;
