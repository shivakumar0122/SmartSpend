import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store';
import api from '../utils/api';
import { Mail, Lock, User as UserIcon, Wallet, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const res = await api.post('/auth/login', { email, password });
        login(res.data.user, res.data.token);
        navigate('/profile');
      } else {
        const res = await api.post('/auth/register', { username, email, password });
        login(res.data.user, res.data.token);
        navigate('/profile');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Gamified Background Animations */}
      <div className="absolute top-[20%] left-[10%] w-72 h-72 bg-emerald-500/20 rounded-full blur-[100px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[20%] right-[10%] w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-16 items-center z-10">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="hidden lg:flex flex-col justify-center h-full"
        >
          <div className="relative group">
            <div className="absolute -inset-1 rounded-[3rem] bg-gradient-to-r from-emerald-500 to-blue-500 blur-xl opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative glass-panel rounded-[2.5rem] p-16 bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-20"><Zap className="w-48 h-48 text-emerald-500" /></div>
              
              <div className="bg-gradient-to-br from-emerald-400/20 to-blue-500/20 w-24 h-24 rounded-3xl flex items-center justify-center mb-8 border border-white/20 shadow-inner">
                 <Wallet className="w-12 h-12 text-emerald-400 drop-shadow-lg" />
              </div>
              
              <h1 className="text-6xl font-black text-white mb-6 leading-tight tracking-tight">
                Level Up Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Financial Game</span>
              </h1>
              
              <p className="text-xl text-slate-300 font-medium max-w-lg mb-12">
                Simulate real-world scenarios, earn XP, unlock achievements, and master money without the real-world risks.
              </p>
              
              <div className="flex items-center gap-6">
                 <div className="flex -space-x-4">
                    <div className="w-12 h-12 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center shadow-lg"><ShieldCheck className="w-6 h-6 text-emerald-400" /></div>
                    <div className="w-12 h-12 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center shadow-lg"><Zap className="w-6 h-6 text-yellow-400" /></div>
                    <div className="w-12 h-12 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center shadow-lg font-bold text-white text-xs">+10k</div>
                 </div>
                 <p className="text-sm text-slate-400 font-semibold tracking-wide">PLAYERS WORLDWIDE</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 50, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          className="w-full max-w-md mx-auto"
        >
          <div className="glass-panel p-10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-slate-700/60 bg-slate-900/90 backdrop-blur-2xl relative overflow-hidden">
            
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-blue-500" />
            
            <h2 className="text-4xl font-extrabold mb-2 text-white tracking-tight">
              {isLogin ? 'Player Login' : 'New Player'}
            </h2>
            <p className="text-slate-400 font-medium mb-10">
              {isLogin ? 'Ready to continue your campaign?' : 'Create your character profile.'}
            </p>
            
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-red-500/10 border-l-4 border-red-500 text-red-400 p-4 rounded-r-lg mb-8 text-sm font-medium shadow-sm">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-6">
              <AnimatePresence mode="popLayout">
                {!isLogin && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <label className="block text-xs font-bold tracking-wider text-slate-400 mb-2 uppercase">Gamer Tag</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                         <UserIcon className="text-slate-500 group-focus-within:text-emerald-400 transition-colors w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        required
                        className="w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-12 pr-4 py-4 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium"
                        placeholder="e.g. FinanceWizard99"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-xs font-bold tracking-wider text-slate-400 mb-2 uppercase">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                     <Mail className="text-slate-500 group-focus-within:text-emerald-400 transition-colors w-5 h-5" />
                  </div>
                  <input
                    type="email"
                    required
                    className="w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-12 pr-4 py-4 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium"
                    placeholder="you@gamemail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold tracking-wider text-slate-400 mb-2 uppercase flex justify-between">
                  Password
                  {isLogin && <a href="#" className="text-emerald-400 hover:text-emerald-300 normal-case font-medium">Forgot?</a>}
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                     <Lock className="text-slate-500 group-focus-within:text-emerald-400 transition-colors w-5 h-5" />
                  </div>
                  <input
                    type="password"
                    required
                    className="w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-12 pr-4 py-4 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-900 font-extrabold py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all flex justify-center items-center gap-2 mt-8 disabled:opacity-70"
              >
                {loading ? 'CONNECTING...' : isLogin ? 'ENTER GAME' : 'START JOURNEY'}
                {!loading && <ArrowRight className="w-5 h-5" />}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-slate-800 text-center">
              <p className="text-slate-400 font-medium">
                {isLogin ? "No character yet? " : "Already registered? "}
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-emerald-400 hover:text-emerald-300 font-bold ml-1 hover:underline underline-offset-4 transition-all"
                >
                  {isLogin ? 'Create one now' : 'Login here'}
                </button>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthPage;
