import { useState } from 'react';
import { useStore } from '../store/store';
import { motion } from 'framer-motion';
import api from '../utils/api';
import { User, Briefcase, DollarSign, Lock, Award, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const { user, updateUser } = useStore();
  const navigate = useNavigate();
  
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    persona: user?.persona || '',
    income: user?.budget?.income || 0,
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const payload: any = {
        username: formData.username,
        persona: formData.persona,
        income: Number(formData.income)
      };
      if (formData.password) {
        payload.password = formData.password;
      }
      const res = await api.put('/auth/profile', payload);
      updateUser(res.data);
      setEditing(false);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 relative">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-extrabold text-white mb-2">Character Profile</h1>
        <p className="text-slate-400">Manage your persona, stats, and progression.</p>
      </motion.div>

      {message && (
        <div className="mb-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2"><User className="w-5 h-5 text-blue-400"/> Details</h2>
            <button onClick={() => setEditing(!editing)} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
              {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Name</label>
              {editing ? (
                <input type="text" name="username" value={formData.username} onChange={handleChange} className="input-field" />
              ) : (
                <div className="text-white font-medium text-lg">{user?.username}</div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Email</label>
              <div className="text-slate-400">{user?.email}</div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1"><Briefcase className="w-4 h-4"/> Profession / Persona</label>
              {editing ? (
                <select name="persona" value={formData.persona} onChange={handleChange} className="input-field">
                  <option value="Student">Student</option>
                  <option value="Working Professional">Working Professional</option>
                  <option value="Young Family">Young Family</option>
                </select>
              ) : (
                <div className="text-white font-medium">{user?.persona || 'Not Set'}</div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1"><DollarSign className="w-4 h-4"/> Monthly Income</label>
              {editing ? (
                <input type="number" name="income" value={formData.income} onChange={handleChange} className="input-field" />
              ) : (
                <div className="text-white font-medium">${user?.budget?.income?.toLocaleString() || '0'}</div>
              )}
            </div>

            {editing && (
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1"><Lock className="w-4 h-4"/> New Password (Optional)</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" placeholder="Leave blank to keep current" />
              </div>
            )}

            {editing && (
              <button type="submit" disabled={loading} className="w-full btn-primary mt-4">
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            )}
          </form>
        </motion.div>

        {/* Level Progression Card */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-6 rounded-2xl relative border border-purple-500/30">
            <div className="absolute top-0 right-0 p-6 opacity-10"><Award className="w-24 h-24 text-purple-400"/></div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2"><Award className="w-5 h-5 text-purple-400"/> Primary Objective</h2>
            
            {user?.level === 1 ? (
              <div>
                <div className="inline-block px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-full mb-4">LOCKED DASHBOARD</div>
                <h3 className="text-2xl font-black text-white mb-2">Level 1: Fundamentals</h3>
                <p className="text-slate-400 text-sm mb-6">Before you can access the full dashboard and analytics, you must pass the fundamental module. Complete the simulation to baseline your financial psychology.</p>
                <button onClick={() => navigate('/level1')} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2">
                  Start Level 1 <ArrowRight className="w-5 h-5"/>
                </button>
              </div>
            ) : (
              <div>
                <div className="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full mb-4 flex items-center gap-1 w-max">
                  <CheckCircle2 className="w-4 h-4" /> COMPLETED
                </div>
                <h3 className="text-2xl font-black text-white mb-2">Level 1: Fundamentals</h3>
                <p className="text-slate-400 text-sm mb-6">You have successfully mastered the basics. Full platform unlocked.</p>
                
                <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-400 text-sm">Completion Status</span>
                    <span className="text-white font-medium">{user?.level1Result?.status || 'Passed'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Score Achieved</span>
                    <span className="text-emerald-400 font-bold text-xl">{user?.level1Result?.score || 100}/100</span>
                  </div>
                </div>
                
                <button onClick={() => navigate('/dashboard')} className="w-full mt-6 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2">
                  Go to Dashboard <ArrowRight className="w-5 h-5"/>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
