import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store';
import api from '../utils/api';
import { CheckCircle2, ArrowRight } from 'lucide-react';

const Level1Game = () => {
  const [step, setStep] = useState(1);
  const [score, setScore] = useState(100);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const { updateUser } = useStore();
  const navigate = useNavigate();

  const handleChoice = (isGood: boolean) => {
    if (!isGood) setScore(prev => prev - 20);
    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      completeLevel();
    }
  };

  const completeLevel = async () => {
    setLoading(true);
    try {
      const finalScore = score;
      let decisions = "Excellent budgeting.";
      if (finalScore < 80) decisions = "Needs improvement on impulse control.";
      if (finalScore < 60) decisions = "High risk behavior detected.";

      const res = await api.post('/auth/level1/complete', {
        score: finalScore,
        status: finalScore >= 60 ? 'Passed' : 'Failed',
        decisions
      });
      
      updateUser(res.data);
      setStep(4); // Success screen
      setMessage("Level 1 Completed Successfully!");
    } catch (err: any) {
      console.error(err);
      setMessage("Failed to save progress.");
    } finally {
      setLoading(false);
    }
  };

  const scenarios = [
    {
      title: "Payday: The 50/30/20 Rule",
      desc: "You just got paid $3000. How do you allocate it?",
      choices: [
        { text: "Save $600 (20%), strict budget rules", good: true },
        { text: "Spend $1500 immediately on shopping", good: false }
      ]
    },
    {
      title: "Surprise Expense",
      desc: "Your car needs a $400 repair. What's your move?",
      choices: [
        { text: "Use emergency fund", good: true },
        { text: "Put it on a high-interest credit card", good: false }
      ]
    },
    {
      title: "Investment Opportunity",
      desc: "A friend tells you about a 'guaranteed' 500% return crypto token.",
      choices: [
        { text: "Politely decline, stick to index funds", good: true },
        { text: "YOLO your entire savings mask", good: false }
      ]
    }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 relative flex flex-col items-center min-h-[80vh]">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <h1 className="text-4xl font-extrabold text-white mb-2">Level 1: Financial Baseline</h1>
        <p className="text-slate-400">Complete this module to unlock the full SmartSpend Dashboard.</p>
      </motion.div>

      <div className="w-full">
        {step <= 3 && (
          <motion.div 
            key={`step-${step}`}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="glass-panel p-8 rounded-2xl relative border border-slate-700/50"
          >
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-bold text-slate-400">Scenario {step}/3</span>
              <span className="text-sm font-bold text-emerald-400">Current Score: {score}</span>
            </div>
            
            <h2 className="text-2xl font-black text-white mb-4">{scenarios[step-1].title}</h2>
            <p className="text-slate-300 text-lg mb-8">{scenarios[step-1].desc}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scenarios[step-1].choices.map((choice, i) => (
                <button 
                  key={i}
                  onClick={() => handleChoice(choice.good)}
                  className="p-6 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500 transition-all text-left flex items-start gap-4 group"
                >
                  <div className="w-6 h-6 rounded-full border-2 border-slate-500 group-hover:border-blue-400 flex items-center justify-center shrink-0 mt-0.5" />
                  <span className="text-slate-200 font-medium">{choice.text}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {step === 4 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="glass-panel p-10 rounded-2xl text-center border border-emerald-500/30 bg-emerald-500/5"
            >
              <div className="w-24 h-24 rounded-full bg-emerald-500/20 mx-auto flex items-center justify-center mb-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-400" />
              </div>
              <h2 className="text-3xl font-black text-white mb-2">{message}</h2>
              <p className="text-slate-400 text-lg mb-8">You achieved a score of <span className="text-emerald-400 font-bold">{score}/100</span>. Dashboard unlocked.</p>
              
              <button onClick={() => navigate('/dashboard')} className="btn-primary w-full md:w-auto inline-flex items-center justify-center gap-2">
                Enter Dashboard <ArrowRight className="w-5 h-5"/>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Level1Game;
