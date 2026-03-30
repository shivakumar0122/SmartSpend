import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Smartphone, 
  Plane, 
  ShieldCheck, 
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Trophy
} from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import api from '../utils/api';
import { useStore } from '../store/store';
import GameResultAI from '../components/GameResultAI';

const GOALS = [
  { id: 'phone', title: 'New Smartphone', target: 50000, duration: 4, icon: Smartphone, color: 'from-blue-500 to-cyan-400' },
  { id: 'travel', title: 'Dream Vacation', target: 120000, duration: 4, icon: Plane, color: 'from-purple-500 to-pink-400' },
  { id: 'emergency', title: 'Emergency Fund', target: 80000, duration: 4, icon: ShieldCheck, color: 'from-emerald-500 to-teal-400' }
];

const SCENARIOS = [
  { text: "Your friends are going out for an expensive dinner. Do you join?", choices: [
    { label: "Skip dinner (Save ₹3,000)", impact: 3000, result: "Great discipline! Your savings grow." },
    { label: "Go out (Spend ₹3,000)", impact: -3000, result: "You had fun, but your goal is further away." }
  ]},
  { text: "A flash sale is offering 30% off on premium headphones. Do you buy?", choices: [
    { label: "Ignore sale (Save ₹10,000)", impact: 10000, result: "You avoided an impulse buy. Smart!" },
    { label: "Buy now (Spend ₹10,000)", impact: -10000, result: "They sound great, but your wallet is lighter." }
  ]},
  { text: "You have some spare time this week. Take a freelance gig?", choices: [
    { label: "Work gig (+₹15,000 Income)", impact: 15000, result: "Hard work pays off! Huge boost to your goal." },
    { label: "Rest and relax (No change)", impact: 0, result: "Rest is important, but no extra money earned." }
  ]},
  { text: "Final stretch! A minor bill came in. How to pay?", choices: [
    { label: "Use current balance (-₹5,000)", impact: -5000, result: "Necessary expense. You're almost there!" },
    { label: "Find a way to earn extra (+₹5,000)", impact: 5000, result: "Resourceful! You're finishing strong." }
  ]}
];

