import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface HealthMeterProps {
  score: number;
}

const HealthMeter = ({ score }: HealthMeterProps) => {
  let colorClass = 'from-emerald-400 to-green-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]';
  let iconColor = 'text-green-400 fill-green-400';
  let bgClass = 'bg-green-500/20 border-green-500/50';

  if (score < 50) {
    colorClass = 'from-rose-500 to-red-600 shadow-[0_0_15px_rgba(239,68,68,0.5)]';
    iconColor = 'text-rose-500 fill-rose-500';
    bgClass = 'bg-red-500/20 border-red-500/50';
  } else if (score < 80) {
    colorClass = 'from-amber-400 to-yellow-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]';
    iconColor = 'text-amber-500 fill-amber-500';
    bgClass = 'bg-amber-500/20 border-amber-500/50';
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg border ${bgClass}`}>
            <Heart className={`w-4 h-4 ${iconColor}`} />
          </div>
          <span className="font-bold text-white tracking-wide">FINANCIAL HEALTH</span>
        </div>
        <span className="text-sm font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md">
          {score}/100
        </span>
      </div>
      <div className="h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700/50 shadow-inner p-0.5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full rounded-full bg-gradient-to-r ${colorClass}`}
        />
      </div>
    </div>
  );
};

export default HealthMeter;
