import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, IndianRupee } from 'lucide-react';

interface FloatingImpactProps {
  show: boolean;
  value: number;
  type: 'savings' | 'debt' | 'expense';
  onComplete: () => void;
}

const FloatingImpact = ({ show, value, type, onComplete }: FloatingImpactProps) => {
  const isPositive = value > 0;
  const isLoss = (type === 'savings' && !isPositive) || (type === 'debt' && isPositive);
  
  const color = isLoss ? 'text-rose-500' : 'text-emerald-400';
  const label = isLoss ? 'LOST' : 'SAVED';
  const Icon = type === 'savings' ? (isPositive ? TrendingUp : TrendingDown) : (type === 'debt' ? IndianRupee : CreditCardIcon);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
           initial={{ opacity: 0, y: 0, scale: 0.5 }}
           animate={{ opacity: 1, y: -150, scale: 1.5 }}
           exit={{ opacity: 0, scale: 2 }}
           onAnimationComplete={onComplete}
           transition={{ duration: 1.5, ease: 'easeOut' }}
           className={`fixed top-1/2 left-1/2 z-[100] flex flex-col items-center justify-center pointer-events-none ${color}`}
        >
           <motion.div 
             animate={{ rotateY: 360 }}
             transition={{ duration: 0.5 }}
             className={`p-3 bg-slate-900/80 rounded-full border-2 border-current shadow-[0_0_30px_rgba(0,0,0,0.5)]`}
           >
             <Icon className="w-8 h-8" />
           </motion.div>
           
           <span className="text-4xl font-black mt-4 drop-shadow-2xl">
             {isPositive ? '+' : ''}₹{Math.abs(value).toLocaleString()}
           </span>
           <span className="text-xs font-black uppercase tracking-widest opacity-80 mt-1">
             {label}
           </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Simple proxy helper icon
const CreditCardIcon = ({ className }: { className: string }) => <div className={className}>💳</div>;

export default FloatingImpact;
