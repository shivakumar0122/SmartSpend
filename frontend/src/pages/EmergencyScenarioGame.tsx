import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  AlertCircle, 
  ArrowLeft,
  Activity,
  Briefcase,
  Plane,
  HeartPulse,
  ShieldAlert,
  ChevronRight,
  TrendingDown,
  BrainCircuit,
  RotateCcw
} from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import api from '../utils/api';
import { useStore } from '../store/store';
import GameResultAI from '../components/GameResultAI';

const SCENARIOS = [
  {
    id: 'medical',
    title: 'Medical Emergency',
    desc: 'A family member needs urgent surgery. The insurance doesn\'t cover the upfront cost of ₹50,000.',
    icon: HeartPulse,
    options: [
      { label: 'Use Savings', impact: { savings: -50000, debt: 0, health: 10 }, feedback: 'Safe move. You saved on interest but your cushion is gone.', mood: 'Emotional' },
      { label: 'Take Medical Loan', impact: { savings: 0, debt: 55000, health: -5 }, feedback: 'Risky. You preserved cash but now have high-interest debt.', mood: 'Risky' },
      { label: 'Split (Savings + Loan)', impact: { savings: -25000, debt: 27000, health: 5 }, feedback: 'Balanced. You managed the crisis while keeping some liquidity.', mood: 'Strategic' }
    ]
  },
  {
    id: 'jobloss',
    title: 'Unexpected Layoff',
    desc: 'Your company is downsizing. You\'ve been laid off with 1 month of severance pay.',
    icon: Briefcase,
    options: [
      { label: 'Drastic Cuts', impact: { savings: -5000, debt: 0, health: 15 }, feedback: 'Excellent! You reduced expenses to survival mode immediately.', mood: 'Disciplined' },
      { label: 'Credit Card (30% Int)', impact: { savings: 0, debt: 15000, health: -20 }, feedback: 'Dangerous! Credit card debt is an emergency of its own.', mood: 'Critical' },
      { label: 'Personal Loan', impact: { savings: 0, debt: 10000, health: -10 }, feedback: 'Acceptable. A low-interest loan is better than credit cards.', mood: 'Cautious' }
    ]
  },
  {
    id: 'travel',
    title: 'Family Crisis Travel',
    desc: 'An urgent family matter requires you to fly halfway across the country. Costs: ₹40,000.',
    icon: Plane,
    options: [
      { label: 'Use Emergency Fund', impact: { savings: -40000, debt: 0, health: 20 }, feedback: 'This is why you have a fund! Smart preparedness.', mood: 'Very Wise' },
      { label: 'Borrow from Friend', impact: { savings: 0, debt: 40000, health: -5 }, feedback: 'Relationships shouldn\'t be your emergency fund.', mood: 'Socially Risky' },
      { label: 'Ignore (Don\'t Go)', impact: { savings: 0, debt: 0, health: -40 }, feedback: 'Missed responsibility. Financial health is high, but priority logic is low.', mood: 'Avoidant' }
    ]
  }
];

