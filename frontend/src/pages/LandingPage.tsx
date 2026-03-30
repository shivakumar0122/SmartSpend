import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/store';
import { useState, useEffect } from 'react';
import { 
  ArrowRight, ShieldCheck, Zap, TrendingUp, BrainCircuit, 
  Gamepad2, Wallet, LineChart, Award, User, Target,
  Lightbulb, AlertTriangle, CheckCircle2, Coins, ArrowUpRight, ArrowDownRight,
  Briefcase, Activity, Calendar
} from 'lucide-react';

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

export default function LandingPage() {
  const { isAuthenticated } = useStore();
  const navigate = useNavigate();
  const ctaLink = isAuthenticated ? '/setup' : '/login';

  return (
    <div className="min-h-screen bg-[#030712] text-slate-200 overflow-x-hidden font-['Inter'] relative selection:bg-purple-500/30">
      {/* Global Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[150px]" />
        <div className="absolute top-[40%] right-[-20%] w-[60%] h-[60%] bg-purple-600/10 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* HERO SECTION */}
        <section className="w-full max-w-7xl mx-auto px-6 pt-20 pb-24 lg:pt-32 lg:pb-32 flex flex-col lg:flex-row items-center gap-16">
          <motion.div 
            initial="hidden" animate="visible" variants={staggerContainer}
            className="flex-1 text-center lg:text-left"
          >
            <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
              <SparklesIcon className="w-4 h-4" />
              <span>Version 2.0 Now Live</span>
            </motion.div>
            <motion.h1 variants={fadeIn} className="text-5xl lg:text-7xl font-black mb-6 leading-[1.1] tracking-tight text-white">
              Master Your Money <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                Through Play.
              </span>
            </motion.h1>
            <motion.p variants={fadeIn} className="text-lg lg:text-xl text-slate-400 mb-10 max-w-2xl mx-auto lg:mx-0">
              Learn budgeting, saving, and financial planning through real-life simulations. No real risk, real financial wisdom.
            </motion.p>
            <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <Link to={ctaLink} className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(168,85,247,0.4)] transition-all flex items-center justify-center gap-2 group">
                Start Simulation
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex-1 w-full max-w-md"
          >
            <HeroAnimatedPreview />
          </motion.div>
        </section>

        {/* USP / SIMULATION PREVIEW SECTION */}
        <section className="w-full max-w-7xl mx-auto px-6 py-20">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeIn}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4 text-white">Watch Your Wealth Grow</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Experience the impact of your financial decisions in real-time.</p>
          </motion.div>
          <div className="flex justify-center">
            <LiveDemoCard />
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="w-full bg-slate-900/50 border-y border-slate-800/50 py-24 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6">
            <motion.div 
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold mb-4 text-white">How It Works</h2>
              <p className="text-slate-400">4 simple steps to financial mastery.</p>
            </motion.div>

            <motion.div 
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {[
                { icon: User, title: "Choose Persona", desc: "Select a career, income level, and lifestyle to start." },
                { icon: Target, title: "Set Budget", desc: "Allocate your salary to needs, wants, and savings." },
                { icon: Gamepad2, title: "Play Scenarios", desc: "Navigate life events, emergencies, and opportunities." },
                { icon: BrainCircuit, title: "Get AI Advice", desc: "Receive personalized feedback on your choices." }
              ].map((step, i) => (
                <motion.div key={i} variants={fadeIn} className="relative p-6 rounded-2xl glass-panel bg-slate-800/40 border border-slate-700/50 flex flex-col items-center text-center group hover:bg-slate-800/60 transition-colors">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <step.icon className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-slate-400 text-sm">{step.desc}</p>
                  {i < 3 && <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-px bg-slate-700" />}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CORE FEATURES */}
        <section className="w-full max-w-7xl mx-auto px-6 py-24">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4 text-white">Everything You Need</h2>
            <p className="text-slate-400">Built for modern financial learning.</p>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <FeatureCard 
              icon={Gamepad2} title="Gamified Learning" 
              desc="Level up as you make smart financial choices. Unlock achievements and build your financial intuition."
              color="from-emerald-500/20 to-teal-500/20" iconColor="text-emerald-400"
            />
            <FeatureCard 
              icon={Activity} title="Real-life Simulation" 
              desc="Experience dynamic markets, surprise expenses, and variable income in a safe sandboxed environment."
              color="from-blue-500/20 to-indigo-500/20" iconColor="text-blue-400"
            />
            <FeatureCard 
              icon={BrainCircuit} title="AI Financial Advisor" 
              desc="Get instant, personalized feedback on your budgeting decisions and simulation outcomes."
              color="from-purple-500/20 to-pink-500/20" iconColor="text-purple-400"
            />
            <FeatureCard 
              icon={ShieldCheck} title="Financial Health Tracking" 
              desc="Monitor your risk score, savings rate, and overall financial stability with intuitive metrics."
              color="from-orange-500/20 to-red-500/20" iconColor="text-orange-400"
            />
          </motion.div>
        </section>

        {/* GAMIFICATION & DASHBOARD PREVIEW */}
        <section className="w-full bg-gradient-to-b from-transparent to-slate-900/80 py-24">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* Gamification */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <h3 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <Award className="text-yellow-400 w-8 h-8" /> Level Up Your Wealth
              </h3>
              <p className="text-slate-400 mb-8">Progress from a Financial Novice to a Wealth Master. Earn XP for saving, investing correctly, and handling crises.</p>
              
              <div className="glass-panel p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Current Level</div>
                    <div className="text-3xl font-black text-white">Lv. 4 <span className="text-lg text-slate-400 font-medium">Saver</span></div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Next Level</div>
                    <div className="text-xl font-bold text-white">Lv. 5</div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2 font-medium">
                    <span className="text-blue-400">1,250 XP</span>
                    <span className="text-slate-500">2,000 XP</span>
                  </div>
                  <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }} whileInView={{ width: '62%' }} transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-700/50 flex gap-3">
                  {['First Savings', 'Emergency Handled', 'Budget Met'].map((badge, i) => (
                    <motion.div 
                      key={i} initial={{ scale: 0 }} whileInView={{ scale: 1 }} transition={{ delay: 0.2 + (i*0.1), type: 'spring' }}
                      className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 flex items-center justify-center tooltip-trigger relative group"
                    >
                      <ShieldCheck className="w-6 h-6 text-yellow-500" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Dashboard / Charts Preview */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <h3 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <LineChart className="text-blue-400 w-8 h-8" /> Track Your Growth
              </h3>
              <p className="text-slate-400 mb-8">Visualize your financial journey. See how your net worth grows over simulated months based on your choices.</p>
              
              <div className="glass-panel p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="font-bold text-white">Net Worth Trend</h4>
                  <select className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-sm text-slate-300">
                    <option>Last 6 Months</option>
                  </select>
                </div>
                <div className="h-40 w-full flex items-end justify-between gap-2">
                  {[30, 45, 40, 60, 80, 100].map((h, i) => (
                    <div key={i} className="w-full flex flex-col items-center gap-2">
                      <motion.div 
                        initial={{ height: 0 }} whileInView={{ height: `${h}%` }} transition={{ duration: 0.8, delay: i * 0.1 }}
                        className="w-full bg-gradient-to-t from-blue-600/50 to-purple-500 rounded-t-sm"
                      />
                      <span className="text-xs text-slate-500">M{i+1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

          </div>
        </section>

        {/* LOAN & EMI & AI ADVISOR */}
        <section className="w-full max-w-7xl mx-auto px-6 py-24 border-t border-slate-800/50">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* AI Advisor Preview */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="space-y-6">
              <h3 className="text-3xl font-bold text-white flex items-center gap-3">
                <BrainCircuit className="text-purple-400 w-8 h-8" /> Smart AI Insights
              </h3>
              <div className="glass-panel p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 space-y-4">
                <div className="flex gap-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Lightbulb className="w-6 h-6 text-blue-400 shrink-0" />
                  <div>
                    <h5 className="font-bold text-blue-400 text-sm mb-1">Suggestion</h5>
                    <p className="text-sm text-slate-300">Increase your emergency fund contribution to 15%. A medical event might occur soon based on your persona profile.</p>
                  </div>
                </div>
                <div className="flex gap-4 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                  <AlertTriangle className="w-6 h-6 text-orange-400 shrink-0" />
                  <div>
                    <h5 className="font-bold text-orange-400 text-sm mb-1">Warning</h5>
                    <p className="text-sm text-slate-300">Your current EMI is consuming 40% of your income, leaving you vulnerable to sudden car repairs.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Loan & EMI Feature */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="space-y-6">
              <h3 className="text-3xl font-bold text-white flex items-center gap-3">
                <Briefcase className="text-emerald-400 w-8 h-8" /> Master Credit Limits
              </h3>
              <div className="glass-panel p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <div className="text-sm font-bold text-slate-400">Active Auto Loan</div>
                    <div className="text-2xl font-bold text-white">$15,000</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-400">Monthly EMI</div>
                    <div className="text-xl font-bold text-red-400">-$450</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Progress (24/48 months)</span>
                    <span className="text-white font-medium">50%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: '50%' }} transition={{ duration: 1 }} className="h-full bg-emerald-500" />
                  </div>
                </div>

                <div className="mt-6 p-4 rounded-xl bg-slate-900 border border-slate-700 flex justify-between items-center">
                  <span className="text-slate-300 text-sm">Next payment due</span>
                  <span className="text-white font-bold flex items-center gap-1"><Calendar className="w-4 h-4 text-slate-400"/> Month 5</span>
                </div>
              </div>
            </motion.div>

          </div>
        </section>

        {/* FINAL CTA */}
        <section className="w-full bg-gradient-to-t from-blue-900/20 to-transparent py-32 border-t border-slate-800/50 mt-12 text-center px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="max-w-3xl mx-auto">
            <h2 className="text-5xl font-black mb-6 text-white">Start Your Financial Journey Today</h2>
            <p className="text-xl text-slate-400 mb-10">Stop guessing. Start simulating. Discover what your financial future looks like.</p>
            <Link to={ctaLink} className="inline-flex px-10 py-5 rounded-2xl bg-white text-slate-900 hover:bg-slate-200 font-bold text-xl transition-all items-center gap-3 hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.2)]">
              Start Simulation
              <ArrowRight className="w-6 h-6" />
            </Link>
          </motion.div>
        </section>

      </div>
    </div>
  );
}

/* ------------------- Helper Components ------------------- */

function SparklesIcon(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  )
}

function HeroAnimatedPreview() {
  const [data, setData] = useState({ income: 0, bills: 0, savings: 0 });

  useEffect(() => {
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step === 1) {
        setData(prev => ({ ...prev, income: prev.income + 4500, savings: prev.savings + 4500 }));
      } else if (step === 2) {
        setData(prev => ({ ...prev, bills: prev.bills + 1200, savings: prev.savings - 1200 }));
      } else if (step === 3) {
        setData(prev => ({ ...prev, bills: prev.bills + 800, savings: prev.savings - 800 }));
      } else if (step > 3) {
        step = 0;
        setData({ income: 0, bills: 0, savings: 0 }); // reset for demo loop
      }
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative glass-panel rounded-3xl p-6 bg-slate-900/60 border border-slate-700/50 shadow-2xl backdrop-blur-md overflow-hidden">
      {/* Decorative gradient orb */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/30 blur-2xl rounded-full" />
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Total Savings</p>
          <motion.h3 key={data.savings} initial={{ scale: 1.1, color: '#3b82f6' }} animate={{ scale: 1, color: '#f8fafc' }} className="text-4xl font-black text-white">
            ${data.savings.toLocaleString()}
          </motion.h3>
        </div>
        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
          <Wallet className="w-6 h-6 text-blue-400" />
        </div>
      </div>

      <div className="space-y-4">
        {/* Income Row */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="font-medium text-slate-300">Salary Deposit</span>
          </div>
          <motion.span key={data.income} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-bold text-emerald-400">
            +${data.income > 0 ? 4500 : 0}
          </motion.span>
        </div>

        {/* Expense Row 1 */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4 text-red-400" />
            </div>
            <span className="font-medium text-slate-300">Rent & Utilities</span>
          </div>
          <motion.span key={data.bills} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-bold text-red-400">
            {data.bills >= 1200 ? '-$1,200' : '$0'}
          </motion.span>
        </div>

        {/* Expense Row 2 */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4 text-red-400" />
            </div>
            <span className="font-medium text-slate-300">Groceries</span>
          </div>
          <motion.span key={data.bills + '-2'} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-bold text-red-400">
            {data.bills >= 2000 ? '-$800' : '$0'}
          </motion.span>
        </div>
      </div>
    </div>
  )
}

function LiveDemoCard() {
  // A dynamic health bar visualization
  const [health, setHealth] = useState(85);

  useEffect(() => {
    const i = setInterval(() => {
      setHealth(prev => (prev === 85 ? 65 : prev === 65 ? 92 : 85));
    }, 3000);
    return () => clearInterval(i);
  }, []);

  return (
    <div className="w-full max-w-2xl glass-panel bg-slate-900/40 p-1 rounded-3xl border border-slate-700/50 overflow-hidden shadow-2xl relative">
       {/* UI frame header */}
       <div className="w-full bg-slate-950/50 px-4 py-3 border-b border-slate-800/50 flex items-center gap-2">
         <div className="flex gap-1.5">
           <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
           <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
           <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
         </div>
         <div className="ml-4 text-xs font-medium text-slate-500 font-mono">simulation_dashboard.exe</div>
       </div>

       <div className="p-8 pb-10 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
          
          <div className="flex flex-col md:flex-row gap-8 items-center justify-between border-b border-slate-800/50 pb-8 mb-8">
            <div className="w-full">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-slate-400">Financial Health Score</span>
                <motion.span animate={{ color: health > 80 ? '#34d399' : health > 70 ? '#fbbf24' : '#f87171' }} className="text-2xl font-black">
                  {health}/100
                </motion.span>
              </div>
              <div className="h-4 w-full bg-slate-900 rounded-full overflow-hidden shadow-inner flex relative">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${health}%`, backgroundColor: health > 80 ? '#10b981' : health > 70 ? '#f59e0b' : '#ef4444' }} 
                  transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                  className="h-full rounded-full"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center">
              <span className="text-slate-400 text-sm font-medium block mb-1">Income</span>
              <span className="text-xl font-bold text-emerald-400">$6,000</span>
            </div>
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center">
              <span className="text-slate-400 text-sm font-medium block mb-1">Expenses</span>
              <span className="text-xl font-bold text-red-400">$3,200</span>
            </div>
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center">
              <span className="text-slate-400 text-sm font-medium block mb-1">Net Savings</span>
              <span className="text-xl font-bold text-blue-400">$2,800</span>
            </div>
          </div>
       </div>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, desc, color, iconColor }: any) {
  return (
    <motion.div 
      variants={fadeIn}
      whileHover={{ y: -5 }}
      className="glass-panel p-8 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex flex-col items-start gap-4 transition-all hover:bg-slate-800/60"
    >
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
        <Icon className={`w-7 h-7 ${iconColor}`} />
      </div>
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{desc}</p>
    </motion.div>
  )
}
