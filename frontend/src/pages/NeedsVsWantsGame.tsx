import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  ArrowLeft,
  Timer,
  CheckCircle2,
  XCircle,
  TrendingDown,
  RotateCcw,
  Star,
  Zap,
  TrendingUp
} from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import api from '../utils/api';
import { useStore } from '../store/store';
import GameResultAI from '../components/GameResultAI';

const ITEMS = [
  { name: "Apartment Rent", type: "need", explanation: "Shelter is the most basic human need." },
  { name: "Netflix Subscription", type: "want", explanation: "Entertainment is a want, even if it's cheap!" },
  { name: "Groceries", type: "need", explanation: "Food and water are essential for survival." },
  { name: "Luxury Handbag", type: "want", explanation: "Designer items are high-level wants." },
  { name: "Electricity Bill", type: "need", explanation: "Utilities like power are essential today." },
  { name: "Dining at a 5-Star Restaurant", type: "want", explanation: "Eating out in style is a lifestyle choice." },
  { name: "Health Insurance", type: "need", explanation: "Protection against emergencies is a critical need." },
  { name: "Latest iPhone Upgrade", type: "want", explanation: "The newest tech is a want if your current one works." },
  { name: "Emergency Fund Savings", type: "need", explanation: "Your future financial security is a top-tier need." },
  { name: "Expensive Gym Membership", type: "want", explanation: "Exercise is a need, but high-end clubs are wants." },
  { name: "Public Transport Pass", type: "need", explanation: "Commuting to work/duty is essential." },
  { name: "Designer Coffee (Daily)", type: "want", explanation: "₹400 for coffee every day is a serious want." }
];