const EmergencyScenarioGame = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [step, setStep] = useState<'play' | 'result'>('play');
  const [history, setHistory] = useState<any[]>([]);
  const [stats, setStats] = useState({ savingsChange: 0, debtIncrease: 0, healthImpact: 0 });
  const [resultData, setResultData] = useState<any>(null);
  const { loadUser } = useStore();

  const currentScenario = SCENARIOS[currentIndex];

  const handleChoice = (option: any) => {
    const newStats = {
      savingsChange: stats.savingsChange + option.impact.savings,
      debtIncrease: stats.debtIncrease + option.impact.debt,
      healthImpact: stats.healthImpact + option.impact.health
    };
    setStats(newStats);
    setHistory(prev => [...prev, { scenario: currentScenario.title, choice: option.label, feedback: option.feedback, mood: option.mood }]);

    if (currentIndex < SCENARIOS.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setStep('result');
      // Sync results with AI Advisor
      try {
        api.post('/game/complete', {
          gameId: 'emergency',
          success: newStats.healthImpact > 0,
          score: Math.max(0, 50 + newStats.healthImpact)
        }).then(res => {
          setResultData(res.data);
          loadUser();
        });
      } catch (err) {
        console.error("Failed to sync crisis results");
      }
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto p-6 md:p-12">
        <div className="flex items-center gap-4 mb-12">
           <button onClick={() => navigate('/games')} className="p-3 bg-slate-800 rounded-2xl hover:bg-slate-700 transition-all">
              <ArrowLeft className="w-5 h-5" />
           </button>
           <h1 className="text-3xl font-black tracking-tighter">Emergency Preparedness</h1>
        </div>

        <AnimatePresence mode="wait">
          {step === 'play' && (
            <motion.div key="play" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
               <div className="flex justify-between items-center px-2">
                  <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest border border-rose-500/20 px-3 py-1 rounded-full bg-rose-500/5 flex items-center gap-2">
                     <AlertCircle className="w-3 h-3" /> Crisis {currentIndex + 1} of {SCENARIOS.length}
                  </span>
                  <div className="flex gap-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">
                     <span>Health Ref: <span className={stats.healthImpact >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{stats.healthImpact}</span></span>
                     <span>Total Debt: <span className="text-rose-400">₹{stats.debtIncrease}</span></span>
                  </div>
               </div>

               <div className="glass-panel p-10 rounded-[3rem] border-2 border-slate-700 bg-slate-900/40 relative overflow-hidden text-center">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500 opacity-20" />
                  
                  <div className="p-8 bg-slate-800/80 rounded-[2rem] w-fit mx-auto mb-10 shadow-2xl border border-slate-700">
                     <currentScenario.icon className="w-16 h-16 text-rose-500" />
                  </div>
                  
                  <h2 className="text-4xl font-black text-white mb-4 tracking-tight">{currentScenario.title}</h2>
                  <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-12 font-medium leading-relaxed italic">{currentScenario.desc}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     {currentScenario.options.map((opt, i) => (
                        <button 
                          key={i}
                          onClick={() => handleChoice(opt)}
                          className="flex flex-col items-center justify-center gap-4 p-8 rounded-[2rem] border-2 border-slate-700 bg-slate-800/20 hover:bg-white hover:text-slate-900 hover:border-white transition-all group"
                        >
                           <span className="text-sm font-black uppercase tracking-widest">{opt.label}</span>
                           <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                     ))}
                  </div>
               </div>
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
               <div className="text-center py-10 bg-slate-900/60 rounded-[3rem] border border-slate-800 p-12">
                  <div className="p-10 bg-rose-500/10 rounded-full mb-10 w-fit mx-auto">
                     <ShieldAlert className="w-20 h-20 text-rose-500 animate-pulse" />
                  </div>
                  <h2 className="text-5xl font-black tracking-tighter mb-4">Post-Crisis Analysis</h2>
                  <p className="text-slate-400 text-lg max-w-md mx-auto mb-12 font-medium underline decoration-rose-500/40">
                     Surviving emergencies is about strategy, not luck. Here is your evaluation.
                  </p>

                  {resultData && <GameResultAI 
                    advice={resultData.advice} 
                    xpEarned={resultData.xpEarned} 
                    leveledUp={resultData.leveledUp} 
                    newLevel={resultData.newLevel} 
                  />}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-16">
                     <div className="p-6 bg-slate-800/40 rounded-3xl border border-slate-700">
                        <TrendingDown className="w-6 h-6 text-rose-400 mb-3 mx-auto" />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Savings Drained</p>
                        <p className="text-2xl font-black text-rose-400">₹{Math.abs(stats.savingsChange).toLocaleString()}</p>
                     </div>
                     <div className="p-6 bg-slate-800/40 rounded-3xl border border-slate-700">
                        <Activity className="w-6 h-6 text-amber-400 mb-3 mx-auto" />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Debt Incurred</p>
                        <p className="text-2xl font-black text-amber-400">₹{stats.debtIncrease.toLocaleString()}</p>
                     </div>
                     <div className="p-6 bg-slate-800/40 rounded-3xl border border-slate-700">
                        <BrainCircuit className="w-6 h-6 text-blue-400 mb-3 mx-auto" />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Health Result</p>
                        <p className={`text-2xl font-black ${stats.healthImpact >= 10 ? 'text-emerald-400' : 'text-rose-400'}`}>{stats.healthImpact > 0 ? '+' : ''}{stats.healthImpact}</p>
                     </div>
                  </div>

                  <div className="space-y-4 text-left max-w-2xl mx-auto">
                     {history.map((h, i) => (
                        <div key={i} className="flex gap-4 p-5 bg-slate-800/20 rounded-2xl border border-slate-700/50">
                           <div className="shrink-0 p-3 bg-slate-800 rounded-xl">
                              <span className="text-xs font-black text-primary">0{i+1}</span>
                           </div>
                           <div>
                              <div className="flex justify-between mb-1">
                                 <h4 className="text-sm font-black text-white">{h.scenario}</h4>
                                 <span className="text-[9px] font-black uppercase text-primary tracking-widest">{h.mood}</span>
                              </div>
                              <p className="text-[11px] text-slate-400 italic">"I chose to: {h.choice}" — {h.feedback}</p>
                           </div>
                        </div>
                     ))}
                  </div>

                  <div className="flex flex-col md:flex-row gap-6 justify-center mt-12">
                     <button onClick={() => navigate('/games')} className="btn-primary px-12 py-5 rounded-2xl text-lg font-black tracking-widest shadow-2xl shadow-primary/20">
                        Back to Arcade
                     </button>
                     <button onClick={() => { setStep('play'); setCurrentIndex(0); setStats({ savingsChange: 0, debtIncrease: 0, healthImpact: 0 }); setHistory([]); setResultData(null); }} className="px-12 py-5 border-2 border-slate-700 bg-slate-800/40 hover:bg-slate-800 rounded-2xl text-lg font-black flex items-center gap-3 transition-all">
                        <RotateCcw className="w-5 h-5" /> Retry Emergency
                     </button>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
};

export default EmergencyScenarioGame;
