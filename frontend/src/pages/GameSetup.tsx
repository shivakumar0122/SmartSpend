import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/store';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { Briefcase, GraduationCap, Home, Save, IndianRupee, CheckCircle } from 'lucide-react';

const PERSONA_INCOME: Record<string, { min: number; max: number; default: number; label: string }> = {
  'Student':              { min: 5000,  max: 20000,  default: 10000, label: '₹5,000 – ₹20,000 / month' },
  'Working Professional': { min: 30000, max: 100000, default: 50000, label: '₹30,000 – ₹1,00,000 / month' },
  'Young Family':         { min: 50000, max: 200000, default: 80000, label: '₹50,000 – ₹2,00,000 / month' },
};

const PERSONA_RATIOS: Record<string, { essentials: number; savings: number; lifestyle: number; emergency: number }> = {
  'Student':              { essentials: 0.50, savings: 0.15, lifestyle: 0.25, emergency: 0.10 },
  'Working Professional': { essentials: 0.45, savings: 0.25, lifestyle: 0.20, emergency: 0.10 },
  'Young Family':         { essentials: 0.55, savings: 0.20, lifestyle: 0.15, emergency: 0.10 },
};

const personas = [
  { id: 'Student', icon: GraduationCap, desc: 'Part-time income / allowance', color: 'from-blue-500 to-cyan-400', border: 'border-blue-500', glow: 'shadow-blue-500/30' },
  { id: 'Working Professional', icon: Briefcase, desc: 'Career income & investments', color: 'from-emerald-500 to-teal-400', border: 'border-emerald-500', glow: 'shadow-emerald-500/30' },
  { id: 'Young Family', icon: Home, desc: 'Household budgeting & future', color: 'from-purple-500 to-pink-400', border: 'border-purple-500', glow: 'shadow-purple-500/30' },
];