const NeedsVsWantsGame = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'intro' | 'play' | 'result'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean, text: string } | null>(null);
  const [resultData, setResultData] = useState<any>(null);
  const { loadUser } = useStore();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Shuffled items for playing
  const [shuffledItems, setShuffledItems] = useState([...ITEMS]);

  const startGame = () => {
    setShuffledItems([...ITEMS].sort(() => Math.random() - 0.5));
    setScore(0);
    setCurrentIndex(0);
    setTimeLeft(30);
    setStep('play');
    setFeedback(null);

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          finishGame(score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const finishGame = async (finalScore: number) => {
    setStep('result');
    try {
      const res = await api.post('/game/complete', {
        gameId: 'needs-vs-wants',
        success: finalScore >= 60,
        score: finalScore
      });
      setResultData(res.data);
      loadUser();
    } catch (err) {
      console.error("Failed to sync instinct results");
    }
  };

  const handleChoice = (choice: 'need' | 'want') => {
    if (feedback) return; // Prevent double clicking

    const currentItem = shuffledItems[currentIndex];
    const isCorrect = currentItem.type === choice;
    const newScore = score + (isCorrect ? 10 : 0);
    
    if (isCorrect) {
      setScore(prev => prev + 10);
      setFeedback({ isCorrect: true, text: "Correct!" });
    } else {
      setFeedback({ isCorrect: false, text: `Wrong! ${currentItem.explanation}` });
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentIndex < shuffledItems.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        clearInterval(timerRef.current!);
        finishGame(newScore);
      }
    }, isCorrect ? 800 : 2500);
  };

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto p-6 md:p-12 h-full flex flex-col">
        {/* Navbar */}
        <div className="flex items-center justify-between mb-12">
           <div className="flex items-center gap-4">
              <button onClick={() => navigate('/games')} className="p-3 bg-slate-800 rounded-2xl hover:bg-slate-700 transition-all">
                 <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-3xl font-black tracking-tighter">Needs vs. Wants</h1>
           </div>
           {step === 'play' && (
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700">
                   <Timer className={`w-4 h-4 ${timeLeft < 10 ? 'text-rose-500 animate-pulse' : 'text-primary'}`} />
                   <span className={`font-mono font-black ${timeLeft < 10 ? 'text-rose-500' : 'text-white'}`}>{timeLeft}s</span>
                </div>
                <div className="flex items-center gap-2 bg-primary/20 px-4 py-2 rounded-xl border border-primary/20 text-primary">
                   <Star className="w-4 h-4 fill-primary" />
                   <span className="font-mono font-black">{score}</span>
                </div>
             </div>
           )}
        </div>

        <AnimatePresence mode="wait">
          {step === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="text-center py-20 bg-slate-900/60 rounded-[3rem] border border-slate-800 p-10 flex flex-col items-center">
               <div className="p-10 bg-gradient-to-br from-pink-500 to-rose-400 rounded-full mb-10 shadow-2xl shadow-rose-500/20">
                  <ShoppingBag className="w-20 h-20 text-white" />
               </div>
               <h2 className="text-5xl font-black tracking-tighter mb-6">Financial Instinct</h2>
               <p className="text-slate-400 text-lg max-w-md mx-auto mb-10 font-medium leading-relaxed">
                  Test your spending awareness. Categorize items into "Needs" or "Wants" as fast as you can. 
                  Target a perfect score in 30 seconds!
               </p>
               <button onClick={startGame} className="btn-primary px-16 py-5 rounded-2xl text-xl font-black tracking-widest shadow-2xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
                  Unlock Simulation →
               </button>
            </motion.div>
          )}

          {step === 'play' && (
            <motion.div key="play" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex-1 flex flex-col items-center justify-center">
               <div className="w-full max-w-xl relative p-12 glass-panel rounded-[3rem] border-2 border-slate-700 shadow-2xl bg-slate-950/40 text-center overflow-hidden">
                  {/* Subtle Background Icon */}
                  <ShoppingBag className="absolute -top-10 -right-10 w-48 h-48 text-slate-900 -z-10" />
                  
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 block">Classification Item</span>
                  <motion.h3 
                    key={shuffledItems[currentIndex].name}
                    initial={{ scale: 0.8, opacity: 0 }} 
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-4xl font-black text-white mb-16 tracking-tight leading-tight"
                  >
                     {shuffledItems[currentIndex].name}
                  </motion.h3>

                  <div className="grid grid-cols-2 gap-6 relative z-10">
                     <button 
                        onClick={() => handleChoice('need')}
                        className="py-10 rounded-[2.5rem] border-2 border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500 text-emerald-400 hover:text-white transition-all flex flex-col items-center justify-center gap-4 text-xl font-black uppercase tracking-widest shadow-lg shadow-emerald-500/10 active:scale-95"
                     >
                        <CheckCircle2 className="w-10 h-10" />
                        Need
                     </button>
                     <button 
                        onClick={() => handleChoice('want')}
                        className="py-10 rounded-[2.5rem] border-2 border-rose-500/40 bg-rose-500/5 hover:bg-rose-500 text-rose-400 hover:text-white transition-all flex flex-col items-center justify-center gap-4 text-xl font-black uppercase tracking-widest shadow-lg shadow-rose-500/10 active:scale-95"
                     >
                        <ShoppingBag className="w-10 h-10" />
                        Want
                     </button>
                  </div>
                  
                  {/* Feedback Overlay */}
                  <AnimatePresence>
                    {feedback && (
                      <motion.div 
                        initial={{ opacity: 0, backdropFilter: "blur(0px)" }} 
                        animate={{ opacity: 1, backdropFilter: "blur(10px)" }}
                        exit={{ opacity: 0 }}
                        className={`absolute inset-0 flex flex-col items-center justify-center p-8 text-center ${feedback.isCorrect ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}
                      >
                         <div className={`p-6 rounded-full ${feedback.isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'} mb-6 shadow-2xl`}>
                            {feedback.isCorrect ? <CheckCircle2 className="w-12 h-12" /> : <XCircle className="w-12 h-12" />}
                         </div>
                         <h4 className="text-3xl font-black text-white mb-4 italic tracking-tight">{feedback.isCorrect ? "Spot On!" : "Hold On!"}</h4>
                         <p className="text-lg font-medium text-slate-200 leading-relaxed">{feedback.text}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
               </div>
               
               <div className="mt-12 flex items-center gap-4 text-slate-600 font-black text-[10px] tracking-widest uppercase">
                  <span>Step {currentIndex + 1} of {shuffledItems.length}</span>
                  <div className="w-20 h-px bg-slate-800" />
                  <span>Think Fast</span>
               </div>
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-[3rem] p-10 flex flex-col items-center">
               <div className="p-10 bg-primary/10 rounded-full mb-10 shadow-2xl shadow-primary/10">
                  <TrendingUp className="w-20 h-20 text-primary" />
               </div>
               <h2 className="text-5xl font-black tracking-tighter mb-4">Round Results</h2>
               <div className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-400 mb-6 font-mono tracking-tighter">
                  {score} PTS
               </div>
               <p className="text-slate-400 text-lg max-w-md mx-auto mb-12 font-medium leading-relaxed">
                  {score >= 100 ? "You're a Financial Master! You correctly identified almost every expense." : score >= 60 ? "Good job! You have a solid grasp of where your money goes." : "Keep practicing! Distinguishing needs from wants is the first step to wealth."}
               </p>

               {resultData && <GameResultAI 
                 advice={resultData.advice} 
                 xpEarned={resultData.xpEarned} 
                 leveledUp={resultData.leveledUp} 
                 newLevel={resultData.newLevel} 
               />}

               <div className="flex flex-col md:flex-row gap-6 mt-12">
                  <button onClick={startGame} className="btn-primary px-12 py-5 rounded-2xl text-lg font-black tracking-widest flex items-center gap-3">
                     <RotateCcw className="w-5 h-5" /> Play Again
                  </button>
                  <button onClick={() => navigate('/games')} className="px-12 py-5 border-2 border-slate-700 bg-slate-800/40 hover:bg-slate-800 rounded-2xl text-lg font-black hover:scale-105 active:scale-95 transition-all">
                     Back to Arcade
                  </button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
};

export default NeedsVsWantsGame;
