import { IUser } from '../models/User';

export interface AdvisorAnalysis {
  userType: 'Smart Saver' | 'Balanced Spender' | 'Overspender' | 'Risky Borrower';
  metrics: {
    savingsRate: number;
    expenseRatio: number;
    debtRatio: number;
  };
  scores: {
    savingScore: number;
    spendingScore: number;
    riskScore: number;
    finalScore: number;
  };
  advice: {
    short: string;
    suggestion: string;
    warning: string | null;
  };
}

/**
 * Core AI-like logic for financial behavior analysis
 */
export const analyzeUserBehavior = (user: IUser): AdvisorAnalysis => {
  const { savings, expenses, debt, healthScore } = user.simState;
  const income = user.budget?.income || 1; // avoid div by zero

  // 1. Calculate Core Metrics
  const savingsRate = Math.round((savings / income) * 100);
  const expenseRatio = Math.round((expenses / income) * 100);
  const debtRatio = Math.round((debt / (savings + 1)) * 100); // Debt relative to savings

  // 2. Scoring System (0-100)
  // Saving Score: High savings rate is good. Target: 20%+.
  const savingScore = Math.round(Math.min(100, (savingsRate / 20) * 100));
  
  // Spending Discipline: Low expense ratio relative to budget is good.
  const targetExpenses = (user.budget?.essentials || 0) + (user.budget?.lifestyle || 0);
  const spendingScore = Math.round(Math.max(0, Math.min(100, 100 - ((expenses - targetExpenses) / (targetExpenses || 1)) * 100)));

  // Risk Score: High debt and low health score contribute to risk.
  const riskScore = Math.round(Math.max(0, Math.min(100, (healthScore + (100 - Math.min(100, debtRatio))) / 2)));

  // Weighted Final Score
  const finalScore = Math.round((0.4 * savingScore) + (0.3 * spendingScore) + (0.3 * riskScore));

  // 3. Behavior Classification
  let userType: AdvisorAnalysis['userType'] = 'Balanced Spender';
  if (debtRatio > 50) userType = 'Risky Borrower';
  else if (savingsRate < 10 && expenseRatio > 70) userType = 'Overspender';
  else if (savingsRate > 25) userType = 'Smart Saver';

  // 4. Dynamic Advice Generation
  const advice = generateAdvice(userType, savingsRate, expenseRatio, debt, healthScore);

  return {
    userType,
    metrics: { savingsRate, expenseRatio, debtRatio },
    scores: { savingScore, spendingScore, riskScore, finalScore },
    advice
  };
};

const generateAdvice = (
  type: string, 
  savingsRate: number, 
  expenseRatio: number, 
  debt: number, 
  health: number
): AdvisorAnalysis['advice'] => {
  let short = `You are currently a ${type} with a savings rate of ${savingsRate}%.`;
  let suggestion = "Try to maintain a 20% savings habit for long-term growth.";
  let warning: string | null = null;

  switch (type) {
    case 'Smart Saver':
      short = `Impressive! You are a Smart Saver, prioritizing your future self.`;
      suggestion = "Consider moving some stagnant savings into diversified investments.";
      break;
    case 'Overspender':
      short = `Your spending is currently outpacing your goals, putting you in the Overspender category.`;
      suggestion = "Review your 'Lifestyle' choices—small cuts there will yield big savings.";
      warning = "At this rate, you won't have enough for an emergency fund within 3 months.";
      break;
    case 'Risky Borrower':
      short = `Your debt levels are high, making you a Risky Borrower.`;
      suggestion = "Allocate all surplus income to high-interest debt immediately.";
      warning = "Your credit health is at risk if debt exceeds 60% of your total assets.";
      break;
    case 'Balanced Spender':
      short = `You are a Balanced Spender, keeping a steady hand on your finances.`;
      suggestion = "Try to push your savings rate to 15% to reach 'Smart Saver' status.";
      break;
  }

  // Context-aware additions
  if (health < 40) warning = "Your financial health is critical. Focus only on essentials.";
  if (debt === 0 && savingsRate > 10) suggestion = "Since you are debt-free, you could start an investment portfolio.";

  return { short, suggestion, warning };
};

/**
 * Chatbot Intent Detection & Response
 */
export const getChatbotResponse = (query: string, analysis: AdvisorAnalysis): string => {
  const q = query.toLowerCase();

  // 1. Overall Status / Summary
  if (q.includes('status') || q.includes('summary') || q.includes('who am i') || q.includes('type')) {
    return `Currently, you are classified as a "${analysis.userType}". Your Financial Index is ${analysis.scores.finalScore}/100. ${analysis.advice.short}`;
  }

  // 2. Performance & Health
  if (q.includes('performance') || q.includes('how am i doing') || q.includes('score') || q.includes('health')) {
    const healthText = analysis.scores.riskScore > 70 ? "Your financial safety is excellent." : "Your financial safety is a bit concerning.";
    return `Your overall score is ${analysis.scores.finalScore}/100. ${healthText} Your Discipline score is ${analysis.scores.spendingScore} and Saving score is ${analysis.scores.savingScore}. ${analysis.advice.warning || ''}`;
  }
  
  // 3. Savings & Investments
  if (q.includes('save') || q.includes('savings') || q.includes('invest')) {
    if (analysis.metrics.savingsRate < 10) {
      return `Your savings rate is quite low at ${analysis.metrics.savingsRate}%. I recommend looking at your lifestyle expenses to free up at least 15% of your income. ${analysis.advice.suggestion}`;
    }
    return `Great job! Your savings rate is ${analysis.metrics.savingsRate}%. Since you're doing well, ${analysis.advice.suggestion}`;
  }

  // 4. Spending & Budget
  if (q.includes('spend') || q.includes('expense') || q.includes('buy') || q.includes('budget')) {
    return `You're spending about ${analysis.metrics.expenseRatio}% of your income. ${analysis.userType === 'Overspender' ? 'You should definitely cut back on non-essentials.' : 'Your spending is disciplined.'} My advice: ${analysis.advice.suggestion}`;
  }

  // 5. Debt & Risk
  if (q.includes('debt') || q.includes('loan') || q.includes('borrow') || q.includes('risk')) {
    if (analysis.metrics.debtRatio > 0) {
      return `Your debt ratio is ${analysis.metrics.debtRatio}% relative to your savings. This is a significant risk factor. ${analysis.advice.warning || 'Try to clear your balances as soon as possible.'}`;
    }
    return "You have zero debt, which is fantastic! You have a very low risk profile right now.";
  }

  // 6. Strategy & Help
  if (q.includes('help') || q.includes('tip') || q.includes('strategy') || q.includes('advice')) {
    return `Based on your profile as a ${analysis.userType}, here is my top tip: ${analysis.advice.suggestion}`;
  }

  return `I can help you analyze your finances! Ask me about your "score", "savings rate", "debt", or for a "status summary". I'm currently tracking your ${analysis.userType} behavior patterns.`;
};
