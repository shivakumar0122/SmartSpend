import { motion } from 'framer-motion';
import { Target, TrendingUp, TrendingDown, AlertCircle, CheckCircle2 } from 'lucide-react';

interface Decision {
  step: number;
  scenario: string;
  choice: string;
  savingsChange: number;
  healthChange: number;
}

const DecisionRecap = ({ decisions, month }: { decisions: Decision[], month: number }) => {
  if (!decisions || decisions.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4 px-2">
        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Target className="w-4 h-4 text-emerald-400" /> Month {month} Strategy Log
        </h3>
        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 font-bold uppercase tracking-tighter">Instant Analysis Completed</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {decisions.map((d, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-5 rounded-2xl border border-slate-700/50 bg-slate-800/40 hover:bg-slate-800/60 transition-all flex flex-col"
          >
            <div className="flex justify-between items-start mb-3">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Week {d.step}</span>
               {d.healthChange >= 0 ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-500" />}
            </div>
            
            <h4 className="text-sm font-black text-white leading-tight mb-2 line-clamp-1 group-hover:line-clamp-none transition-all">{d.scenario}</h4>
            <p className="text-[11px] text-slate-400 italic mb-4">"{d.choice}"</p>

            <div className="mt-auto flex gap-3">
               <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black ${d.savingsChange >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                  {d.savingsChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {d.savingsChange >= 0 ? '+' : ''}₹{d.savingsChange}
               </div>
               <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black ${d.healthChange >= 0 ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-500'}`}>
                  <AlertCircle className="w-3 h-3" />
                  {d.healthChange >= 0 ? '+' : ''}{d.healthChange} Health
               </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default DecisionRecap;
