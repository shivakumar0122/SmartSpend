import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import User, { IBudget } from '../models/User';
import { PERSONA_INCOME, PERSONA_BUDGET_RATIOS, initSimState, generateMonthFeedback, calculateXPReward } from '../engine/stateManager';
import { createEngine } from '../engine/simulationEngine';
import { analyzeUserBehavior, getChatbotResponse } from '../engine/advisorEngine';

// ── GET /api/persona ────────────────────────────────────────────────
export const getPersona = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user.id).select('persona budget');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const personaKey = user.persona as keyof typeof PERSONA_INCOME;
    res.json({
      persona: user.persona,
      incomeInfo: PERSONA_INCOME[personaKey],
      defaultRatios: PERSONA_BUDGET_RATIOS[personaKey],
      savedBudget: user.budget,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving persona' });
  }
};

// ── POST /api/budget ────────────────────────────────────────────────
export const setBudget = async (req: AuthRequest, res: Response) => {
  try {
    const { persona, income, essentials, savings, lifestyle, emergency } = req.body;

    if (!income || income <= 0) {
      return res.status(400).json({ message: 'Valid income is required' });
    }
    if (essentials + savings + lifestyle + emergency > income) {
      return res.status(400).json({ message: 'Total allocation exceeds income' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const budget: IBudget = { income, essentials, savings, lifestyle, emergency };
    user.persona = persona;
    user.budget = budget;
    
    // START INSTANT SIMULATION
    const engine = createEngine(persona, budget);
    let state = initSimState(budget);
    const monthDecisions: any[] = [];

    // Advance through 4 weeks instantly
    for (let week = 1; week <= 4; week++) {
      const weekState = engine.advanceWeek(state);
      // AI chooses first option for instant results
      const result = engine.evaluateChoice(weekState.stateAfterFixed, weekState.scenario.id, 0);
      state = result.updatedState;
      monthDecisions.push({
        step: week,
        scenario: weekState.scenario.title,
        choice: weekState.scenario.choices[0].label,
        savingsChange: result.savingsChange,
        expenseChange: result.expenseChange,
        debtChange: result.debtChange,
        healthChange: result.healthChange
      });
    }

    // Finalize Month
    const summary = engine.getMonthSummary(state, user.badges || []);
    user.simState = state;
    user.xp = (user.xp || 0) + summary.xpEarned;
    user.badges = Array.from(new Set([...(user.badges || []), ...summary.newBadges]));
    
    // Level Up
    while (user.xp >= user.level * 200) user.level += 1;

    // Save to History
    user.monthHistory.push({
      month: (user.monthHistory?.length || 0) + 1,
      totalSavings: state.savings,
      totalExpenses: state.expenses,
      finalBalance: state.currentBalance,
      finalHealth: summary.finalHealthScore,
      decisions: monthDecisions
    });

    await user.save();
    res.json({ message: 'Monthly simulation complete instantly!', user, summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error in instant simulation' });
  }
};

// ── GET /api/scenario ───────────────────────────────────────────────
export const getScenario = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.budget?.income) {
      return res.status(400).json({ message: 'Please set your budget first' });
    }

    if (user.simState?.monthCompleted) {
      return res.status(200).json({ monthCompleted: true, simState: user.simState });
    }

    // Use SimulationEngine to advance the week (applies fixed expenses + picks scenario)
    const engine  = createEngine(user.persona, user.budget);
    const weekState = engine.advanceWeek(user.simState);

    // Persist the state after fixed deductions
    user.simState = weekState.stateAfterFixed;
    await user.save();

    res.json({
      simState: user.simState,
      scenario: weekState.scenario,
      weeklyFixedDeducted: weekState.fixedExpenses,
      weekNumber: weekState.weekNumber,
      stepIndex: user.simState.stepIndex,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating scenario' });
  }
};

// ── POST /api/decision ──────────────────────────────────────────────
export const processDecision = async (req: AuthRequest, res: Response) => {
  try {
    const { scenarioId, choiceIndex } = req.body;
    if (scenarioId === undefined || choiceIndex === undefined) {
      return res.status(400).json({ message: 'scenarioId and choiceIndex are required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.simState?.monthCompleted) {
      return res.status(400).json({ message: 'Month already completed. View summary or start a new month.' });
    }

    // Use SimulationEngine to evaluate the choice
    const engine = createEngine(user.persona, user.budget);
    const result = engine.evaluateChoice(user.simState, scenarioId, choiceIndex);
    user.simState = result.updatedState;

    // Month completed: award XP, save to history
    if (result.updatedState.monthCompleted) {
      const xpEarned = calculateXPReward(result.updatedState.healthScore);
      user.xp = (user.xp || 0) + xpEarned;

      // Level up every 200 XP
      while (user.xp >= user.level * 200) {
        user.level += 1;
      }

      const monthNum = (user.monthHistory?.length || 0) + 1;
      user.monthHistory.push({
        month: monthNum,
        totalSavings: result.updatedState.savings,
        totalExpenses: result.updatedState.expenses,
        finalBalance: result.updatedState.currentBalance,
        finalHealth: result.updatedState.healthScore,
        decisions: [],
      });
    }

    await user.save();

    res.json({
      outcome: {
        choiceLabel: result.choiceLabel,
        feedback: result.feedback,
        savingsChange: result.savingsChange,
        expenseChange: result.expenseChange,
        debtChange: result.debtChange,
        healthChange: result.healthChange,
        warning: result.warning,
      },
      simState: result.updatedState,
      monthCompleted: result.updatedState.monthCompleted,
      xp: user.xp,
      level: user.level,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error processing decision' });
  }
};

// ── GET /api/progress ───────────────────────────────────────────────
export const getProgress = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user.id)
      .select('level xp persona budget simState monthHistory');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving progress' });
  }
};

// ── GET /api/summary ────────────────────────────────────────────────
export const getMonthSummary = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.simState?.monthCompleted) {
      return res.status(400).json({ message: 'Month not yet completed' });
    }

    const engine  = createEngine(user.persona, user.budget);
    const result  = engine.getMonthSummary(user.simState, user.badges || []);

    // Merge new badges into user profile and persist
    if (result.newBadges && result.newBadges.length > 0) {
      user.badges = Array.from(new Set([...(user.badges || []), ...result.newBadges]));
      await user.save();
    }

    res.json({
      summary: result,
      level: user.level,
      xp: user.xp,
      badges: user.badges,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error getting summary' });
  }
};

// ── POST /api/newmonth ──────────────────────────────────────────────
export const startNewMonth = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.budget?.income) {
      return res.status(400).json({ message: 'Set budget first before starting a month' });
    }

    user.simState = initSimState(user.budget);
    await user.save();
    res.json({ message: 'New month started!', simState: user.simState });
  } catch (err) {
    res.status(500).json({ message: 'Server error starting new month' });
  }
};

// ── POST /api/score ─────────────────────────────────────────────────
export const updateScoreManually = async (req: AuthRequest, res: Response) => {
  try {
    const { bonusXP, healthAdjustment } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.xp = (user.xp || 0) + (bonusXP || 0);
    if (user.simState) {
      user.simState.healthScore = Math.min(100, Math.max(0, user.simState.healthScore + (healthAdjustment || 0)));
    }
    if (user.xp >= user.level * 200) {
      user.level += 1;
    }
    await user.save();
    res.json({ message: 'Score updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating score' });
  }
};

// ── GET /api/advisor ────────────────────────────────────────────────
export const getAdvisorAnalysis = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.simState) return res.status(400).json({ message: 'No simulation state found' });

    const analysis = analyzeUserBehavior(user);
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving analysis' });
  }
};

