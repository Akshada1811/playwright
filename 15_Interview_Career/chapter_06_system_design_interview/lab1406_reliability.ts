/**
 * Lab 1406: Reliability & Fault Tolerance (System Design Interview)
 *
 * CONCEPT:
 * Reliability ensures systems work correctly under various conditions.
 * Understanding fault tolerance patterns is crucial for system design interviews.
 *
 * BULLET POINTS:
 * - Fault tolerance patterns
 * - Retry strategies
 * - Circuit breakers
 * - Graceful degradation
 *
 * EXAMPLES:
 * - Reliability patterns
 * - Testing for reliability
 */

// ============================================
// 1. Interview Questions - Reliability
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const RELIABILITY_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is the circuit breaker pattern?',
    answer: `Circuit breaker prevents cascading failures:
- Closed: Normal operation, requests pass through
- Open: Failures exceeded threshold, requests fail fast
- Half-Open: Test if service recovered
Prevents overwhelming failing services`,
    difficulty: 'medium',
  },
  {
    question: 'What retry strategies would you use?',
    answer: `Retry strategies:
- Immediate retry: Simple, may overwhelm
- Fixed delay: Wait between retries
- Exponential backoff: Increasing delays
- Jitter: Random delay to prevent thundering herd
Always set max retries and timeout`,
    difficulty: 'medium',
  },
  {
    question: 'What is graceful degradation?',
    answer: `Graceful degradation maintains partial functionality:
- Return cached data when service down
- Disable non-critical features
- Show fallback content
- Queue requests for later
Better UX than complete failure`,
    difficulty: 'medium',
  },
  {
    question: 'How do you test for reliability?',
    answer: `Reliability testing approaches:
- Chaos engineering (inject failures)
- Load testing (stress limits)
- Failover testing (kill services)
- Network partition testing
- Timeout testing`,
    difficulty: 'hard',
  },
  {
    question: 'What is the difference between availability and reliability?',
    answer: `Availability: System is accessible (uptime %)
Reliability: System works correctly when accessed
High availability ≠ high reliability
Example: 99.9% available but returns wrong data = unreliable`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. Reliability Patterns
// ============================================

interface ReliabilityPattern {
  name: string;
  purpose: string;
  implementation: string;
  testing: string;
}

const RELIABILITY_PATTERNS: ReliabilityPattern[] = [
  {
    name: 'Circuit Breaker',
    purpose: 'Prevent cascading failures',
    implementation: 'Track failures, open circuit when threshold exceeded',
    testing: 'Inject failures, verify circuit opens/closes',
  },
  {
    name: 'Retry with Backoff',
    purpose: 'Handle transient failures',
    implementation: 'Exponential backoff with jitter and max retries',
    testing: 'Mock failures, verify retry behavior',
  },
  {
    name: 'Timeout',
    purpose: 'Prevent hanging requests',
    implementation: 'Set timeouts on all external calls',
    testing: 'Inject delays, verify timeout handling',
  },
  {
    name: 'Bulkhead',
    purpose: 'Isolate failures',
    implementation: 'Separate thread pools/connections per service',
    testing: 'Exhaust one pool, verify others unaffected',
  },
  {
    name: 'Fallback',
    purpose: 'Provide alternative when primary fails',
    implementation: 'Return cached/default data on failure',
    testing: 'Fail primary, verify fallback used',
  },
];

// ============================================
// 3. Code Examples
// ============================================

// Circuit Breaker implementation
class CircuitBreaker {
  private failures = 0;
  private lastFailure = 0;
  private state: 'closed' | 'open' | 'half-open' = 'closed';

  constructor(
    private threshold: number = 5,
    private timeout: number = 30000
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailure > this.timeout) {
        this.state = 'half-open';
      } else {
        throw new Error('Circuit is open');
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failures = 0;
    this.state = 'closed';
  }

  private onFailure(): void {
    this.failures++;
    this.lastFailure = Date.now();
    if (this.failures >= this.threshold) {
      this.state = 'open';
    }
  }
}

// Retry with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      const delay = baseDelay * Math.pow(2, attempt) * (0.5 + Math.random());
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw new Error('Max retries exceeded');
}

// ============================================
// 4. Example Usage
// ============================================

function reviewReliability(): void {
  console.log('='.repeat(50));
  console.log('🛡️ RELIABILITY - SYSTEM DESIGN INTERVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  RELIABILITY_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Patterns
  console.log('2️⃣ Reliability Patterns:\n');
  RELIABILITY_PATTERNS.forEach(p => {
    console.log(`   📌 ${p.name}: ${p.purpose}`);
  });

  // Testing
  console.log('\n3️⃣ Testing Reliability:\n');
  console.log('   • Chaos engineering');
  console.log('   • Failover testing');
  console.log('   • Load testing');
}

// Run review
reviewReliability();

/**
 * EXERCISE:
 * 1. Implement circuit breaker
 * 2. Design retry strategy
 * 3. Plan graceful degradation
 * 4. Test failure scenarios
 * 5. Calculate availability SLAs
 */

/**
 * LEARNING:
 * - Expect failures, design for them
 * - Circuit breakers prevent cascading failures
 * - Retry with backoff and jitter
 * - Test reliability with chaos engineering
 *
 * ONE LINER:
 * "Reliability: Plan for failure, design for recovery."
 */

export { RELIABILITY_QUESTIONS, RELIABILITY_PATTERNS, CircuitBreaker, retryWithBackoff };
