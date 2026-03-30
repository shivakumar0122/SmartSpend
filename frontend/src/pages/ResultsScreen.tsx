import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store/store';
import api from '../utils/api';
import { Trophy, TrendingDown, AlertCircle, IndianRupee, Heart, RotateCcw, LayoutDashboard, Loader2, ArrowRight } from 'lucide-react';
import XPBar from '../components/XPBar';
import Badges from '../components/Badges';

interface Summary {
  totalSavings: number;
  totalExpenses: number;
  finalBalance: number;
  totalDebt: number;
  finalHealthScore: number;
  feedback: string;
  xpEarned: number;
  newBadges?: string[];
}

const getGrade = (health: number) => {
  if (health >= 80) return { grade: 'A+', label: 'Financial Champion', color: 'text-emerald-400', bg: 'from-emerald-500/20 to-green-500/10', border: 'border-emerald-500' };
  if (health >= 65) return { grade: 'B+', label: 'Smart Saver', color: 'text-blue-400', bg: 'from-blue-500/20 to-cyan-500/10', border: 'border-blue-500' };
  if (health >= 50) return { grade: 'C', label: 'Getting There', color: 'text-amber-400', bg: 'from-amber-500/20 to-yellow-500/10', border: 'border-amber-500' };
  return { grade: 'D', label: 'Needs Work', color: 'text-rose-400', bg: 'from-rose-500/20 to-red-500/10', border: 'border-rose-500' };
};

const ResultsScreen = () => {
  const { user, updateUser } = useStore();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await api.get('/game/summary');
        setSummary(res.data.summary);
        updateUser({ level: res.data.level, xp: res.data.xp, badges: res.data.badges });
      } catch {
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const handleNewMonth = async () => {
    setStarting(true);
    try {
      await api.post('/game/newmonth');
      navigate('/simulation');
    } catch {
      setStarting(false);
    }
  };

  if (loading || !summary) {
    return <div className="min-h-[80vh] flex items-center justify-center"><Loader2 className="w-12 h-12 text-emerald-400 animate-spin" /></div>;
  }

  const { grade, label, color, bg, border } = getGrade(summary.finalHealthScore);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      {/* Hero Grade Card */}
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100 }}
        className={`glass-panel rounded-[2.5rem] border-2 ${border} bg-gradient-to-br ${bg} p-12 text-center relative overflow-hidden shadow-2xl`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/5 to-transparent pointer-events-none" />
        
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}>
          <span className={`text-9xl font-black ${color}`}>{grade}</span>
        </motion.div>
        <h1 className="text-4xl font-black text-white mt-2 mb-1">{label}</h1>
        <p className="text-slate-300 font-medium text-xl">Month completed! Here's your financial report.</p>
        <div className="mt-4 inline-flex items-center gap-2 bg-slate-900/60 px-4 py-2 rounded-full border border-slate-700 text-amber-400 font-bold">
          <Trophy className="w-5 h-5" />+{summary.xpEarned} XP Earned
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: TrendingDown, label: 'Savings', value: `₹${summary.totalSavings.toLocaleString('en-IN')}`, color: 'text-emerald-400', iconBg: 'bg-emerald-500/20' },
          { icon: IndianRupee, label: 'Expenses', value: `₹${summary.totalExpenses.toLocaleString('en-IN')}`, color: 'text-amber-400', iconBg: 'bg-amber-500/20' },
          { icon: AlertCircle, label: 'Total Debt', value: `₹${summary.totalDebt.toLocaleString('en-IN')}`, color: summary.totalDebt > 0 ? 'text-rose-400' : 'text-slate-500', iconBg: 'bg-rose-500/20' },
          { icon: Heart, label: 'Health Score', value: `${summary.finalHealthScore}/100`, color: summary.finalHealthScore > 60 ? 'text-blue-400' : 'text-rose-400', iconBg: 'bg-blue-500/20' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.1 }}
            className="glass-panel p-5 rounded-2xl border border-slate-700 bg-slate-900/80 flex flex-col gap-3"
          >
            <div className={`inline-flex p-2.5 rounded-xl ${stat.iconBg} w-fit`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Final Balance */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="glass-panel p-8 rounded-2xl border border-slate-700 bg-slate-900/80 flex justify-between items-center"
      >
        <div>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mb-1">Final Bank Balance</p>
          <p className="text-5xl font-black text-white">₹{summary.finalBalance.toLocaleString('en-IN')}</p>
        </div>
        <div className="w-24 h-24 rounded-full border-4 border-emerald-500/50 flex items-center justify-center bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
          <IndianRupee className="w-10 h-10 text-emerald-400" />
        </div>
      </motion.div>

      {/* XP */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="glass-panel p-6 rounded-2xl border border-slate-700 bg-slate-900/80">
        <p className="font-bold text-white mb-4 text-lg">Player Progression</p>
        <XPBar level={user?.level || 1} currentXP={user?.xp || 0} />
      </motion.div>

      {/* Badges */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="glass-panel p-6 rounded-2xl border border-slate-700 bg-slate-900/80">
        <p className="font-bold text-white mb-5 text-lg flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-400" />Achievements Unlocked</p>
        <Badges level={user?.level || 1} savings={summary.totalSavings} unlockedBadges={summary.newBadges || user?.badges} />
      </motion.div>

      {/* Coach Feedback */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
        className="p-6 rounded-2xl border border-slate-700 bg-slate-800/80 text-center"
      >
        <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-3">📊 Financial Coach Says</p>
        <p className="text-white text-xl font-medium leading-relaxed">{summary.feedback}</p>
      </motion.div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-2">
        <button onClick={() => navigate('/dashboard')} className="flex-1 flex items-center justify-center gap-2 font-bold py-4 px-6 rounded-2xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all">
          <LayoutDashboard className="w-5 h-5" /> View Dashboard
        </button>
        <button
          onClick={handleNewMonth}
          disabled={starting}
          className="flex-1 group relative inline-flex items-center justify-center gap-2 font-extrabold py-4 px-6 text-slate-900 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(16,185,129,0.4)] disabled:opacity-70"
        >
          {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><RotateCcw className="w-5 h-5" />Play Next Month<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>}
        </button>
      </div>
    </div>
  );
};

export default ResultsScreen;
