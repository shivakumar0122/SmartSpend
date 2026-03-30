import { motion } from 'framer-motion';
import { Lightbulb, AlertTriangle, CheckCircle2, Zap } from 'lucide-react';

interface Advice {
  short: string;
  suggestion: string;
  warning: string | null;
}

interface GameResultAIProps {
  advice: Advice;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
}

const GameResultAI = ({ advice, xpEarned, leveledUp, newLevel }: GameResultAIProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto mt-12 space-y-6"
    >
      {/* Rewards Row */}
      <div className="flex gap-4">
        <div className="flex-1 glass-panel p-6 rounded-3xl border border-primary/20 bg-primary/5 flex items-center justify-center gap-3">
          <Zap className="w-5 h-5 text-primary fill-primary" />
          <span className="text-xl font-black text-white">+{xpEarned} XP</span>
        </div>
        {leveledUp && (
          <div className="flex-1 glass-panel p-6 rounded-3xl border border-amber-500/20 bg-amber-500/5 flex items-center justify-center gap-3 animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-amber-500" />
            <span className="text-xl font-black text-white">LVL UP! {newLevel}</span>
          </div>
        )}
      </div>

      {/* AI Advice Panel */}
      <div className="glass-panel p-8 rounded-[2.5rem] border-2 border-slate-700 bg-slate-900/60 text-left relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10">
           <Lightbulb className="w-20 h-20 text-primary" />
        </div>
        
        <div className="flex items-center gap-3 mb-6">
           <div className="w-2 h-8 bg-primary rounded-full" />
           <h3 className="text-xl font-black text-white uppercase tracking-tighter">AI Advisor Analysis</h3>
        </div>

        <p className="text-lg font-bold text-slate-200 mb-4 leading-relaxed tracking-tight">
          "{advice.short}"
        </p>

        <div className="space-y-4">
          <div className="flex gap-4 p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
             <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
             <p className="text-sm text-slate-300 font-medium">{advice.suggestion}</p>
          </div>

          {advice.warning && (
            <div className="flex gap-4 p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10">
               <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
               <p className="text-sm text-slate-300 font-medium">{advice.warning}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default GameResultAI;
