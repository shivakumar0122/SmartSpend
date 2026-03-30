// ================================================================
// SIMULATION ENGINE — Top-level orchestrator for a virtual month
//
// Responsibilities:
//   1. Start a new month (initialise state from budget)
//   2. Advance week-by-week (deduct fixed expenses → pick scenario)
//   3. Evaluate user decisions (validate + apply impacts)
//   4. Track & return the running financial state
//   5. Produce an end-of-month summary when all 4 weeks are done
// ================================================================

import { ISimState, IBudget } from '../models/User';
import {
  initSimState,
  applyFixedExpenses,
  applyDecisionToState,
  getWeeklyFixedExpenses,
  generateMonthFeedback,
  calculateXPReward,
} from './stateManager';
import {
  Scenario,
  getRandomScenarios,
  getRandomOfType,
  ScenarioType,
} from './scenarioGenerator';
import { evaluateDecision, EvaluationResult } from './decisionEvaluator';
import { refineFinalScore, evaluateMonthBadges } from './gamificationManager';

// ── Types ─────────────────────────────────────────────────────────

export interface WeekState {
  weekNumber: number;          // 1–4
  fixedExpenses: number;       // ₹ deducted automatically this week
  scenario: Scenario;          // random event presented to player
  stateAfterFixed: ISimState;  // state after fixed deductions, before decision
}

export interface MonthSummary {
  totalSavings: number;
  totalExpenses: number;
  finalBalance: number;
  totalDebt: number;
  finalHealthScore: number;
  feedback: string;
  xpEarned: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  monthCompleted: boolean;
}

// ── Helpers ────────────────────────────────────────────────────────

const getGrade = (healthScore: number): MonthSummary['grade'] => {
  if (healthScore >= 85) return 'A+';
  if (healthScore >= 70) return 'A';
  if (healthScore >= 55) return 'B';
  if (healthScore >= 40) return 'C';
  return 'D';
};

// ── Engine Class ───────────────────────────────────────────────────

export class SimulationEngine {
  private budget: IBudget;
  private persona: string;

  constructor(persona: string, budget: IBudget) {
    this.budget  = budget;
    this.persona = persona;
  }

  // ── 1. Start / Reset Month ─────────────────────────────────────
  /**
   * Returns a fresh simulation state for the beginning of a new month.
   * Call this when the user clicks "Start Month" or "New Month".
   */
  startMonth(): ISimState {
    return initSimState(this.budget);
  }

  // ── 2. Advance to Next Week ────────────────────────────────────
  /**
   * Applies fixed weekly expenses to the current state,
   * then picks and returns a random real-life scenario.
   *
   * @param currentState  The persisted state from MongoDB
   * @param forceType     Optionally guarantee a scenario type (e.g. first week = income)
   */
  advanceWeek(currentState: ISimState, forceType?: ScenarioType): WeekState {
    if (currentState.monthCompleted) {
      throw new Error('Month is already completed. Call startMonth() to begin a new month.');
    }

    const fixedExpenses    = getWeeklyFixedExpenses(this.budget);
    const stateAfterFixed  = applyFixedExpenses(currentState, fixedExpenses);
    const weekNumber       = stateAfterFixed.stepIndex + 1; // stepIndex increments in applyFixedExpenses? No — stepIndex increments in applyDecisionToState, so week = stepIndex + 1 here

    // Pick scenario: optionally force a type, otherwise random
    let scenario: Scenario;
    if (forceType) {
      scenario = getRandomOfType(forceType, this.persona)
        ?? getRandomScenarios(this.persona, 1)[0];
    } else {
      scenario = getRandomScenarios(this.persona, 1)[0];
    }

    return {
      weekNumber,
      fixedExpenses,
      scenario,
      stateAfterFixed,
    };
  }

  // ── 3. Evaluate Decision ───────────────────────────────────────
  /**
   * Applies the player's chosen decision to the post-fixed-expense state.
   * Returns the full evaluation result including updated state.
   *
   * @param stateAfterFixed  State after fixed expenses have been applied (from advanceWeek)
   * @param scenarioId       The scenario the player is responding to
   * @param choiceIndex      Index of the player's chosen option (0-based)
   */
  evaluateChoice(
    stateAfterFixed: ISimState,
    scenarioId: string,
    choiceIndex: number
  ): EvaluationResult {
    return evaluateDecision(scenarioId, choiceIndex, stateAfterFixed);
  }

  // ── 4. Full Week Pipeline ──────────────────────────────────────
  /**
   * Convenience method: advance week + evaluate decision in one call.
   * Returns the final state, the scenario shown, and the outcome.
   */
  processWeek(
    currentState: ISimState,
    scenarioId: string,
    choiceIndex: number,
    forceType?: ScenarioType
  ): { weekState: WeekState; result: EvaluationResult } {
    const weekState = this.advanceWeek(currentState, forceType);
    const result    = this.evaluateChoice(weekState.stateAfterFixed, scenarioId, choiceIndex);
    return { weekState, result };
  }

  // ── 5. Month Summary ───────────────────────────────────────────
  /**
   * Generates the end-of-month summary with grade, feedback, and XP.
   * Should only be called when simState.monthCompleted === true.
   */
  getMonthSummary(finalState: ISimState, currentBadges: string[]): MonthSummary & { newBadges: string[] } {
    if (!finalState.monthCompleted) {
      throw new Error('Cannot generate summary — month is not complete yet.');
    }

    // Refinement Step 402: Use refined gamification score
    const finalRefinedScore = refineFinalScore(finalState, this.budget);
    const newBadges = evaluateMonthBadges(finalState, this.budget, currentBadges);

    const feedback = generateMonthFeedback(finalState, this.budget);
    const xpEarned = calculateXPReward(finalRefinedScore);
    const grade    = getGrade(finalRefinedScore);

    return {
      totalSavings:     finalState.savings,
      totalExpenses:    finalState.expenses,
      finalBalance:     finalState.currentBalance,
      totalDebt:        finalState.debt,
      finalHealthScore: finalRefinedScore,
      feedback,
      xpEarned,
      grade,
      monthCompleted:   true,
      newBadges,
    };
  }
}

// ── Factory Helper ─────────────────────────────────────────────────
/**
 * Quick factory — creates an engine for the given user profile.
 */
export const createEngine = (persona: string, budget: IBudget): SimulationEngine => {
  return new SimulationEngine(persona, budget);
};
