import { motion, AnimatePresence } from 'framer-motion';
import { Award, Star, TrendingUp } from 'lucide-react';
import { useEffect } from 'react';

interface LevelUpProps {
  level: number;
  show: boolean;
  onClose: () => void;
}

const LevelUpModal = ({ level, show, onClose }: LevelUpProps) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-xl pointer-events-none"
        >
          {/* Background Sparks / Glow */}
          <motion.div
            initial={{ scale: 0, rotate: 0 }}
            animate={{ scale: [1, 2, 1.5], rotate: [0, 90, 180], opacity: [0, 0.5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px]"
          />

          <motion.div
            initial={{ scale: 0.5, y: 100, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ type: 'spring', damping: 15, stiffness: 100 }}
            className="text-center relative z-10"
          >
            {/* Level Icon */}
            <motion.div
              animate={{ rotateY: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-32 h-32 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-full mx-auto mb-8 flex items-center justify-center shadow-[0_0_50px_rgba(251,191,36,0.5)] border-4 border-white/20"
            >
              <Award className="w-16 h-16 text-white drop-shadow-lg" />
            </motion.div>

            <motion.h2
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-6xl font-black text-white uppercase tracking-tighter italic drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]"
            >
              Level Up!
            </motion.h2>

            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-4 flex items-center justify-center gap-4"
            >
              <span className="text-2xl font-bold text-slate-400">Reached Level</span>
              <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                {level}
              </span>
            </motion.div>

            {/* Reward Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-12 grid grid-cols-2 gap-6"
            >
              <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-3xl backdrop-blur-md">
                <Star className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">XP Multiplier</p>
                <p className="text-xl font-bold text-white">x1.2 UNLOCKED</p>
              </div>
              <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-3xl backdrop-blur-md">
                <TrendingUp className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Budget Limit</p>
                <p className="text-xl font-bold text-white">+₹2,000 LIMIT</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Floating Particles */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ 
                x: Math.random() * window.innerWidth - window.innerWidth/2, 
                y: Math.random() * window.innerHeight - window.innerHeight/2,
                opacity: 0,
                scale: 0
              }}
              animate={{ 
                y: [null, -500],
                opacity: [0, 1, 0],
                scale: [0, 1, 0.5],
                rotate: 360
              }}
              transition={{ 
                duration: 2 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2
              }}
              className="absolute w-2 h-2 bg-amber-400 rounded-sm"
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LevelUpModal;
