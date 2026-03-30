import mongoose, { Schema, Document } from 'mongoose';

// ── Interfaces ────────────────────────────────────────────────────
export interface ISimState {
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

export interface IBudget {
  income: number;
  essentials: number;
  savings: number;
  lifestyle: number;
  emergency: number;
}

export interface IDecision {
  step: number;
  scenario: string;
  choice: string;
  savingsChange: number;
  expenseChange: number;
  debtChange: number;
  healthChange: number;
}

export interface IMonthHistory {
  month: number;
  totalSavings: number;
  totalExpenses: number;
  finalBalance: number;
  finalHealth: number;
  decisions: IDecision[];
}

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  persona: 'Student' | 'Working Professional' | 'Young Family' | string;
  level: number;
  xp: number;
  level1Result?: {
    score: number;
    status: string;
    decisions: string;
  };
  simState: ISimState;
  budget: IBudget;
  monthHistory: IMonthHistory[];
  badges: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ── Sub-schemas ───────────────────────────────────────────────────
const SimStateSchema = new Schema<ISimState>({
  currentBalance: { type: Number, default: 0 },
  savings:        { type: Number, default: 0 },
  expenses:       { type: Number, default: 0 },
  debt:           { type: Number, default: 0 },
  healthScore:    { type: Number, default: 50 },
  stepIndex:      { type: Number, default: 0 },
  monthCompleted: { type: Boolean, default: false },
  weeklySnapshots: [{
    week: Number,
    balance: Number,
    savings: Number,
    expenses: Number,
    debt: Number,
    health: Number,
  }],
}, { _id: false });

const BudgetSchema = new Schema<IBudget>({
  income:     { type: Number, default: 0 },
  essentials: { type: Number, default: 0 },
  savings:    { type: Number, default: 0 },
  lifestyle:  { type: Number, default: 0 },
  emergency:  { type: Number, default: 0 },
}, { _id: false });

const DecisionSchema = new Schema<IDecision>({
  step:          Number,
  scenario:      String,
  choice:        String,
  savingsChange: Number,
  expenseChange: Number,
  debtChange:    Number,
  healthChange:  Number,
}, { _id: false });

const MonthHistorySchema = new Schema<IMonthHistory>({
  month:         Number,
  totalSavings:  Number,
  totalExpenses: Number,
  finalBalance:  Number,
  finalHealth:   Number,
  decisions:     [DecisionSchema],
}, { _id: false });

const Level1ResultSchema = new Schema({
  score: { type: Number, default: 0 },
  status: { type: String, default: 'Incomplete' },
  decisions: { type: String, default: '' },
}, { _id: false });

// ── Main schema ───────────────────────────────────────────────────
const UserSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  persona:  { type: String, default: 'Student' },
  level:    { type: Number, default: 1 },
  xp:       { type: Number, default: 0 },
  level1Result: { type: Level1ResultSchema, default: null },
  simState:     { type: SimStateSchema,    default: () => ({}) },
  budget:       { type: BudgetSchema,      default: () => ({}) },
  monthHistory: { type: [MonthHistorySchema], default: [] },
  badges:       { type: [String], default: [] },
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);
