// ================================================================
// STATE MANAGER — Central simulation state for a virtual month
// CRITICAL: This persists between steps (fixes reset bug)
// ================================================================

import { ISimState, IBudget } from '../models/User';

export { ISimState, IBudget };

// Persona-based realistic income bands (in ₹)
export const PERSONA_INCOME = {
  'Student':              { min: 5000,  max: 20000,  default: 10000 },
  'Working Professional': { min: 30000, max: 100000, default: 50000 },
  'Young Family':         { min: 50000, max: 200000, default: 80000 },
};

// Persona-based budget percentage defaults
export const PERSONA_BUDGET_RATIOS = {
  'Student':              { essentials: 0.50, savings: 0.15, lifestyle: 0.25, emergency: 0.10 },
  'Working Professional': { essentials: 0.45, savings: 0.25, lifestyle: 0.20, emergency: 0.10 },
  'Young Family':         { essentials: 0.55, savings: 0.20, lifestyle: 0.15, emergency: 0.10 },
};

// Weekly deduction = essentials portion / 4 (4 weeks in a month)
export const getWeeklyFixedExpenses = (budget: IBudget): number => {
  return Math.round(budget.essentials / 4);
};

// Initialize a fresh simulation state for the start of a new month
export const initSimState = (budget: IBudget): ISimState => ({
  currentBalance: budget.income,
  savings: budget.savings,
  expenses: 0,
  debt: 0,
  healthScore: 50, // Always starts at 50 per spec
  stepIndex: 0,
  monthCompleted: false,
  weeklySnapshots: [],
});

// Apply weekly fixed expenses (rent/bills/groceries) to state
export const applyFixedExpenses = (state: ISimState, weeklyFixed: number): ISimState => ({
  ...state,
  currentBalance: Math.max(0, state.currentBalance - weeklyFixed),
  expenses: state.expenses + weeklyFixed,
});

// Apply a decision outcome to state — returns NEW state object (immutable update)
export const applyDecisionToState = (
  state: ISimState,
  savingsChange: number,
  expenseChange: number,
  debtChange: number,
  healthChange: number
): ISimState => {
  const newSavings     = Math.max(0, state.savings + savingsChange);
  const newExpenses    = state.expenses + Math.max(0, expenseChange);
  const newDebt        = Math.max(0, state.debt + debtChange);
  const newBalance     = Math.max(0, state.currentBalance + savingsChange - Math.max(0, expenseChange));
  const newHealth      = Math.min(100, Math.max(0, state.healthScore + healthChange));
  const newStepIndex   = state.stepIndex + 1;
  const monthCompleted = newStepIndex >= 4;

  const newSnapshot = {
    week: newStepIndex,
    balance: newBalance,
    savings: newSavings,
    expenses: newExpenses,
    debt: newDebt,
    health: newHealth,
  };

  return {
    currentBalance: newBalance,
    savings: newSavings,
    expenses: newExpenses,
    debt: newDebt,
    healthScore: newHealth,
    stepIndex: newStepIndex,
    monthCompleted,
    weeklySnapshots: [...(state.weeklySnapshots || []), newSnapshot],
  };
};

// Personalized end-of-month coach feedback
export const generateMonthFeedback = (state: ISimState, budget: IBudget): string => {
  if (state.healthScore >= 80) {
    return "🏆 Outstanding! You navigated the month like a financial champion. Your emergency fund is strong and savings are growing!";
  } else if (state.healthScore >= 60) {
    return "✅ Good job! You made decent financial choices this month. Focus on reducing unnecessary expenses and building your emergency fund.";
  } else if (state.healthScore >= 40) {
    return "⚠️ Average month. You survived but barely. Consider trimming lifestyle expenses next month and prioritizing debt payments.";
  } else if (state.debt > budget.income) {
    return "🆘 Critical Alert! Your debt exceeds your monthly income. Avoid new loans and focus entirely on debt repayment first.";
  } else {
    return "📉 Rough month. Your financial health took a beating. Start fresh next month with better planning — small wins compound!";
  }
};

// XP reward based on end-of-month health score
export const calculateXPReward = (healthScore: number): number => {
  if (healthScore >= 80) return 100;
  if (healthScore >= 60) return 60;
  if (healthScore >= 40) return 30;
  return 10;
};
