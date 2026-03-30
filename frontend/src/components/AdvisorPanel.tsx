import { useEffect, useState } from 'react';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, BarChart3, Target } from 'lucide-react';

interface Analysis {
  userType: string;
  metrics: { savingsRate: number; expenseRatio: number; debtRatio: number };
  scores: { savingScore: number; spendingScore: number; riskScore: number; finalScore: number };
  advice: { short: string; suggestion: string; warning: string | null };
}

const AdvisorPanel = () => {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const res = await api.get('/game/advisor');
        setAnalysis(res.data);
      } catch (e) {
        console.error("Advisor Fetch Error", e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, []);

  if (loading) return <div className="h-full flex items-center justify-center text-primary/50 text-sm italic">AI Advisor analyzing data...</div>;
  if (!analysis) return null;

  const scoreColor = (s: number) => s > 70 ? 'text-emerald-400' : s > 40 ? 'text-amber-400' : 'text-rose-500';

  return (
    <div className="flex flex-col h-full gap-6">
       {/* Type & Final Score */}
       <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-primary/10 rounded-2xl">
                <Brain className="w-6 h-6 text-primary" />
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Behavior Type</p>
                <p className="text-xl font-black text-white">{analysis.userType}</p>
             </div>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">AI Financial Index</p>
             <p className={`text-4xl font-black ${scoreColor(analysis.scores.finalScore)}`}>{Math.round(analysis.scores.finalScore)}</p>
          </div>
       </div>

       {/* Detailed Scores Grid */}
       <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Saving', val: analysis.scores.savingScore, icon: TrendingUp, color: 'text-emerald-400' },
            { label: 'Discipline', val: analysis.scores.spendingScore, icon: Target, color: 'text-blue-400' },
            { label: 'Safety', val: analysis.scores.riskScore, icon: BarChart3, color: 'text-purple-400' },
          ].map((s, i) => (
            <div key={i} className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/50 flex flex-col items-center">
               <s.icon className={`w-4 h-4 mb-1 ${s.color}`} />
               <span className="text-[8px] font-black uppercase text-slate-500 mb-1">{s.label}</span>
               <span className={`text-lg font-black ${scoreColor(s.val)}`}>{Math.round(s.val)}</span>
            </div>
          ))}
       </div>

       {/* Dynamic Advice Text */}
       <div className="space-y-4 flex-1">
          <motion.div 
            initial={{ opacity: 0, x: -10 }} 
            animate={{ opacity: 1, x: 0 }}
            className="p-4 bg-slate-800/40 rounded-2xl border-l-4 border-primary"
          >
             <p className="text-xs font-bold leading-relaxed text-slate-200">"{analysis.advice.short}"</p>
          </motion.div>

          <div className="flex gap-3 items-start group">
             <div className="p-2 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
                <Lightbulb className="w-4 h-4 text-emerald-400" />
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">AI Strategy</p>
                <p className="text-[11px] text-slate-300 font-medium leading-relaxed">{analysis.advice.suggestion}</p>
             </div>
          </div>

          {analysis.advice.warning && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex gap-3 items-start p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl"
            >
               <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
               <div>
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Risk Alert</p>
                  <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{analysis.advice.warning}</p>
               </div>
            </motion.div>
          )}
       </div>
    </div>
  );
};

export default AdvisorPanel;
