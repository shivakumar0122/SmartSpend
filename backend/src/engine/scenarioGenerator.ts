// ================================================================
// SCENARIO GENERATOR — Expanded real-life financial events library
// Modular, scalable, persona-aware
// ================================================================

export interface DecisionChoice {
  label: string;
  savingsChange: number;   // +gain / -loss from savings vault
  expenseChange: number;   // +spent / 0 if no expense
  debtChange: number;      // +new debt / -debt repaid
  healthChange: number;    // impact on Financial Health Score
  feedback: string;        // personalized coach tip shown after choice
}

export type ScenarioType = 'expense' | 'income' | 'opportunity' | 'risk' | 'temptation';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic';

export interface Scenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: Rarity;
  type: ScenarioType;
  choices: DecisionChoice[];
  personas?: string[]; // If set, only shown to these personas
}

// ================================================================
// SCENARIO LIBRARY
// ================================================================
export const SCENARIOS: Scenario[] = [

  // ── MEDICAL EMERGENCY ──────────────────────────────────────────
  {
    id: 'medical_emergency_minor',
    title: 'Minor Medical Emergency',
    description: 'You had an unexpected health scare — a visit to the clinic, lab tests, and medicines totalling ₹4,500.',
    icon: '🏥',
    rarity: 'common',
    type: 'risk',
    choices: [
      {
        label: 'Pay from emergency fund',
        savingsChange: -4500, expenseChange: 4500, debtChange: 0, healthChange: +12,
        feedback: 'Perfect! This is exactly what emergency funds are for. No debt incurred!'
      },
      {
        label: 'Use a credit card',
        savingsChange: 0, expenseChange: 4500, debtChange: 5200, healthChange: -8,
        feedback: 'Credit cards charge ~15–20% interest. Build an emergency fund to avoid this.'
      },
      {
        label: 'Borrow from family',
        savingsChange: 0, expenseChange: 4500, debtChange: 4500, healthChange: -3,
        feedback: 'Better than credit cards. Repay quickly to maintain trust and keep relationships healthy.'
      },
      {
        label: 'Delay treatment to save money',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: -20,
        feedback: '⚠️ Never delay medical care. A worsening condition costs far more — in money and wellbeing.'
      },
    ]
  },

  {
    id: 'medical_emergency_major',
    title: 'Major Medical Emergency',
    description: 'A sudden hospitalisation! Bills run up to ₹25,000 for a 2-night stay, surgery prep, and medicines.',
    icon: '🚨',
    rarity: 'rare',
    type: 'risk',
    choices: [
      {
        label: 'Claim health insurance',
        savingsChange: -2000, expenseChange: 2000, debtChange: 0, healthChange: +20,
        feedback: '🏆 Health insurance is the ultimate financial safety net. You only paid the deductible!'
      },
      {
        label: 'Pay from savings',
        savingsChange: -25000, expenseChange: 25000, debtChange: 0, healthChange: +5,
        feedback: 'Savings used wisely — but this highlights the need for health insurance. Get one!'
      },
      {
        label: 'Take a personal loan',
        savingsChange: 0, expenseChange: 25000, debtChange: 28000, healthChange: -15,
        feedback: 'A loan at 12–18% interest adds significant long-term burden. Prioritise insurance next month.'
      },
      {
        label: 'Use savings + credit combo',
        savingsChange: -10000, expenseChange: 25000, debtChange: 16500, healthChange: -5,
        feedback: 'Partial savings usage is smart. Work on paying the credit portion off quickly.'
      },
    ]
  },

  // ── JOB BONUS / INCOME BOOST ───────────────────────────────────
  {
    id: 'job_bonus',
    title: 'Surprise Job Bonus!',
    description: 'Your manager recognised your hard work — you received a one-time performance bonus of ₹12,000. What will you do?',
    icon: '🎉',
    rarity: 'epic',
    type: 'income',
    personas: ['Working Professional'],
    choices: [
      {
        label: 'Put 100% into savings',
        savingsChange: 12000, expenseChange: 0, debtChange: 0, healthChange: +20,
        feedback: '🏆 Wealth-builder move! You avoided lifestyle inflation and strengthened your financial foundation.'
      },
      {
        label: 'Save 70%, treat yourself with 30%',
        savingsChange: 8400, expenseChange: 3600, debtChange: 0, healthChange: +14,
        feedback: 'Balanced and sustainable. Rewarding yourself occasionally is healthy — just keep it disciplined.'
      },
      {
        label: 'Use it to pay off existing debt',
        savingsChange: 0, expenseChange: 0, debtChange: -12000, healthChange: +18,
        feedback: 'Paying off high-interest debt = guaranteed high return. Excellent financial instinct!'
      },
      {
        label: 'Spend it all on a gadget upgrade',
        savingsChange: 0, expenseChange: 12000, debtChange: 0, healthChange: -8,
        feedback: '⚠️ Lifestyle inflation at its finest. The bonus is gone but your financial position didn\'t improve.'
      },
    ]
  },

  {
    id: 'salary_raise',
    title: 'Annual Salary Increment!',
    description: 'You received a 15% salary hike — an extra ₹6,000/month. The real test: will you save it or spend it?',
    icon: '📈',
    rarity: 'epic',
    type: 'income',
    personas: ['Working Professional', 'Young Family'],
    choices: [
      {
        label: 'Increase SIP / savings rate by same amount',
        savingsChange: 6000, expenseChange: 0, debtChange: 0, healthChange: +22,
        feedback: '🏆 The golden rule: save every raise before your lifestyle adjusts. Compound interest will multiply this!'
      },
      {
        label: 'Split: ₹3,000 saved, ₹3,000 lifestyle',
        savingsChange: 3000, expenseChange: 3000, debtChange: 0, healthChange: +10,
        feedback: 'Balanced approach. Half saved is still an improvement — just avoid letting the lifestyle portion creep up.'
      },
      {
        label: 'Upgrade apartment and car',
        savingsChange: 0, expenseChange: 6000, debtChange: 0, healthChange: -10,
        feedback: '⚠️ Classic lifestyle inflation trap. More income + more spending = zero progress. Break the cycle!'
      },
    ]
  },

  {
    id: 'freelance_gig',
    title: 'Freelance Side Gig Offer',
    description: 'A client needs a weekend project done — 2 days of work worth ₹5,000. Do you take it?',
    icon: '💻',
    rarity: 'uncommon',
    type: 'income',
    choices: [
      {
        label: 'Accept and save the income',
        savingsChange: 5000, expenseChange: 0, debtChange: 0, healthChange: +10,
        feedback: 'Smart! Extra income directly into savings accelerates your financial goals significantly.'
      },
      {
        label: 'Accept and invest in a SIP',
        savingsChange: 0, expenseChange: 5000, debtChange: 0, healthChange: +15,
        feedback: '🏆 Investing idle income creates long-term wealth. Even small SIPs compound beautifully over time.'
      },
      {
        label: 'Decline — need the rest',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +3,
        feedback: 'Rest is valid. Mental health is wealth too. Just look for the next opportunity when refreshed.'
      },
    ]
  },

  // ── CAR REPAIR ─────────────────────────────────────────────────
  {
    id: 'car_repair_minor',
    title: 'Car Repair — Minor',
    description: 'Your car is making strange noises. A mechanic visit reveals a brake pad replacement is needed — total: ₹3,500.',
    icon: '🔧',
    rarity: 'common',
    type: 'expense',
    choices: [
      {
        label: 'Fix it immediately from savings',
        savingsChange: -3500, expenseChange: 3500, debtChange: 0, healthChange: +8,
        feedback: 'Smart move! Brakes are a safety issue. Fixing it now prevents a costlier accident later.'
      },
      {
        label: 'Negotiate a payment plan with the mechanic',
        savingsChange: -1200, expenseChange: 3500, debtChange: 2300, healthChange: +2,
        feedback: 'Reasonable approach. Pay off the instalment quickly to avoid interest accumulation.'
      },
      {
        label: 'Delay repair and use public transport',
        savingsChange: 0, expenseChange: 1200, debtChange: 0, healthChange: -5,
        feedback: 'Budget workaround, but delaying brake repairs is dangerous. Fix as soon as funds allow.'
      },
      {
        label: 'Ignore the issue completely',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: -18,
        feedback: '🚨 Dangerous! Ignoring brake issues risks accidents and far larger repair costs. Never ignore safety.'
      },
    ]
  },

  {
    id: 'car_repair_major',
    title: 'Car Repair — Engine Failure',
    description: 'Your car broke down on the highway. Engine damage — repair estimate ₹18,000. Alternative: rent ₹8,000/month.',
    icon: '🚗',
    rarity: 'rare',
    type: 'expense',
    choices: [
      {
        label: 'Repair the car from savings',
        savingsChange: -18000, expenseChange: 18000, debtChange: 0, healthChange: +5,
        feedback: 'Painful but the cheapest long-term option if you need the car. Good use of your emergency fund.'
      },
      {
        label: 'Take a vehicle loan for repairs',
        savingsChange: 0, expenseChange: 18000, debtChange: 20000, healthChange: -10,
        feedback: 'A loan adds ₹2,000 interest overhead. Explore 0% EMI options before signing anything.'
      },
      {
        label: 'Rent alternatively for 2 months instead',
        savingsChange: -16000, expenseChange: 16000, debtChange: 0, healthChange: +2,
        feedback: 'Smart interim solution! If your car repair drops in price or finances improve, this buys you time.'
      },
      {
        label: 'Sell car and switch to commuting',
        savingsChange: 5000, expenseChange: 0, debtChange: 0, healthChange: +12,
        feedback: '🏆 Bold and financially smart! Eliminating car ownership saves insurance, fuel, and maintenance costs.'
      },
    ]
  },

  // ── SHOPPING TEMPTATION ────────────────────────────────────────
  {
    id: 'shopping_temptation_gadget',
    title: 'Gadget Launch Temptation',
    description: 'The new flagship phone just launched — your current one works fine. Price: ₹65,000. Limited-time EMI deal available.',
    icon: '📱',
    rarity: 'common',
    type: 'temptation',
    choices: [
      {
        label: 'Skip it — phone works fine',
        savingsChange: 1000, expenseChange: 0, debtChange: 0, healthChange: +15,
        feedback: '🏆 Resisting FOMO is a superpower! You saved ₹65,000 in potential expense or debt.'
      },
      {
        label: 'Buy it using savings',
        savingsChange: -65000, expenseChange: 65000, debtChange: 0, healthChange: -12,
        feedback: '⚠️ A want, not a need. ₹65,000 from savings sets back months of Financial progress. Is it worth it?'
      },
      {
        label: 'Take the EMI deal (24 months)',
        savingsChange: 0, expenseChange: 65000, debtChange: 75000, healthChange: -20,
        feedback: '🚨 A 24-month EMI on a gadget means paying ~₹3,125/month for something that depreciates 40% in year one!'
      },
      {
        label: 'Wait 6 months — price will drop',
        savingsChange: 500, expenseChange: 0, debtChange: 0, healthChange: +8,
        feedback: 'Patience pays! Flagship phones typically drop ₹10,000–₹15,000 in 6 months. Smart delayed gratification.'
      },
    ]
  },

  {
    id: 'shopping_temptation_fashion',
    title: 'Sale Season Binge',
    description: 'It\'s the Big Sale! You\'ve filled a ₹8,000 cart with clothes and accessories — most things you don\'t urgently need.',
    icon: '🛍️',
    rarity: 'common',
    type: 'temptation',
    choices: [
      {
        label: 'Buy only items you had pre-planned (₹2,000)',
        savingsChange: -2000, expenseChange: 2000, debtChange: 0, healthChange: +5,
        feedback: 'Disciplined shopping! Pre-planning your purchases before a sale is the best defence against impulse buying.'
      },
      {
        label: 'Buy everything in the cart',
        savingsChange: -8000, expenseChange: 8000, debtChange: 0, healthChange: -10,
        feedback: '⚠️ 60% of sale purchases are never used. You likely paid for things you\'ll find in the back of a closet.'
      },
      {
        label: 'Wait 24 hours before buying',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +10,
        feedback: '🏆 The 24-hour rule: 70% of "urgent" sale purchases feel unnecessary after sleeping on it. Brilliant move!'
      },
      {
        label: 'Buy with credit card for cashback',
        savingsChange: 200, expenseChange: 8000, debtChange: 8000, healthChange: -8,
        feedback: '⚠️ Cashback of ₹200 vs ₹8,000 in credit debt — this is marketing math, not financial math.'
      },
    ]
  },

  {
    id: 'shopping_temptation_subscription',
    title: 'Subscription Creep',
    description: 'You\'re reviewing your monthly expenses and find 6 active subscriptions — total ₹2,800/month — some unused for months.',
    icon: '📺',
    rarity: 'uncommon',
    type: 'temptation',
    choices: [
      {
        label: 'Cancel all unused ones (save ₹1,800/month)',
        savingsChange: 1800, expenseChange: -1800, debtChange: 0, healthChange: +15,
        feedback: '🏆 Subscription audit complete! ₹1,800/month = ₹21,600/year saved. Small leaks sink big ships.'
      },
      {
        label: 'Keep them all — "might use someday"',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: -8,
        feedback: '⚠️ "Someday" costs ₹1,800/month. Schedule a quarterly audit of all subscriptions.'
      },
      {
        label: 'Cancel all and restart only what you miss',
        savingsChange: 2800, expenseChange: -2800, debtChange: 0, healthChange: +18,
        feedback: '🏆 The reset method! Research shows people restart only 30% of cancelled subscriptions. Maximum savings!'
      },
    ]
  },

  // ── OPPORTUNITY ────────────────────────────────────────────────
  {
    id: 'investment_opportunity',
    title: 'Mutual Fund SIP Opportunity',
    description: 'Your bank advisor recommends starting a ₹2,000/month SIP in an index fund with 12% historical returns.',
    icon: '📊',
    rarity: 'uncommon',
    type: 'opportunity',
    choices: [
      {
        label: 'Start the SIP immediately',
        savingsChange: -2000, expenseChange: 2000, debtChange: 0, healthChange: +18,
        feedback: '🏆 Index fund investing at any age builds long-term wealth. Time in market beats timing the market!'
      },
      {
        label: 'Increase to ₹5,000/month SIP',
        savingsChange: -5000, expenseChange: 5000, debtChange: 0, healthChange: +22,
        feedback: '🏆 Aggressive saving at this life stage is powerful. ₹5,000/month at 12% becomes ₹50 lakhs in 20 years!'
      },
      {
        label: 'Research first, start next month',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +3,
        feedback: 'Good due diligence! Just make sure "next month" actually happens — analysis paralysis is costly too.'
      },
      {
        label: 'Skip it — too risky',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: -5,
        feedback: 'Index funds are the lowest-risk equity investment. Missing out on compound returns is a real cost.'
      },
    ]
  },

  {
    id: 'emergency_fund_shortfall',
    title: 'Emergency Fund Reality Check',
    description: 'You calculate your emergency fund covers only 1 month of expenses. Experts recommend 3–6 months worth.',
    icon: '🛡️',
    rarity: 'uncommon',
    type: 'opportunity',
    choices: [
      {
        label: 'Redirect ₹3,000/month to build it up',
        savingsChange: 3000, expenseChange: 0, debtChange: 0, healthChange: +20,
        feedback: '🏆 Building a 3-month emergency fund typically takes 6–9 months. Start now — future-you is counting on it!'
      },
      {
        label: 'Do nothing, it\'s fine for now',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: -10,
        feedback: '⚠️ One unexpected event can wipe out under-funded emergency savings. Start small but start today.'
      },
      {
        label: 'Cut lifestyle expenses to fund it faster',
        savingsChange: 5000, expenseChange: -2000, debtChange: 0, healthChange: +18,
        feedback: 'Disciplined sacrifice for financial security. Cutting lifestyle expenses short-term builds long-term resilience.'
      },
    ]
  },

  // ── PERSONA-SPECIFIC ───────────────────────────────────────────
  {
    id: 'exam_fees',
    title: 'University Exam Fees Due',
    description: 'Semester exam registration, lab charges, and study materials total ₹7,500 due this week.',
    icon: '📚',
    rarity: 'common',
    type: 'expense',
    personas: ['Student'],
    choices: [
      {
        label: 'Pay from savings',
        savingsChange: -7500, expenseChange: 7500, debtChange: 0, healthChange: +8,
        feedback: 'Good financial planning! Education expenses are investments, not costs. Well handled.'
      },
      {
        label: 'Ask parents — treat as a loan',
        savingsChange: 0, expenseChange: 7500, debtChange: 7500, healthChange: -2,
        feedback: 'Fair approach. Plan a repayment schedule to build financial independence habits early.'
      },
      {
        label: 'Apply for college financial assistance',
        savingsChange: 0, expenseChange: 3500, debtChange: 0, healthChange: +15,
        feedback: '🏆 Excellent initiative! Scholarships, waivers, and fee assistance are massively underused by students.'
      },
    ]
  },

  {
    id: 'family_vacation',
    title: 'Family Vacation Planning',
    description: 'School holidays are coming. Family wants a hill station trip — estimated cost ₹18,000 for 4 people.',
    icon: '🏔️',
    rarity: 'uncommon',
    type: 'expense',
    personas: ['Young Family'],
    choices: [
      {
        label: 'Budget trip — local hill station (₹7,000)',
        savingsChange: -7000, expenseChange: 7000, debtChange: 0, healthChange: +10,
        feedback: 'Smart! Memories don\'t require expensive trips. Budget travel can be equally fulfilling.'
      },
      {
        label: 'Full trip from savings',
        savingsChange: -18000, expenseChange: 18000, debtChange: 0, healthChange: +5,
        feedback: 'Valid if savings allow. Experience investing is worthwhile — just rebuild the savings after!'
      },
      {
        label: 'Plan and save ₹3,000/month for next trip',
        savingsChange: 3000, expenseChange: 0, debtChange: 0, healthChange: +12,
        feedback: '🏆 "Sinking fund" strategy! Pre-saving for known future expenses prevents financial shock.'
      },
      {
        label: 'Take a personal loan for the trip',
        savingsChange: 0, expenseChange: 18000, debtChange: 20000, healthChange: -15,
        feedback: '🚨 Borrowing for leisure = paying 15% interest on fun. Memories shouldn\'t come with debt stress.'
      },
    ]
  },

  {
    id: 'rent_increase',
    title: 'Landlord Raised Rent',
    description: 'Your landlord increased rent by ₹2,500/month starting next month. What\'s your play?',
    icon: '🏠',
    rarity: 'uncommon',
    type: 'expense',
    choices: [
      {
        label: 'Negotiate firmly — offer to sign longer lease',
        savingsChange: -500, expenseChange: 500, debtChange: 0, healthChange: +12,
        feedback: '🏆 Negotiation skill! Offering a longer lease often persuades landlords to keep increases minimal.'
      },
      {
        label: 'Accept and cut lifestyle expenses',
        savingsChange: -2500, expenseChange: 2500, debtChange: 0, healthChange: -3,
        feedback: 'Pragmatic choice. Renegotiate lifestyle spending so the rent increase doesn\'t erode savings.'
      },
      {
        label: 'Look for a cheaper flat (save ₹3,000/month net)',
        savingsChange: 3000, expenseChange: -3000, debtChange: 0, healthChange: +8,
        feedback: 'Moving costs exist but net savings of ₹3,000/month = ₹36,000/year. Worthwhile calculation!'
      },
    ]
  },

  // ── MORE PERSONA-SPECIFIC SCENARIOS ────────────────────────────
  
  // Student
  {
    id: 'student_group_project',
    title: 'Group Project Expenses',
    description: 'Your final semester group project requires specialized materials and printing. Your share is ₹1,500.',
    icon: '🖍️',
    rarity: 'common',
    type: 'expense',
    personas: ['Student'],
    choices: [
      {
        label: 'Pay your share from savings',
        savingsChange: -1500, expenseChange: 1500, debtChange: 0, healthChange: +5,
        feedback: 'Good responsibility. Academic requirements are necessary investments.'
      },
      {
        label: 'Find cheaper alternative materials',
        savingsChange: -700, expenseChange: 700, debtChange: 0, healthChange: +12,
        feedback: 'Resourcefulness is a great skill! You saved ₹800 without compromising the project.'
      },
      {
        label: 'Borrow from a friend',
        savingsChange: 0, expenseChange: 1500, debtChange: 1500, healthChange: -5,
        feedback: 'Debt among friends can strain relationships. Try to pay them back as soon as possible.'
      },
    ]
  },

  {
    id: 'student_weekend_trip',
    title: 'Weekend Friends Trip',
    description: 'Your friend group is planning a quick weekend getaway. It will cost around ₹3,500, but your budget is tight.',
    icon: '🎒',
    rarity: 'uncommon',
    type: 'temptation',
    personas: ['Student'],
    choices: [
      {
        label: 'Go and use student credit card',
        savingsChange: 0, expenseChange: 3500, debtChange: 4000, healthChange: -12,
        feedback: '⚠️ Building debt for lifestyle expenses as a student is a dangerous trap. Interest adds up quickly.'
      },
      {
        label: 'Drain savings to go',
        savingsChange: -3500, expenseChange: 3500, debtChange: 0, healthChange: -5,
        feedback: 'You avoided debt, but completely depleting your savings leaves you vulnerable to real emergencies.'
      },
      {
        label: 'Skip the trip, plan a local movie night',
        savingsChange: -500, expenseChange: 500, debtChange: 0, healthChange: +15,
        feedback: '🏆 Handling FOMO like a champ! True friends enjoy your company regardless of the venue.'
      },
    ]
  },

  // Working Professional
  {
    id: 'pro_networking_dinner',
    title: 'Upscale Networking Dinner',
    description: 'Senior colleagues invite you to a networking dinner at a fancy restaurant. Expected cost: ₹4,000.',
    icon: '🥂',
    rarity: 'uncommon',
    type: 'opportunity',
    personas: ['Working Professional'],
    choices: [
      {
        label: 'Attend and pay from savings',
        savingsChange: -4000, expenseChange: 4000, debtChange: 0, healthChange: +5,
        feedback: 'Networking is valuable for career growth, but ensure such expenses do not become a regular habit.'
      },
      {
        label: 'Suggest a high-quality but affordable cafe',
        savingsChange: -1500, expenseChange: 1500, debtChange: 0, healthChange: +15,
        feedback: '🏆 Great leadership! You networked successfully while respecting your budget constraints.'
      },
      {
        label: 'Politely decline to save money',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +2,
        feedback: 'Prudent for your wallet, though you missed a networking chance. Find free ways to connect with colleagues.'
      },
    ]
  },

  {
    id: 'pro_upskilling_course',
    title: 'Skill Certification Discount',
    description: 'A certification course directly relevant to your career path is on a 48-hour flash sale for ₹8,000.',
    icon: '📜',
    rarity: 'rare',
    type: 'opportunity',
    personas: ['Working Professional'],
    choices: [
      {
        label: 'Buy it immediately with savings',
        savingsChange: -8000, expenseChange: 8000, debtChange: 0, healthChange: +12,
        feedback: 'Investing in yourself yields the highest ROI. This certification could lead to your next pay raise.'
      },
      {
        label: 'Ask employer for sponsorship',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +20,
        feedback: '🏆 Masterstroke! Many companies have L&D budgets. You leveled up at zero personal cost.'
      },
      {
        label: 'Use credit card to secure the deal',
        savingsChange: 0, expenseChange: 8000, debtChange: 8800, healthChange: -5,
        feedback: 'The course is a good idea, but paying ~15% interest on it eats into your future salary bumps.'
      },
    ]
  },

  // Young Family
  {
    id: 'family_child_activities',
    title: 'Extracurricular Activities',
    description: 'Your child wants to join a football academy that their friends joined. The monthly fee is ₹2,500.',
    icon: '⚽',
    rarity: 'common',
    type: 'expense',
    personas: ['Young Family'],
    choices: [
      {
        label: 'Pay from family savings',
        savingsChange: -2500, expenseChange: 2500, debtChange: 0, healthChange: +5,
        feedback: 'Supporting your child\'s interests is great, but relying on savings for recurring expenses isn\'t sustainable.'
      },
      {
        label: 'Reallocate from lifestyle budget',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +15,
        feedback: '🏆 Excellent budgeting! You prioritized the child\'s activity by trading off a different "want" category.'
      },
      {
        label: 'Promise to join next season',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +8,
        feedback: 'Delayed gratification teaches children a valuable lesson about money and anticipation.'
      },
    ]
  },
  
  {
    id: 'family_appliance_breakdown',
    title: 'Appliance Breakdown',
    description: 'The family washing machine has completely broken down. A replacement costs ₹22,000.',
    icon: '🧺',
    rarity: 'uncommon',
    type: 'expense',
    personas: ['Young Family'],
    choices: [
      {
        label: 'Buy a new one from emergency fund',
        savingsChange: -22000, expenseChange: 22000, debtChange: 0, healthChange: +12,
        feedback: 'This is exactly what the emergency fund is for. You avoided high-interest debt on an essential item.'
      },
      {
        label: 'Buy on an EMI scheme',
        savingsChange: 0, expenseChange: 22000, debtChange: 25000, healthChange: -10,
        feedback: 'Consumer durables loans can carry hidden processing fees and interest. Check the fine print carefully.'
      },
      {
        label: 'Get the old one repaired for ₹4,500',
        savingsChange: -4500, expenseChange: 4500, debtChange: 0, healthChange: +18,
        feedback: '🏆 The frugal choice! Extending the life of appliances is a core wealth-building habit.'
      },
    ]
  },

  {
    id: 'student_textbook_costs',
    title: 'Semester Textbook Costs',
    description: 'New semester textbooks will cost ₹4,000 at the campus bookstore.',
    icon: '📖',
    rarity: 'common',
    type: 'expense',
    personas: ['Student'],
    choices: [
      {
        label: 'Buy new ones from savings',
        savingsChange: -4000, expenseChange: 4000, debtChange: 0, healthChange: -5,
        feedback: 'You got the books, but paying full retail price for textbooks is an avoidable drain on student budgets.'
      },
      {
        label: 'Buy second-hand or digital copies',
        savingsChange: -1500, expenseChange: 1500, debtChange: 0, healthChange: +15,
        feedback: '🏆 Excellent resourcefulness! You saved ₹2,500 by seeking out second-hand alternatives.'
      },
      {
        label: 'Put it on your credit card',
        savingsChange: 0, expenseChange: 4000, debtChange: 4000, healthChange: -10,
        feedback: 'Financing depreciating assets (textbooks) with high-interest debt is a toxic financial habit.'
      },
    ]
  },

  {
    id: 'student_gig_conflict',
    title: 'Part-Time Gig vs. Exams',
    description: 'An event agency needs you for 2 days. The pay is ₹3,000, but it falls two days before your major exams.',
    icon: '⏳',
    rarity: 'uncommon',
    type: 'opportunity',
    personas: ['Student'],
    choices: [
      {
        label: 'Skip the gig to study',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +12,
        feedback: 'Smart prioritizing. While extra cash is nice, protecting your long-term educational investment comes first.'
      },
      {
        label: 'Take the gig and cram overnight',
        savingsChange: 3000, expenseChange: 0, debtChange: 0, healthChange: -8,
        feedback: 'You made money, but sacrificing sleep and academic performance can cost far more in the long run.'
      },
      {
        label: 'Negotiate for a 1-day shift only',
        savingsChange: 1500, expenseChange: 0, debtChange: 0, healthChange: +15,
        feedback: '🏆 You found the middle ground! Negotiating time is a vital life skill.'
      },
    ]
  },

  {
    id: 'pro_office_gift',
    title: 'Office Gift Collection',
    description: 'Colleagues are collecting ₹2,000 per person for an executive\'s grand farewell gift.',
    icon: '🎁',
    rarity: 'common',
    type: 'temptation',
    personas: ['Working Professional'],
    choices: [
      {
        label: 'Pay from savings to keep appearances',
        savingsChange: -2000, expenseChange: 2000, debtChange: 0, healthChange: -5,
        feedback: 'Peer pressure spending is a sneaky way savings get depleted. Be mindful of office politics vs budget.'
      },
      {
        label: 'Politely decline contributing',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: -2,
        feedback: 'Financially prudent, though it might cause mild friction. Drawing boundaries is occasionally necessary.'
      },
      {
        label: 'Reallocate it from lifestyle budget',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +12,
        feedback: '🏆 Balanced choice! You respected social obligations without derailing your savings.'
      },
    ]
  },

  {
    id: 'pro_tax_deadline',
    title: 'Tax-Saving Deadline',
    description: 'It is the final week to invest ₹15,000 in ELSS to save ₹4,500 on your tax bill.',
    icon: '💸',
    rarity: 'rare',
    type: 'opportunity',
    personas: ['Working Professional'],
    choices: [
      {
        label: 'Invest it from savings immediately',
        savingsChange: -15000, expenseChange: 15000, debtChange: 0, healthChange: +20,
        feedback: '🏆 Perfect execution! Tax saving + equity growth = double compounding.'
      },
      {
        label: 'Ignore it this year',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: -15,
        feedback: '⚠️ You just left ₹4,500 of free money on the table. Always optimize your taxes.'
      },
      {
        label: 'Use a short-term personal loan',
        savingsChange: 0, expenseChange: 15000, debtChange: 16500, healthChange: -5,
        feedback: 'You saved tax, but the loan interest will eat up some of "saved" gains.'
      },
    ]
  },

  {
    id: 'family_relative_visit',
    title: 'Extended Family Visit',
    description: 'Relatives are visiting for a week. Extra groceries and taking them out will cost around ₹8,000.',
    icon: '👨‍👩‍👧‍👦',
    rarity: 'uncommon',
    type: 'expense',
    personas: ['Young Family'],
    choices: [
      {
        label: 'Use the emergency fund',
        savingsChange: -8000, expenseChange: 8000, debtChange: 0, healthChange: -5,
        feedback: 'Emergency funds are for catastrophes, not predictable hosting expenses. Try to pre-plan next time.'
      },
      {
        label: 'Cut back on family lifestyle budget',
        savingsChange: 0, expenseChange: 0, debtChange: 0, healthChange: +15,
        feedback: '🏆 Excellent adjustment! Offsetting an unexpected expense with an equivalent lifestyle cut maintains equilibrium.'
      },
      {
        label: 'Put it on the credit card',
        savingsChange: 0, expenseChange: 8000, debtChange: 8500, healthChange: -8,
        feedback: 'Hosting is important, but funding it via high-interest consumer debt is a slippery slope.'
      },
    ]
  },

  {
    id: 'family_child_birthday',
    title: 'Child\'s Birthday Party',
    description: 'Your child wants a massive birthday party at a play-zone, which costs ₹15,000.',
    icon: '🎂',
    rarity: 'common',
    type: 'temptation',
    personas: ['Young Family'],
    choices: [
      {
        label: 'Withdraw from savings to host it',
        savingsChange: -15000, expenseChange: 15000, debtChange: 0, healthChange: -5,
        feedback: 'Family joy is priceless, but draining savings for parties can endanger your actual core safety net.'
      },
      {
        label: 'Scale down to a ₹5,000 home party',
        savingsChange: -5000, expenseChange: 5000, debtChange: 0, healthChange: +18,
        feedback: '🏆 Phenomenal parenting and financial sense! You created joy within your means.'
      },
      {
        label: 'Convert it into an EMI',
        savingsChange: 0, expenseChange: 15000, debtChange: 16500, healthChange: -15,
        feedback: '⚠️ Never finance a single-day event! Debt lingers long after the cake is gone.'
      },
    ]
  }
];

// ================================================================
// HELPER FUNCTIONS
// ================================================================

/**
 * Returns a random selection of scenarios filtered by persona.
 * Scenarios with no `personas` field are shown to everyone.
 */
export const getRandomScenarios = (persona: string, count: number = 4): Scenario[] => {
  const eligible = SCENARIOS.filter(s => !s.personas || s.personas.includes(persona));
  return [...eligible].sort(() => Math.random() - 0.5).slice(0, count);
};

/** Get a specific scenario by ID */
export const getScenarioById = (id: string): Scenario | undefined => {
  return SCENARIOS.find(s => s.id === id);
};

/** Get all scenarios of a specific type */
export const getScenariosByType = (type: ScenarioType): Scenario[] => {
  return SCENARIOS.filter(s => s.type === type);
};

/** Get a guaranteed scenario of a specific type (useful for month-start events) */
export const getRandomOfType = (type: ScenarioType, persona: string): Scenario | undefined => {
  const pool = SCENARIOS.filter(s => s.type === type && (!s.personas || s.personas.includes(persona)));
  return pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : undefined;
};

export const SCENARIO_COUNT = SCENARIOS.length;
