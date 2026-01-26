/**
 * Lab 1437: Salary Negotiation for QA Engineers
 *
 * CONCEPT:
 * Negotiation is expected and can significantly impact your career earnings.
 * Most offers have room for negotiation, and companies expect candidates
 * to negotiate. Not negotiating leaves money on the table.
 *
 * BULLET POINTS:
 * - Market research
 * - Timing and approach
 * - Negotiation scripts
 * - Total compensation
 * - Common mistakes
 *
 * EXAMPLES:
 * - Negotiation email templates
 * - Counter-offer strategies
 * - Compensation comparison
 */

// ============================================
// 1. Salary Research Sources
// ============================================

interface SalarySource {
  name: string;
  url: string;
  reliability: 'high' | 'medium' | 'low';
  notes: string;
}

const SALARY_SOURCES: SalarySource[] = [
  {
    name: 'Levels.fyi',
    url: 'https://levels.fyi',
    reliability: 'high',
    notes: 'Best for tech companies, includes total comp',
  },
  {
    name: 'Glassdoor',
    url: 'https://glassdoor.com',
    reliability: 'medium',
    notes: 'Large dataset but can be outdated',
  },
  {
    name: 'LinkedIn Salary',
    url: 'https://linkedin.com/salary',
    reliability: 'medium',
    notes: 'Good for comparing by location',
  },
  {
    name: 'Blind',
    url: 'https://teamblind.com',
    reliability: 'high',
    notes: 'Anonymous, very current, tech-focused',
  },
  {
    name: 'Payscale',
    url: 'https://payscale.com',
    reliability: 'medium',
    notes: 'Good for non-tech companies',
  },
];

// ============================================
// 2. Compensation Components
// ============================================

interface CompComponent {
  name: string;
  description: string;
  negotiable: boolean;
  tips: string[];
}

const COMP_COMPONENTS: CompComponent[] = [
  {
    name: 'Base Salary',
    description: 'Fixed annual salary',
    negotiable: true,
    tips: [
      'Most important to negotiate',
      'Affects future raises',
      'Research market rates',
    ],
  },
  {
    name: 'Signing Bonus',
    description: 'One-time payment upon joining',
    negotiable: true,
    tips: [
      'Often easier to negotiate than base',
      'Can offset lower base',
      'May have clawback clause',
    ],
  },
  {
    name: 'Annual Bonus',
    description: 'Performance-based yearly bonus',
    negotiable: false,
    tips: [
      'Usually percentage of base',
      'Ask about typical payout',
      'Understand performance criteria',
    ],
  },
  {
    name: 'Equity/RSUs',
    description: 'Stock grants vesting over time',
    negotiable: true,
    tips: [
      'Understand vesting schedule',
      'Consider company stage',
      'Calculate total value',
    ],
  },
  {
    name: 'PTO/Vacation',
    description: 'Paid time off',
    negotiable: true,
    tips: [
      'Often overlooked but valuable',
      'Easier to negotiate than salary',
      'Ask about rollover policy',
    ],
  },
  {
    name: 'Remote Work',
    description: 'Work from home flexibility',
    negotiable: true,
    tips: [
      'High value, low cost to company',
      'Specify days/arrangement',
      'Get it in writing',
    ],
  },
];

// ============================================
// 3. Negotiation Scripts
// ============================================

interface NegotiationScript {
  scenario: string;
  script: string;
  tips: string[];
}

