/**
 * Lab 1412: STAR Method for Behavioral Interviews
 *
 * CONCEPT:
 * STAR (Situation, Task, Action, Result) is a structured method for
 * answering behavioral interview questions. It helps you tell compelling
 * stories about your experience in a clear, concise way.
 *
 * BULLET POINTS:
 * - Situation: Set the context (where, when, what project)
 * - Task: Describe your responsibility or challenge
 * - Action: Explain what YOU did (use "I", not "we")
 * - Result: Share the outcome with metrics if possible
 *
 * EXAMPLES:
 * QA-specific STAR stories for common interview questions.
 */

// ============================================
// 1. STAR Framework Structure
// ============================================

interface STARResponse {
  question: string;
  situation: string;
  task: string;
  action: string[];
  result: string;
  metrics?: string[];
  duration: string; // Keep answers 2-3 minutes
}

// ============================================
// 2. Example: "Tell me about a time you found a critical bug"
// ============================================

const criticalBugStory: STARResponse = {
  question: "Tell me about a time you found a critical bug",

  situation: `At my previous company, we were two days away from launching
a major e-commerce feature - a new checkout flow that would handle
$2M in daily transactions. I was the lead QA engineer on the project.`,

  task: `My responsibility was to perform final regression testing and
sign off on the release. The development team was confident the code
was ready, but I wanted to do thorough edge case testing.`,

  action: [
    "I created a test matrix covering edge cases like concurrent users, " +
    "network timeouts, and payment failures.",

    "While testing the payment retry logic, I discovered that if a user's " +
    "payment failed and they retried within 30 seconds, the system would " +
    "charge them twice.",

    "I immediately documented the bug with reproduction steps, created a " +
    "Jira ticket marked as blocker, and called an emergency meeting with " +
    "the dev lead and product manager.",

    "I also wrote an automated test to prevent regression and helped the " +
    "developer verify the fix.",
  ],

  result: `The bug was fixed within 4 hours. We delayed the launch by one day,
but prevented what could have been thousands of double charges.
The product manager estimated we avoided $50K+ in refunds and potential
legal issues. My test case is now part of our standard payment testing suite.`,

  metrics: [
    "Prevented potential $50K+ in refunds",
    "Bug fixed in 4 hours",
    "Test case added to regression suite",
  ],

  duration: "2-3 minutes",
};

// ============================================
// 3. Example: "Describe a time you improved a process"
// ============================================

const processImprovementStory: STARResponse = {
  question: "Describe a time you improved a testing process",

  situation: `When I joined the team, our test suite took 4 hours to run
in CI/CD. Developers would push code and wait until the next day to see
if tests passed. This was slowing down our release cycle significantly.`,

  task: `I was asked to investigate why tests were so slow and propose
solutions to reduce the feedback loop for developers.`,

  action: [
    "I analyzed our test suite and found that 60% of the time was spent " +
    "on E2E tests that could be replaced with faster integration tests.",

    "I created a proposal to restructure our testing pyramid - more unit " +
    "tests, strategic integration tests, and fewer E2E tests.",

    "I implemented parallel test execution using Playwright's built-in " +
    "parallelization, splitting tests across 4 workers.",

    "I also introduced test sharding in our CI pipeline, running tests " +
    "across multiple machines simultaneously.",

    "Finally, I set up a smart test selection system that only ran tests " +
    "affected by the code changes in each PR.",
  ],

  result: `Test execution time dropped from 4 hours to 25 minutes - an
90% reduction. Developers now get feedback within 30 minutes of pushing
code. Our deployment frequency increased from weekly to daily releases.`,

  metrics: [
    "90% reduction in test time (4 hours → 25 minutes)",
    "Deployment frequency: weekly → daily",
    "Developer satisfaction improved (internal survey)",
  ],

  duration: "2-3 minutes",
};

// ============================================
// 4. Example: "Tell me about a conflict with a developer"
// ============================================

