import { motion } from 'framer-motion';
import { Shield, Target, TrendingUp, Award, CheckCircle2, Star } from 'lucide-react';

interface BadgeProps {
  level: number;
  savings: number;
  unlockedBadges?: string[];
}

const BADGE_CONFIG: Record<string, { name: string; icon: any; color: string; desc: string }> = {
  SMART_SAVER: {
    name: 'Smart Saver',
    icon: TrendingUp,
    color: 'text-emerald-400',
    desc: 'Saved >20% of monthly income'
  },
  BUDGET_MASTER: {
    name: 'Budget Master',
    icon: CheckCircle2,
    color: 'text-blue-400',
    desc: 'Perfectly stayed within budget'
  },
  DEBT_AVOIDER: {
    name: 'Debt Avoider',
    icon: Shield,
    color: 'text-rose-400',
    desc: 'Finished month with zero debt'
  },
  ROOKIE: {
    name: 'Rookie',
    icon: Star,
    color: 'text-slate-400',
    desc: 'Starting your journey'
  }
};

const Badges = ({ level, unlockedBadges = [] }: BadgeProps) => {
  const displayBadges = unlockedBadges.length > 0
    ? unlockedBadges.map(id => ({ id, ...BADGE_CONFIG[id] })).filter(b => b.name)
    : [{ id: 'ROOKIE', ...BADGE_CONFIG.ROOKIE }];

  // Add progression based badges locally
  if (level >= 5 && !unlockedBadges.includes('VETERAN')) {
    displayBadges.push({ id: 'VETERAN', name: 'Veteran', icon: Award, color: 'text-purple-400', desc: 'Reached Level 5' });
  }

  return (
    <div className="flex flex-wrap gap-4 overflow-x-auto pb-4 custom-scrollbar">
      {displayBadges.map((badge, idx) => {
        const Icon = badge.icon;
        return (
          <motion.div
            key={badge.id}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: idx * 0.1, type: 'spring', stiffness: 200 }}
            className="flex-shrink-0 relative group"
          >
            <div className="w-24 h-28 bg-gradient-to-b from-slate-700/80 to-slate-900/90 rounded-t-3xl rounded-b-xl border border-slate-600/50 shadow-2xl flex flex-col items-center justify-center p-3 pt-6 relative overflow-hidden group-hover:border-emerald-500/30 transition-all">
              <div className="absolute top-0 w-full h-10 bg-black/30 rounded-t-3xl inset-x-0 -z-0"></div>
              
              <div className={`z-10 mb-2 p-2 rounded-full bg-slate-800 border border-slate-700 shadow-inner group-hover:scale-110 transition-transform ${badge.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              
              <span className="text-[10px] font-black text-white text-center uppercase tracking-tighter leading-tight z-10 drop-shadow-sm h-6 flex items-center">
                {badge.name}
              </span>
              
              {/* Glow back-light */}
              <div className={`absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity bg-current ${badge.color}`} />
            </div>
            
            {/* Tooltip */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-200 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-2xl">
              {badge.desc}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-b border-r border-slate-700 rotate-45"></div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default Badges;
