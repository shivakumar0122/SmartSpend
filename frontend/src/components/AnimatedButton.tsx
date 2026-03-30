import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface AnimatedButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'danger';
}

const AnimatedButton = ({ 
  children, 
  onClick, 
  className = '', 
  disabled = false, 
  type = 'button',
  variant = 'primary'
}: AnimatedButtonProps) => {

  const variants = {
    primary: 'bg-gradient-to-r from-primary to-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]',
    secondary: 'bg-slate-800 border-2 border-slate-700 text-slate-300',
    danger: 'bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.3)]'
  };

  return (
    <motion.button
      whileHover={!disabled ? { 
        scale: 1.03, 
        y: -2,
        boxShadow: '0 0 30px rgba(16, 185, 129, 0.4)'
      } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        relative overflow-hidden font-bold px-6 py-3 rounded-2xl 
        flex items-center justify-center gap-2 transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
    >
      <motion.div
        className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"
      />
      {children}
    </motion.button>
  );
};

export default AnimatedButton;
