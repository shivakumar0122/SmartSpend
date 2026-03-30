import { useEffect } from 'react';
import { useStore } from '../store/store';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Pie, Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title, BarElement } from 'chart.js';
import { PlayCircle, Target, TrendingUp, History, CreditCard, PieChart, Activity, Brain, CheckCircle2 } from 'lucide-react';
import XPBar from '../components/XPBar';
import Badges from '../components/Badges';
import GaugeChart from '../components/GaugeChart';
import AdvisorPanel from '../components/AdvisorPanel';
import DecisionRecap from '../components/DecisionRecap';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title, BarElement);

const Dashboard = () => {
  const { user, isAuthenticated, loading } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/');
    } else if (user && !user.budget?.income) {
      navigate('/setup');
    }
  }, [user, isAuthenticated, loading, navigate]);

  if (loading || !user) return <div className="min-h-screen flex items-center justify-center text-emerald-400">Loading...</div>;

  // ── CHART 1: EXPENSE BREAKDOWN (PIE) ──────────────────────────
  const pieData = {
    labels: ['Actual Essentials', 'Actual Savings', 'Actual Lifestyle', 'Debt'],
    datasets: [
      {
        data: [
          user.simState?.expenses || 0,
          user.simState?.savings || 0,
          0,
          user.simState?.debt || 0,
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(168, 85, 247, 0.7)',
          'rgba(244, 63, 94, 0.7)',
        ],
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 2,
        hoverOffset: 15,
      },
    ],
  };

  // ── CHART 2: SAVINGS GROWTH (LINE) ────────────────────────────
  const snapshots = user.simState?.weeklySnapshots || [];
  
  const lineLabels = snapshots.length > 0 
    ? snapshots.map(s => `W${s.week}`) 
    : (user.monthHistory?.map(m => `Month ${m.month}`) || ['Start']);

  const lineValues = snapshots.length > 0
    ? snapshots.map(s => s.savings)
    : (user.monthHistory?.map(m => m.totalSavings) || [user.budget?.savings || 0]);

  const lineData = {
    labels: lineLabels,
    datasets: [
      {
        label: 'Savings Path (₹)',
        data: lineValues,
        fill: true,
        backgroundColor: 'rgba(52, 211, 153, 0.1)',
        borderColor: '#10b981',
        tension: 0.4,
        pointRadius: 6,
        pointHoverRadius: 10,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        borderWidth: 3,
      },
    ],
  };

  // ── CHART 3: PLANNED VS ACTUAL (BAR) ───────────────────────────
  const barData = {
    labels: ['Essentials', 'Savings', 'Lifestyle'],
    datasets: [
      {
        label: 'Planned (₹)',
        data: [
           user.budget?.essentials || 0,
           user.budget?.savings || 0,
           user.budget?.lifestyle || 0,
        ],
        backgroundColor: 'rgba(100, 116, 139, 0.5)',
        borderRadius: 8,
      },
      {
        label: 'Actual (₹)',
        data: [
          user.simState?.expenses || 0,
          user.simState?.savings || 0,
          0,
        ],
        backgroundColor: '#3b82f6',
        borderRadius: 8,
      },
    ],
  };

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { 
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleFont: { weight: 'bold' } as any,
        padding: 12,
        cornerRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b', font: { family: 'Inter', weight: 600 } } as any },
      y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#64748b' } } as any,
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in text-white font-['Inter'] relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 border-b border-slate-700/50 pb-6">
        <div>
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 drop-shadow-sm uppercase tracking-tighter">
            {user.username}
          </h1>
          <p className="text-slate-400 text-lg mt-1 font-medium bg-slate-800/40 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-700 mt-2">
            <Target className="w-4 h-4 text-emerald-400" />
            Active Role: <span className="font-bold text-slate-200">{user.persona}</span>
          </p>
        </div>
        <button
          onClick={() => navigate('/simulation')}
          className="group relative inline-flex items-center justify-center px-10 py-5 font-black text-slate-900 bg-gradient-to-r from-primary to-emerald-400 rounded-3xl overflow-hidden hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(16,185,129,0.5)]"
        >
          <PlayCircle className="w-7 h-7 mr-3 z-10" />
          <span className="z-10 text-xl tracking-tight uppercase">Enter Simulation</span>
        </button>
      </header>

      {/* LEVEL 1 Summary */}
      {user.level1Result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 rounded-[2rem] border border-blue-500/30 bg-blue-900/20 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-400"/> Level 1 Performance
            </h2>
            <div className="flex items-center gap-4 text-sm mt-3">
              <div className="bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-700/50">
                <span className="text-slate-400">Score:</span> <span className="text-emerald-400 font-black text-lg">{user.level1Result.score}</span>
              </div>
              <div className="bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-700/50">
                <span className="text-slate-400">Status:</span> <span className="text-white font-bold">{user.level1Result.status}</span>
              </div>
            </div>
            <p className="text-sm text-slate-400 mt-3 font-medium flex items-start gap-2">
              <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-xs shrink-0">AI Note</span> 
              {user.level1Result.decisions}
            </p>
          </div>
        </motion.div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        {/* TOP LEFT: Progression & Health */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="lg:col-span-8 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-panel p-8 rounded-[2rem] border-2 border-slate-700/50 shadow-2xl bg-slate-900/40">
              <h2 className="text-sm font-black mb-6 text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" /> Player Level
              </h2>
              <XPBar level={user.level} currentXP={user.xp} />
            </div>
            <div className="glass-panel p-8 rounded-[2rem] border-2 border-slate-700/50 shadow-2xl bg-slate-900/40 flex flex-col items-center justify-center">
              <h2 className="text-sm font-black mb-6 text-slate-500 uppercase tracking-widest flex items-center gap-2 self-start w-full">
                <Activity className="w-4 h-4 text-rose-500" /> Financial Health
              </h2>
              <div className="py-2">
                <GaugeChart score={user.simState?.healthScore || 50} />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="glass-panel p-8 rounded-[2rem] border-2 border-slate-700/50 shadow-2xl bg-slate-900/60 group hover:border-emerald-500/50 transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-black text-slate-500 tracking-widest uppercase mb-1">Total Savings Vault</p>
                    <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-emerald-400">
                      ₹{(user.simState?.savings || 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20 group-hover:scale-110 transition-transform">
                    <TrendingUp className="w-10 h-10" />
                  </div>
                </div>
             </div>
             <div className="glass-panel p-8 rounded-[2rem] border-2 border-slate-700/50 shadow-2xl bg-slate-900/60 group hover:border-blue-500/50 transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-black text-slate-500 tracking-widest uppercase mb-1">Monthly Income Flow</p>
                    <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-blue-400">
                      ₹{user.budget?.income.toLocaleString()}
                    </h3>
                  </div>
                  <div className="p-4 bg-blue-500/10 text-blue-400 rounded-2xl border border-blue-500/20 group-hover:scale-110 transition-transform">
                    <CreditCard className="w-10 h-10" />
                  </div>
                </div>
             </div>
          </div>
        </motion.div>

        {/* TOP RIGHT: Achievements */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="lg:col-span-4 flex flex-col">
            <div className="glass-panel p-8 rounded-[2rem] border-2 border-slate-700/50 shadow-2xl bg-slate-900/40 flex-1 flex flex-col">
              <h2 className="text-sm font-black mb-8 text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" /> Earned Badges
              </h2>
              <div className="flex-1">
                 <Badges level={user.level} savings={user.simState?.savings || 0} unlockedBadges={user.badges} />
              </div>
            </div>
        </motion.div>
      </div>

      {/* DASHBOARD CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-12">
        <div className="lg:col-span-1 glass-panel p-8 rounded-[2rem] border border-slate-700/50 bg-slate-900/60 flex flex-col">
          <h3 className="text-xs font-black mb-8 text-white uppercase tracking-widest flex items-center gap-2">
            <PieChart className="w-4 h-4 text-primary" /> Month Split
          </h3>
          <div className="h-64 relative">
             <Pie data={pieData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '70%' } as any} />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <p className="text-xs font-black text-slate-500 uppercase tracking-tighter">Savings</p>
                <p className="text-2xl font-black text-white">
                  {Math.round(((user.simState?.savings || 0) / (user.budget?.income || 1)) * 100)}%
                </p>
             </div>
          </div>
        </div>

        <div className="lg:col-span-1 glass-panel p-8 rounded-[2rem] border border-slate-700/50 bg-slate-900/60 flex flex-col">
           <h3 className="text-xs font-black mb-8 text-white uppercase tracking-widest flex items-center gap-2">
             <TrendingUp className="w-4 h-4 text-emerald-400" /> Growth Curve
           </h3>
           <div className="h-64 relative">
             <Line data={lineData} options={{ ...commonOptions, scales: { x: { display: true, grid: { display: false } }, y: { display: false } } } as any} />
           </div>
        </div>

        <div className="lg:col-span-1 glass-panel p-8 rounded-[2rem] border border-slate-700/50 bg-slate-900/60 flex flex-col">
           <h3 className="text-xs font-black mb-8 text-white uppercase tracking-widest flex items-center gap-2">
             <CreditCard className="w-4 h-4 text-blue-400" /> Plan vs Real
           </h3>
           <div className="h-64 relative">
              <Bar data={barData} options={{ ...commonOptions, scales: { x: { display: true }, y: { display: false } } } as any} />
           </div>
        </div>

        <div className="lg:col-span-1 glass-panel p-8 rounded-[2rem] border border-slate-700/50 bg-slate-900/60 flex flex-col">
           <h3 className="text-xs font-black mb-8 text-white uppercase tracking-widest flex items-center gap-2">
             <Brain className="w-4 h-4 text-primary" /> AI Smart Advisor
           </h3>
           <AdvisorPanel />
        </div>
      </div>

      {/* MONTHLY RECAP / STRATEGY LOG SECTION */}
      {user.monthHistory && user.monthHistory.length > 0 && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.55 }} className="mt-4 mb-4 glass-panel p-8 rounded-[2.5rem] border-2 border-slate-700/30 bg-slate-900/40">
           <DecisionRecap 
              decisions={user.monthHistory[user.monthHistory.length - 1].decisions} 
              month={user.monthHistory.length} 
           />
        </motion.div>
      )}

      {/* SESSION LOGS GRID */}
      <div className="mt-8">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="glass-panel p-10 rounded-[2.5rem] border-2 border-slate-700/30 bg-slate-900/40">
          <h3 className="text-sm font-black mb-10 text-white uppercase tracking-widest flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" /> Global Performance History
          </h3>
          {user.monthHistory && user.monthHistory.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...user.monthHistory].reverse().map((monthItem, idx) => (
                <div key={idx} className="bg-slate-900/90 p-8 rounded-[2rem] flex flex-col items-center text-center border border-slate-800 hover:border-blue-500 shadow-2xl transition-all group cursor-pointer">
                  <div className="bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center font-black text-2xl text-blue-400 border-2 border-slate-700 group-hover:bg-blue-500 group-hover:text-white transition-all mb-6">M{monthItem.month}</div>
                  <p className="font-black text-white text-xl tracking-tight">MONTH {monthItem.month}</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2 mb-4">Health: <span className="text-blue-400">{monthItem.finalHealth}%</span></p>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full mb-6 overflow-hidden border border-white/5">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${monthItem.finalHealth}%` }} className="h-full bg-gradient-to-r from-blue-500 to-emerald-500" />
                  </div>
                  <p className="text-2xl font-black text-emerald-400 mb-1">₹{monthItem.totalSavings.toLocaleString()}</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Savings Vault</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="min-h-[300px] flex flex-col items-center justify-center text-slate-600 bg-slate-800/20 rounded-[2rem] border-2 border-dashed border-slate-700/50">
               <History className="w-16 h-16 mb-6 opacity-10" />
               <p className="font-black text-2xl uppercase tracking-tighter opacity-30">No Performance Data</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