const NEGOTIATION_SCRIPTS: NegotiationScript[] = [
  {
    scenario: 'Initial response to offer',
    script: `Thank you so much for the offer! I'm very excited about the opportunity to join [Company] as a [Role].

I've reviewed the offer and would like to discuss the compensation. Based on my research and experience, I was expecting a base salary in the range of $[X] to $[Y].

Is there flexibility to adjust the base salary to better align with market rates for this role?`,
    tips: ['Express enthusiasm first', 'Be specific with numbers', 'Ask, don\'t demand'],
  },
  {
    scenario: 'Counter-offer with competing offer',
    script: `I appreciate the offer and am genuinely excited about [Company]. I want to be transparent - I have another offer at $[X] base salary.

[Company] is my first choice because [specific reasons], but I need the compensation to be competitive. Would you be able to match or come closer to $[X]?`,
    tips: ['Only mention real offers', 'Explain why they\'re preferred', 'Be honest'],
  },
  {
    scenario: 'Negotiating without competing offer',
    script: `Thank you for the offer. I'm very interested in this role and believe I can make a significant impact.

Based on my [X years] of experience with [specific skills] and the market rate for similar roles, I was hoping for a base salary of $[X]. Is there room to adjust the offer?`,
    tips: ['Focus on your value', 'Reference market data', 'Be confident but respectful'],
  },
  {
    scenario: 'When they say no to base increase',
    script: `I understand the base salary constraints. Would it be possible to explore other areas of the compensation package?

For example, could we discuss:
- A signing bonus to bridge the gap
- Additional equity/RSUs
- An earlier performance review for salary adjustment
- Additional PTO days`,
    tips: ['Have backup asks ready', 'Show flexibility', 'Get creative'],
  },
];

// ============================================
// 4. Compensation Calculator
// ============================================

interface CompensationPackage {
  baseSalary: number;
  signingBonus: number;
  annualBonus: number;
  equityPerYear: number;
  benefits: number;
}

class CompensationCalculator {
  calculateTotalComp(pkg: CompensationPackage): number {
    return pkg.baseSalary + pkg.annualBonus + pkg.equityPerYear + pkg.benefits;
  }

  calculateFirstYearComp(pkg: CompensationPackage): number {
    return pkg.baseSalary + pkg.signingBonus + pkg.annualBonus + pkg.equityPerYear + pkg.benefits;
  }

  compareOffers(offer1: CompensationPackage, offer2: CompensationPackage): {
    offer1Total: number;
    offer2Total: number;
    difference: number;
    recommendation: string;
  } {
    const total1 = this.calculateTotalComp(offer1);
    const total2 = this.calculateTotalComp(offer2);
    const difference = total1 - total2;

    let recommendation: string;
    if (Math.abs(difference) < 5000) {
      recommendation = 'Offers are similar - consider other factors';
    } else if (difference > 0) {
      recommendation = `Offer 1 is $${difference.toLocaleString()} higher annually`;
    } else {
      recommendation = `Offer 2 is $${Math.abs(difference).toLocaleString()} higher annually`;
    }

    return { offer1Total: total1, offer2Total: total2, difference, recommendation };
  }

  calculateLifetimeImpact(salaryDiff: number, yearsWorking: number, raisePercent: number): number {
    let total = 0;
    let currentDiff = salaryDiff;

    for (let i = 0; i < yearsWorking; i++) {
      total += currentDiff;
      currentDiff *= (1 + raisePercent / 100);
    }

    return Math.round(total);
  }
}

// ============================================
// 5. Common Mistakes
// ============================================

interface NegotiationMistake {
  mistake: string;
  why: string;
  instead: string;
}

const NEGOTIATION_MISTAKES: NegotiationMistake[] = [
  {
    mistake: 'Not negotiating at all',
    why: 'Leaves money on the table, companies expect it',
    instead: 'Always negotiate - politely and professionally',
  },
  {
    mistake: 'Giving a number first',
    why: 'Anchors the negotiation, may lowball yourself',
    instead: 'Let them make the first offer, or give a range',
  },
  {
    mistake: 'Accepting immediately',
    why: 'Shows desperation, no time to evaluate',
    instead: 'Ask for time to review (24-48 hours minimum)',
  },
  {
    mistake: 'Being aggressive or demanding',
    why: 'Damages relationship, may rescind offer',
    instead: 'Be collaborative: "Is there flexibility..."',
  },
  {
    mistake: 'Focusing only on base salary',
    why: 'Missing total compensation value',
    instead: 'Consider all components: equity, bonus, benefits',
  },
  {
    mistake: 'Lying about competing offers',
    why: 'Can be verified, destroys trust',
    instead: 'Be honest - you can negotiate without competing offers',
  },
];

// ============================================
// 6. Negotiation Timeline
// ============================================

interface NegotiationStep {
  step: number;
  action: string;
  timing: string;
  tips: string[];
}

