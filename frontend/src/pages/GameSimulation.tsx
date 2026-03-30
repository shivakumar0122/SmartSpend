import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store';
import api from '../utils/api';
import HealthMeter from '../components/HealthMeter';
import XPBar from '../components/XPBar';
import LevelUpModal from '../components/LevelUpModal';
import FloatingImpact from '../components/FloatingImpact';
import { AlertCircle, IndianRupee, Heart, TrendingDown, ShieldAlert, ChevronRight, CalendarDays, Loader2, Coins, Sparkles } from 'lucide-react';

interface SimState {
  currentBalance: number;
  savings: number;
  expenses: number;
  debt: number;
  healthScore: number;
  stepIndex: number;
  monthCompleted: boolean;
}

interface Scenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: string;
  choices: {
    label: string;
    savingsChange: number;
    expenseChange: number;
    debtChange: number;
    healthChange: number;
    feedback: string;
  }[];
}

const rarityColors: Record<string, string> = {
  common: 'border-slate-500 text-slate-400',
  uncommon: 'border-blue-500 text-blue-400',
  rare: 'border-purple-500 text-purple-400',
  epic: 'border-amber-400 text-amber-400',
};

const WEEK_LABELS = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];

const GameSimulation = () => {
  const { user, updateUser } = useStore();
  const navigate = useNavigate();

  const [simState, setSimState] = useState<SimState | null>(null);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [weeklyFixed, setWeeklyFixed] = useState(0);
  const [outcome, setOutcome] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingScenario, setFetchingScenario] = useState(false);
  const [error, setError] = useState('');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [impact, setImpact] = useState<{ val: number, type: 'savings'|'debt'|'expense' } | null>(null);

  const fetchScenario = useCallback(async () => {
    setFetchingScenario(true);
    setOutcome(null);
    setError('');
    try {
      const res = await api.get('/game/scenario');
      if (res.data.monthCompleted) {
        navigate('/results');
        return;
      }
      setSimState(res.data.simState);
      setScenario(res.data.scenario);
      setWeeklyFixed(res.data.weeklyFixedDeducted);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to load scenario. Please try again.');
    } finally {
      setFetchingScenario(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (user && !user.budget?.income) {
      navigate('/setup');
    } else {
      fetchScenario();
    }
  }, []);

  const handleChoice = async (choiceIndex: number) => {
    if (!scenario || loading) return;
    setLoading(true);
    setError('');
    try {
      const prevLevel = user.level;
      const res = await api.post('/game/decision', { scenarioId: scenario.id, choiceIndex });
      
      setSimState(res.data.simState);
      setOutcome(res.data.outcome);
      
      // Impact popups
      if (res.data.outcome.savingsChange !== 0) setImpact({ val: res.data.outcome.savingsChange, type: 'savings' });
      else if (res.data.outcome.debtChange !== 0) setImpact({ val: res.data.outcome.debtChange, type: 'debt' });

      // Sync level & xp to store
      updateUser({ level: res.data.level, xp: res.data.xp });

      if (res.data.level > prevLevel) {
        setShowLevelUp(true);
      }

      if (res.data.monthCompleted) {
        // Short delay to show outcome before redirecting
        setTimeout(() => navigate('/results'), 3000);
      }
    } catch (e: any) {
      setError(e.response?.data?.message || 'Decision failed. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingScenario || !simState) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-emerald-400 animate-spin" />
        <p className="text-slate-400 font-medium text-lg">Loading your simulation...</p>
      </div>
    );
  }

  const stepLabels = WEEK_LABELS.slice(0, Math.min(4, simState.stepIndex + 1));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 relative overflow-hidden">
      {/* Background Animated Particles */}
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-20">
         {[...Array(15)].map((_, i) => (
           <motion.div
             key={i}
             animate={{ 
               y: [0, -window.innerHeight],
               rotate: 360,
               scale: [1, 1.2, 1]
             }}
             transition={{ 
               duration: 10 + Math.random() * 20, 
               repeat: Infinity,
               delay: Math.random() * 5
             }}
             className="absolute"
             style={{ left: `${Math.random() * 100}%`, top: '100%' }}
           >
             {i % 2 === 0 ? <Coins className="text-amber-500 w-6 h-6" /> : <Sparkles className="text-blue-400 w-4 h-4" />}
           </motion.div>
         ))}
      </div>

      {/* HUD */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-700 bg-slate-900/80 flex flex-col gap-1">
          <span className="text-xs text-slate-500 uppercase tracking-widest font-bold flex items-center gap-1"><CalendarDays className="w-3 h-3" />{WEEK_LABELS[simState.stepIndex] || 'Month End'}</span>
          <div className="flex gap-2 mt-1">
            {[0,1,2,3].map(i => (
              <div key={i} className={`h-2 flex-1 rounded-full ${i < simState.stepIndex ? 'bg-emerald-500' : i === simState.stepIndex ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'}`} />
            ))}
          </div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-slate-700 bg-slate-900/80">
          <span className="text-xs text-slate-500 uppercase tracking-widest font-bold flex items-center gap-1"><IndianRupee className="w-3 h-3" />Balance</span>
          <p className="text-2xl font-black text-white mt-1">₹{simState.currentBalance.toLocaleString('en-IN')}</p>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-slate-700 bg-slate-900/80">
          <span className="text-xs text-slate-500 uppercase tracking-widest font-bold flex items-center gap-1"><TrendingDown className="w-3 h-3 text-emerald-400" />Savings Vault</span>
          <p className="text-2xl font-black text-emerald-400 mt-1">₹{simState.savings.toLocaleString('en-IN')}</p>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-slate-700 bg-slate-900/80">
          <span className="text-xs text-slate-500 uppercase tracking-widest font-bold flex items-center gap-1"><ShieldAlert className="w-3 h-3 text-rose-400" />Debt</span>
          <p className={`text-2xl font-black mt-1 ${simState.debt > 0 ? 'text-rose-400' : 'text-slate-500'}`}>₹{simState.debt.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Progress bars */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-700 bg-slate-900/80 space-y-5">
        <HealthMeter score={simState.healthScore} />
        <XPBar level={user?.level || 1} currentXP={user?.xp || 0} />
      </div>

      {error && <div className="bg-rose-500/10 border border-rose-500/50 text-rose-400 p-4 rounded-2xl font-medium">{error}</div>}

      {/* Weekly fixed expenses notification */}
      {weeklyFixed > 0 && !outcome && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-slate-300">
            <strong className="text-amber-400">₹{weeklyFixed.toLocaleString('en-IN')}</strong> deducted for fixed weekly expenses (rent, bills, groceries).
          </span>
        </motion.div>
      )}

      {/* Outcome feedback */}
      <AnimatePresence>
        {outcome && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`p-6 rounded-2xl border-2 font-medium space-y-3 ${outcome.healthChange >= 0 ? 'border-emerald-500/60 bg-emerald-500/10' : 'border-amber-500/60 bg-amber-500/10'}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">💡</span>
              <div>
                <p className="font-bold text-white text-lg">Outcome: {outcome.choiceLabel}</p>
                <p className="text-slate-300">{outcome.feedback}</p>
              </div>
            </div>
            {outcome.warning && <p className="text-rose-400 text-sm bg-rose-500/10 p-3 rounded-xl border border-rose-500/30">{outcome.warning}</p>}
            <div className="flex flex-wrap gap-3 text-sm font-bold pt-1">
              {outcome.savingsChange !== 0 && <span className={`px-3 py-1.5 rounded-full ${outcome.savingsChange > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>Savings {outcome.savingsChange > 0 ? '+' : ''}₹{Math.abs(outcome.savingsChange).toLocaleString('en-IN')}</span>}
              {outcome.expenseChange !== 0 && <span className="px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-400">Expense +₹{outcome.expenseChange.toLocaleString('en-IN')}</span>}
              {outcome.debtChange !== 0 && <span className="px-3 py-1.5 rounded-full bg-rose-600/20 text-rose-400">Debt +₹{outcome.debtChange.toLocaleString('en-IN')}</span>}
              <span className={`px-3 py-1.5 rounded-full ${outcome.healthChange >= 0 ? 'bg-blue-500/20 text-blue-400' : 'bg-rose-500/20 text-rose-400'}`}>Health {outcome.healthChange >= 0 ? '+' : ''}{outcome.healthChange}</span>
            </div>

            {!simState.monthCompleted ? (
              <button onClick={fetchScenario} className="btn-primary mt-4 flex items-center gap-2 font-bold px-6 py-3 rounded-xl shadow-lg shadow-primary/30">
                Next Week <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex items-center gap-3 mt-2 text-emerald-400 font-bold text-lg animate-pulse">
                <span>🎉</span> Month Complete! Calculating results...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating UI Feedback */}
      <LevelUpModal level={user?.level || 1} show={showLevelUp} onClose={() => setShowLevelUp(false)} />
      {impact && <FloatingImpact show={!!impact} value={impact.val} type={impact.type} onComplete={() => setImpact(null)} />}

      {/* Scenario Card */}
      <AnimatePresence mode="wait">
        {!outcome && scenario && (
          <motion.div
            key={scenario.id}
            initial={{ opacity: 0, x: 200, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -200, scale: 0.8 }}
            whileHover={{ scale: 1.01 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className={`glass-panel rounded-3xl border-4 p-8 bg-slate-900/90 shadow-[0_0_50px_rgba(0,0,0,0.5)] ${rarityColors[scenario.rarity]?.split(' ')[0] || 'border-slate-700'}`}
          >
            <div className="flex items-start gap-5 mb-8">
              <div className="text-6xl">{scenario.icon}</div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-black text-white">{scenario.title}</h2>
                  <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${rarityColors[scenario.rarity] || ''} bg-slate-800`}>{scenario.rarity}</span>
                </div>
                <p className="text-lg text-slate-300">{scenario.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scenario.choices.map((choice, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChoice(idx)}
                  disabled={loading}
                  className="group relative text-left bg-slate-800/70 hover:bg-slate-700/80 border-2 border-slate-700 hover:border-emerald-500/50 rounded-2xl p-5 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed shadow-lg hover:shadow-emerald-500/10"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <p className="font-bold text-white text-lg mb-2">{choice.label}</p>
                      <div className="flex flex-wrap gap-2 text-xs font-bold">
                        {choice.savingsChange !== 0 && (
                          <span className={`px-2 py-0.5 rounded ${choice.savingsChange > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                            Savings {choice.savingsChange > 0 ? '+' : ''}₹{Math.abs(choice.savingsChange).toLocaleString('en-IN')}
                          </span>
                        )}
                        {choice.expenseChange !== 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                            Spend ₹{choice.expenseChange.toLocaleString('en-IN')}
                          </span>
                        )}
                        {choice.debtChange !== 0 && (
                          <span className="px-2 py-0.5 rounded bg-rose-600/20 text-rose-400">
                            Debt +₹{choice.debtChange.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded ${choice.healthChange >= 0 ? 'bg-blue-500/20 text-blue-400' : 'bg-red-500/20 text-red-400'}`}>
                          Health {choice.healthChange >= 0 ? '+' : ''}{choice.healthChange}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 shrink-0 mt-1 transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GameSimulation;