const conflictResolutionStory: STARResponse = {
  question: "Tell me about a time you had a conflict with a developer",

  situation: `During a sprint, I found a bug in a feature that a senior
developer had built. When I reported it, he insisted it was "working as
designed" and closed my bug report without discussion.`,

  task: `I needed to ensure the bug was addressed while maintaining a
good working relationship with the developer. The bug affected user
experience but wasn't a blocker.`,

  action: [
    "Instead of escalating immediately, I scheduled a 15-minute call " +
    "with the developer to understand his perspective.",

    "I prepared a demo showing the user impact - a video of the confusing " +
    "behavior from a user's point of view.",

    "During the call, I listened to his reasoning first. He explained the " +
    "technical constraints that led to the current implementation.",

    "I acknowledged the constraints and proposed a compromise - a small " +
    "UX improvement that addressed the user confusion without major " +
    "code changes.",

    "I also suggested we get product manager input to clarify the " +
    "expected behavior.",
  ],

  result: `The developer appreciated that I took time to understand his
perspective. We agreed on the compromise solution, and the PM confirmed
it met user needs. The developer later thanked me for the collaborative
approach and started involving me earlier in his feature designs.`,

  metrics: [
    "Bug resolved within the sprint",
    "Improved collaboration with developer",
    "Established pattern for future disagreements",
  ],

  duration: "2-3 minutes",
};

// ============================================
// 5. Common QA Behavioral Questions
// ============================================

const commonQuestions = [
  {
    question: "Tell me about a time you missed a bug that made it to production",
    tips: [
      "Be honest - everyone misses bugs",
      "Focus on what you learned",
      "Explain process improvements you made",
    ],
  },
  {
    question: "Describe a time you had to test with incomplete requirements",
    tips: [
      "Show initiative in gathering information",
      "Demonstrate risk-based testing approach",
      "Highlight communication with stakeholders",
    ],
  },
  {
    question: "Tell me about a time you had to meet a tight deadline",
    tips: [
      "Show prioritization skills",
      "Explain risk-based test selection",
      "Mention communication about trade-offs",
    ],
  },
  {
    question: "Describe a time you automated a manual process",
    tips: [
      "Quantify time savings",
      "Explain technology choices",
      "Mention maintenance considerations",
    ],
  },
  {
    question: "Tell me about a time you mentored someone",
    tips: [
      "Show teaching approach",
      "Highlight their growth",
      "Demonstrate patience and communication",
    ],
  },
];

// ============================================
// 6. STAR Response Builder
// ============================================

class STARResponseBuilder {
  private response: Partial<STARResponse> = {};

  forQuestion(question: string): this {
    this.response.question = question;
    return this;
  }

  situation(context: string): this {
    this.response.situation = context;
    return this;
  }

  task(responsibility: string): this {
    this.response.task = responsibility;
    return this;
  }

  actions(...steps: string[]): this {
    this.response.action = steps;
    return this;
  }

  result(outcome: string, metrics?: string[]): this {
    this.response.result = outcome;
    this.response.metrics = metrics;
    return this;
  }

  build(): STARResponse {
    if (!this.response.situation || !this.response.task ||
        !this.response.action || !this.response.result) {
      throw new Error('Incomplete STAR response');
    }

    this.response.duration = '2-3 minutes';
    return this.response as STARResponse;
  }

  // Validate response quality
  validate(): string[] {
    const issues: string[] = [];

    if (this.response.situation && this.response.situation.length < 50) {
      issues.push('Situation too brief - add more context');
    }

    if (this.response.action && this.response.action.length < 3) {
      issues.push('Add more action steps (aim for 3-5)');
    }

    if (this.response.action?.some(a => a.includes('we ') && !a.includes('I '))) {
      issues.push('Use "I" instead of "we" to highlight YOUR contribution');
    }

    if (!this.response.metrics || this.response.metrics.length === 0) {
      issues.push('Add metrics to quantify your impact');
    }

    return issues;
  }
}

/**
 * EXERCISE:
 * 1. Write 5 STAR stories from your experience
 * 2. Practice telling each story in 2-3 minutes
 * 3. Prepare variations for different question angles
 * 4. Get feedback from a friend or mentor
 * 5. Record yourself and review for improvements
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q: How long should a STAR response be?
 * A: 2-3 minutes. Too short lacks detail, too long loses attention.
 *    Practice with a timer.
 *
 * Q: What if I don't have a perfect example?
 * A: Use the best example you have. Focus on what you learned
 *    and how you'd handle it differently now.
 */

/**
 * LEARNING:
 * - STAR provides structure for behavioral answers
 * - Use "I" to highlight your contributions
 * - Include metrics to quantify impact
 * - Prepare 5-10 stories that cover common themes
 *
 * ONE LINER:
 * "STAR method: Turn your experiences into compelling interview stories."
 */

export { STARResponseBuilder, criticalBugStory, processImprovementStory, commonQuestions };
