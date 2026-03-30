// ================================================================
// DECISION EVALUATOR — Evaluates user choice and returns outcome
// ================================================================

import { DecisionChoice, getScenarioById } from './scenarioGenerator';
import { ISimState } from '../models/User';
import { applyDecisionToState } from './stateManager';

export interface EvaluationResult {
  updatedState: ISimState;
  choiceLabel: string;
  feedback: string;
  savingsChange: number;
  expenseChange: number;
  debtChange: number;
  healthChange: number;
  warning?: string;
}

export const evaluateDecision = (
  scenarioId: string,
  choiceIndex: number,
  currentState: ISimState
): EvaluationResult => {
  const scenario = getScenarioById(scenarioId);
  if (!scenario) throw new Error(`Scenario "${scenarioId}" not found`);

  const choice: DecisionChoice = scenario.choices[choiceIndex];
  if (!choice) throw new Error(`Choice index ${choiceIndex} is invalid for scenario "${scenarioId}"`);

  // Mutable working copy of choice impacts
  let savingsChange  = choice.savingsChange;
  let expenseChange  = choice.expenseChange;
  let debtChange     = choice.debtChange;
  let healthChange   = choice.healthChange;
  let feedback       = choice.feedback;
  let warning: string | undefined;

  // Validate: does the user have enough savings to cover a savings withdrawal?
  if (savingsChange < 0 && currentState.savings < Math.abs(savingsChange)) {
    const shortfall = Math.abs(savingsChange) - currentState.savings;
    const penalty   = Math.round(shortfall * 0.10); // 10% interest penalty
    debtChange   += shortfall + penalty;
    savingsChange = -currentState.savings; // drain what's available
    healthChange  -= 8;
    warning = `Insufficient savings! ₹${shortfall.toLocaleString('en-IN')} was added to debt with a 10% interest penalty (₹${penalty.toLocaleString('en-IN')}).`;
  }

  const updatedState = applyDecisionToState(
    currentState,
    savingsChange,
    expenseChange,
    debtChange,
    healthChange
  );

  return {
    updatedState,
    choiceLabel: choice.label,
    feedback,
    savingsChange,
    expenseChange,
    debtChange,
    healthChange,
    warning,
  };
};