const SavingsGoalGame = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'select' | 'play' | 'result'>('select');
  const [selectedGoal, setSelectedGoal] = useState(GOALS[0]);
  const [currentSavings, setCurrentSavings] = useState(0);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [lastFeedback, setLastFeedback] = useState("");
  const [resultData, setResultData] = useState<any>(null);
  const { loadUser } = useStore();

  const progressPercent = Math.min(100, (currentSavings / selectedGoal.target) * 100);

  const handleChoice = async (impact: number, feedback: string) => {
    const finalSavings = currentSavings + impact;
    setCurrentSavings(finalSavings);
    setLastFeedback(feedback);
    if (currentWeek < 3) {
      setCurrentWeek(prev => prev + 1);
    } else {
      setStep('result');
      // Call API
      try {
        const res = await api.post('/game/complete', {
          gameId: 'savings',
          success: finalSavings >= selectedGoal.target,
          score: Math.min(100, Math.round((finalSavings / selectedGoal.target) * 100))
        });
        setResultData(res.data);
        loadUser(); // Sync Navbar
      } catch (err) {
        console.error("Failed to sync game results");
      }
    }
  };

  const isSuccess = currentSavings >= selectedGoal.target;

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto p-6 md:p-12">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
           <button onClick={() => navigate('/games')} className="p-3 bg-slate-800 rounded-2xl hover:bg-slate-700 transition-all">
              <ArrowLeft className="w-5 h-5" />
           </button>
           <h1 className="text-3xl font-black tracking-tighter">Savings Goal Challenge</h1>
        </div>

        <AnimatePresence mode="wait">
          {step === 'select' && (
            <motion.div key="select" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
               <p className="text-slate-400 mb-8 font-medium">Choose a target you want to save for. Can you reach it in 4 weeks?</p>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {GOALS.map(g => (
                    <button 
                      key={g.id}
                      onClick={() => setSelectedGoal(g)}
                      className={`p-8 rounded-[2.5rem] border-2 text-left transition-all ${
                        selectedGoal.id === g.id ? 'border-primary bg-primary/5 shadow-2xl shadow-primary/10' : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                       <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${g.color} flex items-center justify-center mb-6 shadow-xl`}>
                          <g.icon className="w-6 h-6 text-white" />
                       </div>
                       <h3 className="text-xl font-black mb-1">{g.title}</h3>
                       <p className="text-sm font-bold text-primary mb-4">Target: ₹{g.target.toLocaleString()}</p>
                       <p className="text-xs text-slate-500 font-medium">Time Limit: 4 Weeks</p>
                    </button>
                  ))}
               </div>
               <div className="mt-12 flex justify-center">
                  <button 
                    onClick={() => { setCurrentSavings(selectedGoal.target / 2); setStep('play'); }}
                    className="btn-primary px-12 py-4 rounded-2xl text-lg font-black tracking-widest flex items-center gap-3"
                  >
                     Start Saving <ChevronRight className="w-5 h-5" />
                  </button>
               </div>
            </motion.div>
          )}

          {step === 'play' && (
            <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
               {/* Goal Card */}
               <div className="glass-panel p-8 rounded-[2.5rem] border-2 border-slate-700/30 bg-slate-900/60 relative overflow-hidden">
                  <div className="flex justify-between items-center mb-6 relative z-10">
                     <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-2xl bg-gradient-to-br ${selectedGoal.color} shadow-lg`}>
                           <selectedGoal.icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                           <h2 className="text-2xl font-black">{selectedGoal.title}</h2>
                           <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Progress: {Math.round(progressPercent)}%</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <p className="text-3xl font-black text-primary">₹{currentSavings.toLocaleString()}</p>
                        <p className="text-[10px] font-bold text-slate-500">Target: ₹{selectedGoal.target.toLocaleString()}</p>
                     </div>
                  </div>

                  <div className="w-full h-4 bg-slate-800 rounded-full border border-slate-700 overflow-hidden mb-2">
                     <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        className={`h-full bg-gradient-to-r ${selectedGoal.color}`}
                     />
                  </div>
                  <div className="flex justify-between text-[10px] font-black text-slate-500 tracking-widest uppercase">
                     <span>Start</span>
                     <span>Goal Reach</span>
                  </div>
               </div>

               {/* Scenario Card */}
               <div className="glass-panel p-10 rounded-[2.5rem] border-2 border-primary/20 bg-slate-900/40 text-center">
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-4">Week {currentWeek + 1} Scenario</p>
                  <h3 className="text-2xl font-black text-white mb-10 leading-snug">{SCENARIOS[currentWeek].text}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {SCENARIOS[currentWeek].choices.map((c, i) => (
                       <button 
                         key={i}
                         onClick={() => handleChoice(c.impact, c.result)}
                         className="p-6 rounded-2xl border-2 border-slate-700 bg-slate-800/40 hover:bg-primary/10 hover:border-primary transition-all text-sm font-bold leading-relaxed"
                       >
                          {c.label}
                       </button>
                     ))}
                  </div>
               </div>

               {lastFeedback && (
                 <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                    <div className="px-6 py-3 rounded-full bg-slate-800 border border-slate-700 flex items-center gap-3 text-sm font-bold text-slate-300">
                       <TrendingUp className="w-4 h-4 text-emerald-400" />
                       {lastFeedback}
                    </div>
                 </motion.div>
               )}
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
               <div className={`inline-flex p-8 rounded-[3rem] ${isSuccess ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'} mb-8`}>
                  {isSuccess ? <Trophy className="w-20 h-20 animate-bounce" /> : <AlertCircle className="w-20 h-20" />}
               </div>
               <h2 className="text-5xl font-black tracking-tighter mb-4">
                  {isSuccess ? "Goal Achieved!" : "Goal Missed!"}
               </h2>
               <p className="text-slate-400 text-lg max-w-md mx-auto mb-10 font-medium leading-relaxed">
                  {isSuccess 
                    ? `Fantastic work! You saved ₹${currentSavings.toLocaleString()} and reached your target for the ${selectedGoal.title}.` 
                    : `You were short by ₹${(selectedGoal.target - currentSavings).toLocaleString()}. Don't worry, every setback is a learning opportunity!`}
               </p>

               {resultData && <GameResultAI 
                 advice={resultData.advice} 
                 xpEarned={resultData.xpEarned} 
                 leveledUp={resultData.leveledUp} 
                 newLevel={resultData.newLevel} 
               />}

               <div className="flex flex-col md:flex-row gap-4 justify-center">
                  <button onClick={() => navigate('/games')} className="btn-primary px-10 py-4 rounded-2xl text-lg font-black tracking-widest shadow-xl shadow-primary/20">
                     Back to Arcade
                  </button>
                  <button onClick={() => { setStep('select'); setCurrentSavings(0); setCurrentWeek(0); }} className="px-10 py-4 border-2 border-slate-700 hover:bg-slate-800 rounded-2xl text-lg font-black transition-all">
                     Try Again
                  </button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
};

export default SavingsGoalGame;