const NEGOTIATION_TIMELINE: NegotiationStep[] = [
  {
    step: 1,
    action: 'Receive offer',
    timing: 'Day 0',
    tips: ['Express enthusiasm', 'Ask for written offer', 'Request time to review'],
  },
  {
    step: 2,
    action: 'Research and prepare',
    timing: 'Day 1-2',
    tips: ['Research market rates', 'Calculate total comp', 'Prepare counter-offer'],
  },
  {
    step: 3,
    action: 'Counter-offer',
    timing: 'Day 2-3',
    tips: ['Be specific', 'Justify with data', 'Show enthusiasm'],
  },
  {
    step: 4,
    action: 'Negotiate',
    timing: 'Day 3-5',
    tips: ['Be patient', 'Consider alternatives', 'Stay professional'],
  },
  {
    step: 5,
    action: 'Final decision',
    timing: 'Day 5-7',
    tips: ['Get final offer in writing', 'Review all terms', 'Make decision'],
  },
];

// ============================================
// 7. Example Usage
// ============================================

function exampleSalaryNegotiation(): void {
  console.log('='.repeat(60));
  console.log('💰 SALARY NEGOTIATION');
  console.log('='.repeat(60));

  // 1. Salary sources
  console.log('\n1️⃣ Research Sources:\n');
  SALARY_SOURCES.slice(0, 3).forEach(s =>
    console.log(`   ${s.name} (${s.reliability}): ${s.notes}`)
  );

  // 2. Compensation components
  console.log('\n2️⃣ Negotiable Components:\n');
  COMP_COMPONENTS.filter(c => c.negotiable).forEach(c =>
    console.log(`   ✓ ${c.name}`)
  );

  // 3. Compare offers
  console.log('\n3️⃣ Offer Comparison:\n');
  const calculator = new CompensationCalculator();
  const offer1: CompensationPackage = {
    baseSalary: 150000,
    signingBonus: 20000,
    annualBonus: 15000,
    equityPerYear: 25000,
    benefits: 10000,
  };
  const offer2: CompensationPackage = {
    baseSalary: 140000,
    signingBonus: 30000,
    annualBonus: 20000,
    equityPerYear: 35000,
    benefits: 10000,
  };

  const comparison = calculator.compareOffers(offer1, offer2);
  console.log(`   Offer 1 Total: $${comparison.offer1Total.toLocaleString()}`);
  console.log(`   Offer 2 Total: $${comparison.offer2Total.toLocaleString()}`);
  console.log(`   ${comparison.recommendation}`);

  // 4. Lifetime impact
  console.log('\n4️⃣ Lifetime Impact of $10K Negotiation:\n');
  const impact = calculator.calculateLifetimeImpact(10000, 30, 3);
  console.log(`   Over 30 years: $${impact.toLocaleString()}`);

  // 5. Common mistakes
  console.log('\n5️⃣ Mistakes to Avoid:\n');
  NEGOTIATION_MISTAKES.slice(0, 3).forEach(m =>
    console.log(`   ✗ ${m.mistake}`)
  );
}

// Run example
exampleSalaryNegotiation();

/**
 * EXERCISE:
 * 1. Research salary for your target role
 * 2. Calculate your total compensation
 * 3. Practice negotiation scripts
 * 4. Prepare counter-offer strategy
 * 5. Role-play with a friend
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What if they say the offer is non-negotiable?
 * A1: Ask about other components (signing bonus,
 *     equity, PTO). If truly non-negotiable,
 *     ask about timeline for first raise.
 *
 * Q2: How much should I ask for above the offer?
 * A2: Typically 10-20% above initial offer is
 *     reasonable. Base it on market research,
 *     not arbitrary numbers.
 */

/**
 * LEARNING:
 * - Always negotiate - it's expected
 * - Research market rates thoroughly
 * - Consider total compensation
 * - Be professional and collaborative
 *
 * ONE LINER:
 * "You don't get what you deserve, you get what you negotiate."
 */

export { CompensationCalculator, SALARY_SOURCES, COMP_COMPONENTS, NEGOTIATION_SCRIPTS };