const GameSetup = () => {
  const { updateUser } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<'persona' | 'income' | 'budget'>('persona');
  const [selectedPersona, setSelectedPersona] = useState('Student');
  const [income, setIncome] = useState(10000);
  const [ratios, setRatios] = useState(PERSONA_RATIOS['Student']);
  const [error, setError] = useState('');

  // When persona changes, set income and ratios to defaults
  useEffect(() => {
    setIncome(PERSONA_INCOME[selectedPersona].default);
    setRatios(PERSONA_RATIOS[selectedPersona]);
  }, [selectedPersona]);

  const budget = {
    income,
    essentials: Math.round(income * ratios.essentials),
    savings: Math.round(income * ratios.savings),
    lifestyle: Math.round(income * ratios.lifestyle),
    emergency: Math.round(income * ratios.emergency),
  };

  const totalAllocated = budget.essentials + budget.savings + budget.lifestyle + budget.emergency;
  const remaining = income - totalAllocated;

  const updateRatio = (key: keyof typeof ratios, value: number) => {
    setRatios(prev => ({ ...prev, [key]: value / income }));
  };

  const handleSave = async () => {
    setError('');
    if (remaining < 0) {
      setError('Total allocation exceeds income. Please adjust the sliders.');
      return;
    }
    try {
      const res = await api.post('/game/budget', {
        persona: selectedPersona,
        income: budget.income,
        essentials: budget.essentials,
        savings: budget.savings,
        lifestyle: budget.lifestyle,
        emergency: budget.emergency,
      });
      updateUser(res.data.user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save budget.');
    }
  };

  const allocationCategories = [
    { key: 'essentials', label: 'Essentials (Rent, Food, Bills)', min: 0.35, max: 0.65, color: 'blue' },
    { key: 'savings', label: 'Savings & Investments', min: 0.05, max: 0.35, color: 'emerald' },
    { key: 'lifestyle', label: 'Lifestyle & Entertainment', min: 0.05, max: 0.35, color: 'pink' },
    { key: 'emergency', label: 'Emergency Fund', min: 0.03, max: 0.15, color: 'amber' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 py-10 relative">
      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4 mb-12">
        {[['persona', '1', 'Choose Class'], ['income', '2', 'Set Income'], ['budget', '3', 'Allocate Budget']].map(([id, num, label]) => (
          <div key={id} className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
              step === id ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' :
              ['income', 'budget'].indexOf(step as string) > ['income', 'budget'].indexOf(id as string) || (step === 'budget' && id === 'persona') || (step !== 'persona' && id === 'persona') ? 'bg-emerald-900 border-emerald-500 text-emerald-400' :
              'bg-slate-800 border-slate-600 text-slate-500'
            }`}>{num}</div>
            <span className={`text-sm font-semibold hidden md:block ${step === id ? 'text-emerald-400' : 'text-slate-500'}`}>{label}</span>
            {id !== 'budget' && <div className="w-8 h-px bg-slate-700 hidden md:block" />}
          </div>
        ))}
      </div>

      {/* STEP 1: Persona */}
      {step === 'persona' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-black text-center text-white mb-3">Choose Your Class</h1>
          <p className="text-center text-slate-400 mb-10">Your persona determines realistic income ranges and budget defaults.</p>
          
          <div className="grid md:grid-cols-3 gap-6">
            {personas.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`relative group rounded-3xl p-8 border-2 text-left transition-all duration-300 overflow-hidden ${
                  selectedPersona === p.id
                    ? `${p.border} bg-slate-800 shadow-2xl ${p.glow} scale-105`
                    : 'border-slate-700 bg-slate-900/60 hover:border-slate-500 hover:scale-102'
                }`}
              >
                <div className={`absolute -top-6 -right-6 w-28 h-28 rounded-full bg-gradient-to-br ${p.color} opacity-20 group-hover:opacity-30 transition-opacity blur-2xl`} />
                
                <div className={`inline-flex p-4 mb-6 rounded-2xl bg-gradient-to-br ${p.color} shadow-xl`}>
                  <p.icon className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="font-black text-2xl text-white mb-2">{p.id}</h3>
                <p className="text-slate-400 text-sm mb-4">{p.desc}</p>
                <p className={`text-xs font-bold tracking-widest uppercase ${selectedPersona === p.id ? 'text-emerald-400' : 'text-slate-600'}`}>
                  {PERSONA_INCOME[p.id].label}
                </p>
                
                {selectedPersona === p.id && (
                  <div className="absolute top-4 right-4">
                    <CheckCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="flex justify-end mt-10">
            <button onClick={() => setStep('income')} className="btn-primary px-10 py-4 text-lg font-bold rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2">
              Next: Set Income →
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 2: Income */}
      {step === 'income' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-black text-center text-white mb-3">Set Your Monthly Income</h1>
          <p className="text-center text-slate-400 mb-10">Realistic range for <span className="text-emerald-400 font-bold">{selectedPersona}</span>: {PERSONA_INCOME[selectedPersona].label}</p>
          
          <div className="glass-panel rounded-3xl border border-slate-700 p-10 bg-slate-900/80">
            <div className="flex items-center justify-center gap-4 mb-10">
              <IndianRupee className="w-12 h-12 text-emerald-400" />
              <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-300">
                {income.toLocaleString('en-IN')}
              </span>
            </div>

            <input
              type="range"
              min={PERSONA_INCOME[selectedPersona].min}
              max={PERSONA_INCOME[selectedPersona].max}
              step={selectedPersona === 'Student' ? 500 : 2500}
              value={income}
              onChange={(e) => setIncome(Number(e.target.value))}
              className="w-full h-4 rounded-xl appearance-none bg-slate-800 border border-slate-700 cursor-pointer accent-emerald-500"
            />
            
            <div className="flex justify-between mt-3 text-sm text-slate-500 font-medium">
              <span>₹{PERSONA_INCOME[selectedPersona].min.toLocaleString('en-IN')}</span>
              <span>₹{PERSONA_INCOME[selectedPersona].max.toLocaleString('en-IN')}</span>
            </div>

            <div className="mt-8 p-6 bg-slate-800/60 rounded-2xl border border-slate-700">
              <p className="text-slate-400 text-sm font-medium">Estimated monthly breakdown (auto-calculated):</p>
              <div className="grid grid-cols-2 gap-4 mt-4">
                {Object.entries(PERSONA_RATIOS[selectedPersona]).map(([key, ratio]) => (
                  <div key={key} className="flex justify-between items-center">
                    <span className="text-slate-400 capitalize text-sm">{key}:</span>
                    <span className="font-bold text-white">₹{Math.round(income * ratio).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-between mt-10">
            <button onClick={() => setStep('persona')} className="px-8 py-4 font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 transition-all">← Back</button>
            <button onClick={() => setStep('budget')} className="btn-primary px-10 py-4 text-lg font-bold rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">Next: Allocate Budget →</button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: Budget Allocation */}
      {step === 'budget' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-black text-center text-white mb-3">Allocate Your Budget</h1>
          <p className="text-center text-slate-400 mb-10">Adjust the sliders to split your <span className="text-emerald-400 font-bold">₹{income.toLocaleString('en-IN')}</span> monthly income.</p>

          <div className="glass-panel rounded-3xl border border-slate-700 p-8 bg-slate-900/80 space-y-7 mb-8">
            {allocationCategories.map((cat) => {
              const currentAmount = Math.round(income * ratios[cat.key as keyof typeof ratios]);
              const minAmount = Math.round(income * cat.min);
              const maxAmount = Math.round(income * cat.max);
              return (
                <div key={cat.key} className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/80">
                  <div className="flex justify-between items-center mb-4">
                    <label className="font-bold text-white flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full bg-${cat.color}-500 shadow-[0_0_6px] shadow-${cat.color}-500/60`}></span>
                      {cat.label}
                    </label>
                    <span className={`font-mono text-xl font-black text-${cat.color}-400 bg-slate-900 px-4 py-1.5 rounded-xl border border-slate-700`}>
                      ₹{currentAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={minAmount}
                    max={maxAmount}
                    step={500}
                    value={currentAmount}
                    onChange={(e) => updateRatio(cat.key as keyof typeof ratios, Number(e.target.value))}
                    className={`w-full h-3 rounded-xl appearance-none bg-slate-900 border border-slate-700 cursor-pointer accent-${cat.color}-500`}
                  />
                  <div className="flex justify-between mt-1 text-xs text-slate-600">
                    <span>Min ₹{minAmount.toLocaleString('en-IN')} ({Math.round(cat.min * 100)}%)</span>
                    <span>Max ₹{maxAmount.toLocaleString('en-IN')} ({Math.round(cat.max * 100)}%)</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Remaining / Balance Bar */}
          <div className={`p-6 rounded-2xl border-2 flex justify-between items-center mb-6 transition-all ${remaining < 0 ? 'border-rose-500 bg-rose-500/10' : remaining === 0 ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-600 bg-slate-800/60'}`}>
            <div>
              <p className="font-bold text-white">Unallocated Funds</p>
              {remaining < 0 && <p className="text-rose-400 text-sm mt-1 font-semibold">Over budget by ₹{Math.abs(remaining).toLocaleString('en-IN')}</p>}
              {remaining === 0 && <p className="text-emerald-400 text-sm mt-1 font-semibold">✓ Perfectly balanced</p>}
            </div>
            <span className={`text-4xl font-black font-mono ${remaining < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              ₹{remaining.toLocaleString('en-IN')}
            </span>
          </div>

          {error && <p className="text-rose-400 text-center font-medium mb-4">{error}</p>}

          <div className="flex justify-between">
            <button onClick={() => setStep('income')} className="px-8 py-4 font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 transition-all">← Back</button>
            <button
              onClick={handleSave}
              disabled={remaining < 0}
              className="group relative inline-flex items-center px-10 py-4 text-lg font-extrabold text-slate-900 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(16,185,129,0.4)] gap-3"
            >
              <Save className="w-6 h-6" />
              Start Simulation!
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default GameSetup;
