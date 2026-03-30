import { motion } from 'framer-motion';

interface GaugeProps {
  score: number;
}

const GaugeChart = ({ score }: GaugeProps) => {
  const radius = 80;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = '#10b981'; // Green
  let label = 'EXCELLENT';
  if (score < 40) {
    color = '#f43f5e'; // Red
    label = 'POOR';
  } else if (score < 70) {
    color = '#f59e0b'; // Amber
    label = 'AVERAGE';
  }

  return (
    <div className="flex flex-col items-center justify-center relative scale-110">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]"
      >
        {/* Background Circle */}
        <circle
          stroke="rgba(255, 255, 255, 0.05)"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Progress Circle */}
        <motion.circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      
      {/* Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-4xl font-black text-white"
        >
          {score}
        </motion.span>
        <span className="text-[10px] font-black tracking-widest uppercase opacity-60" style={{ color }}>
          {label}
        </span>
      </div>
      
      {/* Glow Effect */}
      <div 
        className="absolute inset-x-0 bottom-0 h-10 w-24 blur-3xl opacity-20 mx-auto -z-10" 
        style={{ backgroundColor: color }}
      />
    </div>
  );
};

export default GaugeChart;
