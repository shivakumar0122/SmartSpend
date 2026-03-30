import { create } from 'zustand';
import api from '../utils/api';

interface Budget {
  income: number;
  essentials: number;
  savings: number;
  lifestyle: number;
  emergency: number;
}

interface SimState {
  currentBalance: number;
  savings: number;
  expenses: number;
  debt: number;
  healthScore: number;
  stepIndex: number;
  monthCompleted: boolean;
  weeklySnapshots: {
    week: number;
    balance: number;
    savings: number;
    expenses: number;
    debt: number;
    health: number;
  }[];
}

interface User {
  id: string;
  username: string;
  email: string;
  persona: string;
  level: number;
  xp: number;
  budget?: Budget;
  simState?: SimState;
  monthHistory?: any[];
  badges?: string[];
  level1Result?: {
    score: number;
    status: string;
    decisions: string;
  };
}

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (userData: any, token: string) => void;
  logout: () => void;
  loadUser: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  isAuthenticated: false,
  loading: true,

  login: (userData, token) => {
    localStorage.setItem('token', token);
    set({ user: userData, isAuthenticated: true, loading: false });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, isAuthenticated: false, loading: false });
  },

  loadUser: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      set({ loading: false });
      return;
    }
    try {
      const res = await api.get('/auth/me');
      set({ user: res.data as User, isAuthenticated: true, loading: false });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, isAuthenticated: false, loading: false });
    }
  },

  updateUser: (data) =>
    set((state) => ({ user: state.user ? { ...state.user, ...data } : null })),
}));
