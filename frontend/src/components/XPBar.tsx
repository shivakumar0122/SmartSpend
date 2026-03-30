import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface XPBarProps {
  level: number;
  currentXP: number;
}

const XPBar = ({ level, currentXP }: XPBarProps) => {
  const xpForNextLevel = level * 200;
  const progress = Math.min(100, (currentXP / xpForNextLevel) * 100);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <div className="bg-amber-500/20 p-1.5 rounded-lg border border-amber-500/50">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <span className="font-bold text-white tracking-wide">LEVEL {level}</span>
        </div>
        <span className="text-sm font-medium text-slate-400">
          {currentXP} / {xpForNextLevel} XP
        </span>
      </div>
      <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50 relative shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-500 to-yellow-300 shadow-[0_0_10px_rgba(251,191,36,0.5)]"
        />
      </div>
    </div>
  );
};

export default XPBar;
