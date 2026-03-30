import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Landmark,
  CandlestickChart,
  Coins,
  ShieldCheck,
  AlertTriangle,
  Flame,
  ChevronRight,
  RotateCcw,
  Percent
} from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import api from '../utils/api';
import { useStore } from '../store/store';
import GameResultAI from '../components/GameResultAI';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const TOTAL_CAPITAL = 10000;

const InvestmentSimulator = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'setup' | 'result'>('setup');
  const [allocation, setAllocation] = useState({ fd: 3000, stocks: 5000, crypto: 2000 });
  const [simulationData, setSimulationData] = useState<any>(null);
  const [resultData, setResultData] = useState<any>(null);
  const { loadUser } = useStore();

  const totalAllocated = allocation.fd + allocation.stocks + allocation.crypto;
  const remaining = TOTAL_CAPITAL - totalAllocated;

  const handleSimulate = () => {
    // FD: 6-8% gain
    // Stocks: -15 to +35% gain
    // Crypto: -80 to +300% gain
    
    const fdReturn = 1.07; // 7%
    const stockReturn = 0.85 + (Math.random() * 0.5); // -15% to +35%
    const cryptoReturn = 0.2 + (Math.random() * 3.8); // -80% to +300%

    const finalFd = allocation.fd * fdReturn;
    const finalStocks = allocation.stocks * stockReturn;
    const finalCrypto = allocation.crypto * cryptoReturn;

    const finalTotal = finalFd + finalStocks + finalCrypto;
    const gainLoss = ((finalTotal - TOTAL_CAPITAL) / TOTAL_CAPITAL) * 100;

    // Generate Chart Data (6 months)
    const labels = ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'];
    const dataPoints = [TOTAL_CAPITAL];
    let current = TOTAL_CAPITAL;
    for (let i = 1; i <= 5; i++) {
        const volatility = (finalTotal - TOTAL_CAPITAL) / 5;
        current += volatility + (Math.random() * 500 - 250);
        dataPoints.push(Math.max(0, current));
    }
    dataPoints[5] = finalTotal;

    setSimulationData({
      finalTotal,
      gainLoss,
      chartData: {
        labels,
        datasets: [{
          label: 'Portfolio Value (₹)',
          data: dataPoints,
          borderColor: gainLoss >= 0 ? '#10b981' : '#f43f5e',
          backgroundColor: gainLoss >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 6,
          pointBackgroundColor: gainLoss >= 0 ? '#10b981' : '#f43f5e',
        }]
      }
    });

    setStep('result');

    // Call API
    try {
      api.post('/game/complete', {
        gameId: 'invest',
        success: gainLoss >= 0,
        score: Math.min(100, Math.max(0, 50 + Math.round(gainLoss)))
      }).then(res => {
        setResultData(res.data);
        loadUser();
      });
    } catch (err) {
      console.error("Failed to sync investment results");
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto p-6 md:p-12">
        <div className="flex items-center gap-4 mb-12">
           <button onClick={() => navigate('/games')} className="p-3 bg-slate-800 rounded-2xl hover:bg-slate-700 transition-all">
              <ArrowLeft className="w-5 h-5" />
           </button>
           <h1 className="text-3xl font-black tracking-tighter">Investment Strategy Sim</h1>
        </div>

        <AnimatePresence mode="wait">
          {step === 'setup' && (
            <motion.div key="setup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
               <div className="text-center mb-16">
                  <div className="inline-flex p-4 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest mb-6 px-6">
                     Invest ₹{TOTAL_CAPITAL.toLocaleString()}
                  </div>
                  <h2 className="text-5xl font-black text-white mb-4 tracking-tighter">Allocate Your Capital</h2>
                  <p className="text-slate-400 text-lg max-w-xl mx-auto font-medium">Split your ₹{TOTAL_CAPITAL} across different risk levels to see how your wealth grows over time.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                  {/* Fixed Deposit */}
                  <div className="glass-panel p-8 rounded-[2.5rem] border-2 border-slate-700/50 bg-slate-900 shadow-2xl">
                     <div className="flex justify-between items-center mb-6">
                        <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-400">
                           <Landmark className="w-6 h-6" />
                        </div>
                        <span className="flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/20">
                           <ShieldCheck className="w-3 h-3" /> Safe Risk
                        </span>
                     </div>
                     <h3 className="text-xl font-black text-white mb-2 tracking-tight uppercase">Fixed Deposit</h3>
                     <p className="text-xs text-slate-500 mb-8 font-medium italic">Stable growth, zero risk. Expect ~7% p.a.</p>
                     
                     <div className="flex flex-col gap-4">
                        <div className="flex justify-between text-xs font-black tracking-widest text-slate-400 mb-1 uppercase">
                           <span>Allocation</span>
                           <span>₹{allocation.fd}</span>
                        </div>
                        <input 
                           type="range" min={0} max={TOTAL_CAPITAL} step={500}
                           value={allocation.fd} 
                           onChange={(e) => setAllocation(prev => ({ ...prev, fd: Number(e.target.value) }))}
                           className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                        />
                     </div>
                  </div>

                  {/* Stocks */}
                  <div className="glass-panel p-8 rounded-[2.5rem] border-2 border-slate-700/50 bg-slate-900 shadow-2xl translate-y-2">
                     <div className="flex justify-between items-center mb-6">
                        <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-400">
                           <CandlestickChart className="w-6 h-6" />
                        </div>
                        <span className="flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-blue-500 bg-blue-500/5 px-3 py-1 rounded-full border border-blue-500/20">
                           <AlertTriangle className="w-3 h-3" /> Medium Risk
                        </span>
                     </div>
                     <h3 className="text-xl font-black text-white mb-2 tracking-tight uppercase">Blue-Chip Stocks</h3>
                     <p className="text-xs text-slate-500 mb-8 font-medium italic">Volatile markets but higher growth potential.</p>
                     
                     <div className="flex flex-col gap-4">
                        <div className="flex justify-between text-xs font-black tracking-widest text-slate-400 mb-1 uppercase">
                           <span>Allocation</span>
                           <span>₹{allocation.stocks}</span>
                        </div>
                        <input 
                           type="range" min={0} max={TOTAL_CAPITAL} step={500}
                           value={allocation.stocks} 
                           onChange={(e) => setAllocation(prev => ({ ...prev, stocks: Number(e.target.value) }))}
                           className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                     </div>
                  </div>

                  {/* Crypto */}
                  <div className="glass-panel p-8 rounded-[2.5rem] border-2 border-slate-700/50 bg-slate-900 shadow-2xl">
                     <div className="flex justify-between items-center mb-6">
                        <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-500">
                           <Coins className="w-6 h-6" />
                        </div>
                        <span className="flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-rose-500 bg-rose-500/5 px-3 py-1 rounded-full border border-rose-500/20">
                           <Flame className="w-3 h-3" /> High Risk
                        </span>
                     </div>
                     <h3 className="text-xl font-black text-white mb-2 tracking-tight uppercase">Cryptocurrency</h3>
                     <p className="text-xs text-slate-500 mb-8 font-medium italic">Extreme volatility. High reward or total loss.</p>
                     
                     <div className="flex flex-col gap-4">
                        <div className="flex justify-between text-xs font-black tracking-widest text-slate-400 mb-1 uppercase">
                           <span>Allocation</span>
                           <span>₹{allocation.crypto}</span>
                        </div>
                        <input 
                           type="range" min={0} max={TOTAL_CAPITAL} step={500}
                           value={allocation.crypto} 
                           onChange={(e) => setAllocation(prev => ({ ...prev, crypto: Number(e.target.value) }))}
                           className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                     </div>
                  </div>
               </div>

               <div className={`p-8 rounded-[2.5rem] border-2 flex flex-col md:flex-row justify-between items-center transition-all ${remaining < 0 ? 'border-rose-500 bg-rose-500/5' : remaining === 0 ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-700 bg-slate-900/40'}`}>
                  <div className="mb-4 md:mb-0">
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Unallocated Capital</p>
                     <p className={`text-3xl font-black ${remaining < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>₹{remaining.toLocaleString()}</p>
                     {remaining < 0 && <p className="text-[10px] font-bold text-rose-500 mt-1 italic tracking-widest uppercase">Over-allocated by ₹{Math.abs(remaining).toLocaleString()}</p>}
                  </div>
                  <button 
                    disabled={remaining < 0 || totalAllocated === 0}
                    onClick={handleSimulate}
                    className="btn-primary flex items-center gap-3 px-12 py-5 rounded-2xl text-lg font-black tracking-widest disabled:opacity-30 disabled:grayscale transition-all shadow-2xl shadow-primary/30"
                  >
                     Run Simulation <ChevronRight className="w-5 h-5" />
                  </button>
               </div>
            </motion.div>
          )}

          {step === 'result' && simulationData && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-10">
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 space-y-6">
                     <div className="glass-panel p-10 rounded-[3rem] border-2 border-slate-700 bg-slate-900/60 shadow-2xl flex flex-col items-center text-center">
                        <div className={`p-8 rounded-full ${simulationData.gainLoss >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'} mb-8 shadow-xl`}>
                           <span className="text-4xl font-black font-mono">
                              {simulationData.gainLoss >= 0 ? '+' : ''}{Math.round(simulationData.gainLoss)}%
                           </span>
                        </div>
                        <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Simulation Success</h3>
                        <p className="text-slate-400 font-medium mb-10 italic leading-relaxed">Over the simulated period, your diversified strategy resulted in a {simulationData.gainLoss >= 0 ? 'gain' : 'loss'} of ₹{Math.round(Math.abs(simulationData.finalTotal - TOTAL_CAPITAL)).toLocaleString()}.</p>
                        
                        {resultData && <GameResultAI 
                           advice={resultData.advice} 
                           xpEarned={resultData.xpEarned} 
                           leveledUp={resultData.leveledUp} 
                           newLevel={resultData.newLevel} 
                        />}

                        <div className="w-full pt-8 border-t border-slate-800 mt-8">
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Final Portfolio Value</p>
                           <p className={`text-4xl font-black ${simulationData.gainLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>₹{Math.round(simulationData.finalTotal).toLocaleString()}</p>
                        </div>
                     </div>

                     <button onClick={() => { setStep('setup'); setResultData(null); }} className="w-full flex items-center justify-center gap-3 py-6 border-2 border-slate-700 hover:bg-slate-800 bg-slate-900 rounded-[2rem] text-lg font-black transition-all shadow-lg active:scale-95">
                        <RotateCcw className="w-5 h-5" /> Re-allocate Funds
                     </button>
                     <button onClick={() => navigate('/games')} className="w-full btn-primary flex items-center justify-center gap-3 py-6 rounded-[2rem] text-lg font-black shadow-2xl shadow-primary/30 active:scale-95">
                        Back to Arcade
                     </button>
                  </div>

                  <div className="lg:col-span-2">
                     <div className="glass-panel p-10 rounded-[3rem] border-2 border-slate-700 bg-slate-950/40 h-full shadow-3xl">
                        <div className="flex justify-between items-center mb-10">
                           <div>
                              <h3 className="text-3xl font-black tracking-tighter">Performance Projection</h3>
                              <p className="text-sm text-slate-500 font-medium">Estimated value trend over 6 months of volatility.</p>
                           </div>
                           <div className="flex items-center gap-2 bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700">
                              <Percent className="w-4 h-4 text-primary" />
                              <span className="text-xs font-black uppercase text-white tracking-widest">Year Proj.</span>
                           </div>
                        </div>
                        
                        <div className="h-[400px]">
                           <Line 
                              data={simulationData.chartData}
                              options={{
                                 responsive: true,
                                 maintainAspectRatio: false,
                                 scales: {
                                    y: {
                                       grid: { color: 'rgba(255,255,255,0.05)' },
                                       ticks: { color: '#64748b', font: { weight: 'bold', size: 10 } }
                                    },
                                    x: {
                                       grid: { display: false },
                                       ticks: { color: '#64748b', font: { weight: 'bold', size: 10 } }
                                    }
                                 },
                                 plugins: {
                                    legend: { display: false }
                                 }
                              }}
                           />
                        </div>

                        <div className="mt-12 grid grid-cols-3 gap-6">
                           <div className="flex flex-col items-center">
                              <span className="text-[8px] font-black uppercase text-slate-500 mb-2">Stability</span>
                              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                                 <div className="h-full bg-emerald-500" style={{ width: '90%' }} />
                              </div>
                           </div>
                           <div className="flex flex-col items-center">
                              <span className="text-[8px] font-black uppercase text-slate-500 mb-2">Growth Level</span>
                              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                                 <div className="h-full bg-blue-500" style={{ width: '60%' }} />
                              </div>
                           </div>
                           <div className="flex flex-col items-center">
                              <span className="text-[8px] font-black uppercase text-slate-500 mb-2">High Risk Vol.</span>
                              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                                 <div className="h-full bg-amber-500" style={{ width: '30%' }} />
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
};

export default InvestmentSimulator;
