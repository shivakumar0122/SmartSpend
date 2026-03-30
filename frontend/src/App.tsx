import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import GameSetup from './pages/GameSetup';
import GameSimulation from './pages/GameSimulation';
import ResultsScreen from './pages/ResultsScreen';
import { useStore } from './store/store';
import PageWrapper from './components/PageWrapper';
import LandingPage from './pages/LandingPage';
import ProfilePage from './pages/ProfilePage';
import Level1Game from './pages/Level1Game';
import { useLocation } from 'react-router-dom';
import Chatbot from './components/Chatbot';
import GamesHub from './pages/GamesHub';
import SavingsGoalGame from './pages/SavingsGoalGame';
import NeedsVsWantsGame from './pages/NeedsVsWantsGame';
import EmergencyScenarioGame from './pages/EmergencyScenarioGame';
import InvestmentSimulator from './pages/InvestmentSimulator';

function App() {
  const { loadUser, isAuthenticated, loading, user } = useStore();

  useEffect(() => {
    loadUser();
  }, []);

  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const GamePlaceholder = ({ gameName }: { gameName: string }) => (
    <PageWrapper>
      <div className="p-12 text-center h-[70vh] flex flex-col items-center justify-center">
        <h2 className="text-3xl font-black mb-4">{gameName} Coming Soon</h2>
        <p className="text-slate-400 mb-8">This simulation is currently under development.</p>
        <button onClick={() => window.history.back()} className="btn-primary">Back to Games</button>
      </div>
    </PageWrapper>
  );

  return (
    <div className="min-h-screen bg-darkBg text-white flex flex-col font-['Inter']">
      <Navbar />
      <main className="flex-1 overflow-x-hidden pt-16">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><LandingPage /></PageWrapper>} />
            <Route path="/login" element={isAuthenticated ? <Navigate to="/profile" /> : <PageWrapper><AuthPage /></PageWrapper>} />
            <Route path="/profile" element={isAuthenticated ? <PageWrapper><ProfilePage /></PageWrapper> : <Navigate to="/login" />} />
            <Route path="/level1" element={isAuthenticated ? <PageWrapper><Level1Game /></PageWrapper> : <Navigate to="/login" />} />
            <Route path="/dashboard" element={isAuthenticated ? (user && user.level === 1 ? <Navigate to="/profile" /> : <PageWrapper><Dashboard /></PageWrapper>) : <Navigate to="/login" />} />
            <Route path="/setup" element={isAuthenticated ? <PageWrapper><GameSetup /></PageWrapper> : <Navigate to="/login" />} />
            <Route path="/simulation" element={isAuthenticated ? <PageWrapper><GameSimulation /></PageWrapper> : <Navigate to="/login" />} />
            <Route path="/results" element={isAuthenticated ? <PageWrapper><ResultsScreen /></PageWrapper> : <Navigate to="/login" />} />
            <Route path="/games" element={isAuthenticated ? <PageWrapper><GamesHub /></PageWrapper> : <Navigate to="/login" />} />
            {/* Game Implementation */}
            <Route path="/games/savings" element={isAuthenticated ? <SavingsGoalGame /> : <Navigate to="/login" />} />
            <Route path="/games/needs-vs-wants" element={isAuthenticated ? <NeedsVsWantsGame /> : <Navigate to="/login" />} />
            <Route path="/games/emergency" element={isAuthenticated ? <EmergencyScenarioGame /> : <Navigate to="/login" />} />
            <Route path="/games/invest" element={isAuthenticated ? <InvestmentSimulator /> : <Navigate to="/login" />} />
            <Route path="/games/:id" element={isAuthenticated ? <GamePlaceholder gameName="Game" /> : <Navigate to="/login" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Chatbot />
    </div>
  );
}

export default App;
