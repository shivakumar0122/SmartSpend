import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/store';
import { Wallet, LogOut, LayoutDashboard, Settings, Gamepad2 } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed w-full z-50 glass-panel border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Wallet className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-300">
              SmartSpend
            </span>
          </Link>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="hidden md:flex items-center space-x-4 mr-4">
                  <div className="flex flex-col text-right">
                    <span className="text-sm font-medium">{user?.username}</span>
                    <span className="text-xs text-primary">Lvl {user?.level} | XP {user?.xp}</span>
                  </div>
                </div>
                <Link to="/dashboard" title="Dashboard" className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                  <LayoutDashboard className="h-5 w-5 text-slate-300" />
                </Link>
                <Link to="/games" title="Games Hub" className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                  <Gamepad2 className="h-5 w-5 text-slate-300" />
                </Link>
                <Link to="/setup" title="Reset Simulation" className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-300">
                  <Settings className="h-5 w-5" />
                </Link>
                <button onClick={handleLogout} title="Logout" className="p-2 hover:bg-slate-800 rounded-full transition-colors text-red-400">
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <Link to="/" className="btn-primary flex items-center space-x-2">
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
