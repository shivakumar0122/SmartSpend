import { ISimState, IBudget, IUser } from '../models/User';

export const BADGE_DEFINITIONS = {
  SMART_SAVER: { id: 'SMART_SAVER', name: 'Smart Saver', desc: 'Saved more than 20% of monthly income!' },
  BUDGET_MASTER: { id: 'BUDGET_MASTER', name: 'Budget Master', desc: 'Stayed within primary budget limits.' },
  DEBT_AVOIDER: { id: 'DEBT_AVOIDER', name: 'Debt Avoider', desc: 'Completed a month with zero debt impact.' },
};

/**
 * Evaluates and returns any new badges the user earned this month.
 */
export const evaluateMonthBadges = (state: ISimState, budget: IBudget, existingBadges: string[]): string[] => {
  const newBadges: string[] = [];

  // 1. Smart Saver: Savings > 20% of income
  if (state.savings > (budget.income * 0.20)) {
    if (!existingBadges.includes('SMART_SAVER')) newBadges.push('SMART_SAVER');
  }

  // 2. Budget Master: Total expenses didn't exceed allocated Essentials + Lifestyle
  if (state.expenses <= (budget.essentials + budget.lifestyle)) {
    if (!existingBadges.includes('BUDGET_MASTER')) newBadges.push('BUDGET_MASTER');
  }

  // 3. Debt Avoider: Finished with 0 debt
  if (state.debt === 0) {
    if (!existingBadges.includes('DEBT_AVOIDER')) newBadges.push('DEBT_AVOIDER');
  }

  return newBadges;
};

/**
 * Refined health score calculation at end of month based on specific criteria.
 * Starts from current healthScore and applies weighted bonuses/penalties.
 */
export const refineFinalScore = (state: ISimState, budget: IBudget): number => {
  let score = state.healthScore;

  // Criterion: Savings Rate (0-15 point swing)
  const savingsRate = state.savings / budget.income;
  if (savingsRate >= 0.3) score += 15;
  else if (savingsRate >= 0.2) score += 10;
  else if (savingsRate < 0.1) score -= 5;

  // Criterion: Debt Burden (-20 to 0 point swing)
  if (state.debt > 0) {
    const debtRatio = state.debt / budget.income;
    score -= Math.min(20, Math.round(debtRatio * 15));
  } else {
    score += 5; // Bonus for no debt
  }

  // Criterion: Spending Discipline (Essentials check)
  if (state.expenses > budget.essentials + budget.lifestyle) {
    score -= 10;
  }

  return Math.max(0, Math.min(100, score));
};