// ── POST /api/chat ──────────────────────────────────────────────────
export const handleChat = async (req: AuthRequest, res: Response) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const analysis = analyzeUserBehavior(user);
    const reply = getChatbotResponse(message, analysis);

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: 'Server error in chatbot' });
  }
};

// ── POST /api/complete ──────────────────────────────────────────────
export const completeGame = async (req: AuthRequest, res: Response) => {
  try {
    const { gameId, success, score } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // 1. Calculate XP Reward
    let xpEarned = 50;
    if (success) xpEarned += 100;
    if (score && score > 80) xpEarned += 50;

    user.xp = (user.xp || 0) + xpEarned;
    
    // 2. Level Up
    const oldLevel = user.level;
    while (user.xp >= user.level * 200) {
      user.level += 1;
    }
    const leveledUp = user.level > oldLevel;

    // 3. Generate Personalized Advice based on Game
    let advice = {
      short: "Great work completing the challenge!",
      suggestion: "Keep practicing to master your financial habits.",
      warning: null as string | null
    };

    switch (gameId) {
      case 'savings':
        if (success) {
          advice.short = "You've mastered the art of disciplined saving!";
          advice.suggestion = "Try setting a larger target next time or automate your savings.";
        } else {
          advice.short = "It seems impulse spending got in the way.";
          advice.suggestion = "Review your 'Want' category. Small cuts lead to big goals.";
          advice.warning = "At this rate, major purchases will require high-interest loans.";
        }
        break;
      case 'needs-vs-wants':
        if (score > 80) {
          advice.short = "Your financial instinct is sharp!";
          advice.suggestion = "Apply this clarity to your real-world credit card usage.";
        } else {
          advice.short = "You're confusing 'Wants' with 'Needs'.";
          advice.suggestion = "Study the difference—it's the foundation of wealth.";
          advice.warning = "Overly classifying wants as needs leads to permanent debt.";
        }
        break;
      case 'emergency':
        if (success) {
          advice.short = "You handled the crisis like a pro!";
          advice.suggestion = "Ensure your emergency fund covers at least 6 months of expenses.";
        } else {
          advice.short = "That crisis hit hard.";
          advice.suggestion = "Prioritize building a 3-month survival fund immediately.";
          advice.warning = "Your current safety net is too thin for real-world shocks.";
        }
        break;
      case 'invest':
        if (success) {
          advice.short = "A balanced portfolio is your best friend.";
          advice.suggestion = "Don't let high crypto returns blind you to risk.";
        } else {
          advice.short = "Volatile markets can be unforgiving.";
          advice.suggestion = "Focus on blue-chip stocks and FDs for a stable core.";
          advice.warning = "Over-exposure to high-risk assets can wipe out years of savings.";
        }
        break;
    }

    await user.save();

    res.json({
      message: 'Game results processed!',
      xpEarned,
      leveledUp,
      newLevel: user.level,
      newXP: user.xp,
      advice
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error processing results' });
  }
};
