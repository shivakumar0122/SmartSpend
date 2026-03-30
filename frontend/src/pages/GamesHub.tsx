import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  PiggyBank, 
  ShoppingBag, 
  AlertCircle, 
  TrendingUp,
  ArrowRight,
  Sparkles,
  Lock,
  Trophy,
  Zap
} from 'lucide-react';
import { useStore } from '../store/store';

const games = [
  {
    id: 'budget-challenge',
    title: 'Budget Challenge',
    desc: 'The classic simulation where every choice shifts your wealth.',
    difficulty: 'Easy',
    icon: BarChart3,
    color: 'from-blue-600 to-indigo-500',
    path: '/setup',
    level: 1
  },
  {
    id: 'needs-vs-wants',
    title: 'Needs vs Wants',
    desc: 'The rapid-fire card game to sharpen your financial instinct.',
    difficulty: 'Easy',
    icon: ShoppingBag,
    color: 'from-pink-500 to-rose-400',
    path: '/games/needs-vs-wants',
    level: 2
  },
  {
    id: 'savings-goal',
    title: 'Savings Goal',
    desc: 'Target a dream purchase. Can you hit your target on time?',
    difficulty: 'Medium',
    icon: PiggyBank,
    color: 'from-emerald-500 to-teal-400',
    path: '/games/savings',
    level: 3
  },
  {
    id: 'emergency-scenario',
    title: 'Emergency Scenario',
    desc: 'The job-loss simulator. Reallocate resources to stay afloat.',
    difficulty: 'Hard',
    icon: AlertCircle,
    color: 'from-amber-500 to-orange-400',
    path: '/games/emergency',
    level: 4
  },
  {
    id: 'invest-sim',
    title: 'Investment Simulator',
    desc: 'Play the markets with virtual capital to multiply wealth.',
    difficulty: 'Hard',
    icon: TrendingUp,
    color: 'from-indigo-600 to-purple-500',
    path: '/games/invest',
    level: 5
  }
];

const GamesHub = () => {
  const navigate = useNavigate();
  const { user } = useStore();
  const currentLevel = user?.level || 1;
  const currentXP = user?.xp || 0;
  const xpInLevel = currentXP % 200;
  const progressPercent = Math.round((xpInLevel / 200) * 100);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
         <div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-4 flex items-center gap-4">
              Financial Games 🎮
            </h1>
            <p className="text-slate-400 text-lg font-medium">
               Learn money management through interactive challenges
            </p>
         </div>
         
         {/* Simple Level Progress */}
         <div className="w-full md:w-72">
            <div className="flex justify-between items-center mb-3">
               <span className="text-xs font-black uppercase text-primary tracking-widest">Level {currentLevel}</span>
               <span className="text-xs font-black text-slate-500">{progressPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
               <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  className="h-full bg-gradient-to-r from-primary to-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
               />
            </div>
         </div>
      </div>

      {/* Grid Layout (Desktop 3, Tablet 2, Mobile 1) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {games.map((game, i) => {
          const isLocked = currentLevel < game.level;
          return (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={isLocked ? {} : { scale: 1.03, y: -5 }}
              className={`group flex ${isLocked ? 'grayscale opacity-75' : ''}`}
            >
              <div className={`flex flex-col w-full p-8 rounded-[1.5rem] border transition-all relative overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 ${
                isLocked 
                  ? 'border-slate-800 bg-slate-900/40 cursor-not-allowed' 
                  : 'border-slate-700/30 bg-gradient-to-br from-slate-900 to-slate-800/80 hover:border-primary/40'
              }`}>
                 {/* Top Icon section */}
                 <div className="flex justify-between items-start mb-8">
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${isLocked ? 'from-slate-700 to-slate-800' : `${game.color} shadow-lg shadow-black/20`} transition-transform duration-500`}>
                       <game.icon className="w-7 h-7 text-white" />
                    </div>
                    {isLocked ? (
                       <Lock className="w-5 h-5 text-slate-600 mt-2" />
                    ) : (
                       <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                          game.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          game.difficulty === 'Medium' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          'bg-amber-500/10 text-amber-400 border-amber-500/20'
                       }`}>
                          {game.difficulty}
                       </span>
                    )}
                 </div>

                 <h3 className="text-2xl font-black text-white mb-2 tracking-tight">{game.title}</h3>
                 <p className="text-slate-400 text-sm font-medium leading-relaxed mb-10 flex-1">
                    {game.desc}
                 </p>

                 <button 
                    disabled={isLocked}
                    onClick={() => navigate(game.path)}
                    className={`flex items-center justify-center gap-3 w-full py-4 text-white font-black text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg ${
                      isLocked 
                        ? 'bg-slate-800 text-slate-600' 
                        : 'bg-primary hover:bg-primary-hover shadow-primary/20 active:scale-95'
                    }`}
                  >
                    {isLocked ? `Unlock at Lvl ${game.level}` : 'Play Now'} 
                  </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default GamesHub;
