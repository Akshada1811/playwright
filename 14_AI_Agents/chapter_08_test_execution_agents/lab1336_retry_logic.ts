/**
 * Lab 1336: Intelligent Retry Logic
 *
 * CONCEPT:
 * Smart retry logic goes beyond simple "retry N times". An AI agent
 * can decide whether to retry based on failure type, history,
 * and probability of success on retry.
 *
 * BULLET POINTS:
 * - Conditional retry: Only retry retryable failures
 * - Exponential backoff: Increase delay between retries
 * - Jitter: Add randomness to prevent thundering herd
 * - Circuit breaker: Stop retrying after threshold
 * - Adaptive retry: Learn from retry success rates
 *
 * EXAMPLES:
 * - Retry network failures with backoff
 * - Skip retry for assertion failures
 * - Adaptive retry based on historical success
 */

// ============================================
// 1. Retry Types
// ============================================

interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitterFactor: number;
  retryableErrors: string[];
}

interface RetryContext {
  testId: string;
  attempt: number;
  lastError?: Error;
  totalDuration: number;
  history: RetryAttempt[];
}

interface RetryAttempt {
  attempt: number;
  timestamp: Date;
  duration: number;
  success: boolean;
  error?: string;
}

interface RetryDecision {
  shouldRetry: boolean;
  delay: number;
  reason: string;
}

// ============================================
// 2. Retry Strategy
// ============================================

abstract class RetryStrategy {
  abstract name: string;
  abstract shouldRetry(context: RetryContext, config: RetryConfig): RetryDecision;
  abstract calculateDelay(attempt: number, config: RetryConfig): number;
}

// Fixed delay strategy
class FixedDelayStrategy extends RetryStrategy {
  name = 'fixed';

  shouldRetry(context: RetryContext, config: RetryConfig): RetryDecision {
    if (context.attempt >= config.maxRetries) {
      return { shouldRetry: false, delay: 0, reason: 'Max retries reached' };
    }
    return {
      shouldRetry: true,
      delay: this.calculateDelay(context.attempt, config),
      reason: 'Fixed delay retry',
    };
  }

  calculateDelay(attempt: number, config: RetryConfig): number {
    return config.initialDelay;
  }
}

// Exponential backoff strategy
class ExponentialBackoffStrategy extends RetryStrategy {
  name = 'exponential';

  shouldRetry(context: RetryContext, config: RetryConfig): RetryDecision {
    if (context.attempt >= config.maxRetries) {
      return { shouldRetry: false, delay: 0, reason: 'Max retries reached' };
    }
    return {
      shouldRetry: true,
      delay: this.calculateDelay(context.attempt, config),
      reason: 'Exponential backoff retry',
    };
  }

  calculateDelay(attempt: number, config: RetryConfig): number {
    const delay = config.initialDelay * Math.pow(config.backoffMultiplier, attempt);
    const jitter = delay * config.jitterFactor * Math.random();
    return Math.min(delay + jitter, config.maxDelay);
  }
}

// Adaptive strategy based on history
class AdaptiveRetryStrategy extends RetryStrategy {
  name = 'adaptive';
  private successRates: Map<string, number> = new Map();

  shouldRetry(context: RetryContext, config: RetryConfig): RetryDecision {
    if (context.attempt >= config.maxRetries) {
      return { shouldRetry: false, delay: 0, reason: 'Max retries reached' };
    }

    // Check historical success rate
    const successRate = this.successRates.get(context.testId) || 0.5;

    if (successRate < 0.1) {
      return {
        shouldRetry: false,
        delay: 0,
        reason: `Low historical success rate: ${(successRate * 100).toFixed(0)}%`,
      };
    }

    // Adjust delay based on success rate
    const baseDelay = this.calculateDelay(context.attempt, config);
    const adjustedDelay = baseDelay * (1 + (1 - successRate));

    return {
      shouldRetry: true,
      delay: adjustedDelay,
      reason: `Adaptive retry (${(successRate * 100).toFixed(0)}% success rate)`,
    };
  }

  calculateDelay(attempt: number, config: RetryConfig): number {
    return config.initialDelay * Math.pow(config.backoffMultiplier, attempt);
  }

  updateSuccessRate(testId: string, success: boolean): void {
    const current = this.successRates.get(testId) || 0.5;
    // Exponential moving average
    const updated = current * 0.8 + (success ? 1 : 0) * 0.2;
    this.successRates.set(testId, updated);
  }
}

// ============================================
// 3. Circuit Breaker
// ============================================

class CircuitBreaker {
  private failures: number = 0;
  private lastFailure: Date | null = null;
  private state: 'closed' | 'open' | 'half-open' = 'closed';

  constructor(
    private threshold: number = 5,
    private resetTimeout: number = 60000
  ) {}

  // Check if circuit allows retry
  canRetry(): boolean {
    if (this.state === 'closed') return true;

    if (this.state === 'open') {
      // Check if reset timeout has passed
      if (this.lastFailure && Date.now() - this.lastFailure.getTime() > this.resetTimeout) {
        this.state = 'half-open';
        return true;
      }
      return false;
    }

    // half-open: allow one retry
    return true;
  }

  // Record success
  recordSuccess(): void {
    this.failures = 0;
    this.state = 'closed';
  }

  // Record failure
  recordFailure(): void {
    this.failures++;
    this.lastFailure = new Date();

    if (this.failures >= this.threshold) {
      this.state = 'open';
    }
  }

  getState(): string {
    return this.state;
  }
}

// ============================================
// 4. Retry Manager
// ============================================

class RetryManager {
  private config: RetryConfig;
  private strategy: RetryStrategy;
  private circuitBreaker: CircuitBreaker;
  private contexts: Map<string, RetryContext> = new Map();

  constructor(
    config: Partial<RetryConfig> = {},
    strategy: RetryStrategy = new ExponentialBackoffStrategy()
  ) {
    this.config = {
      maxRetries: 3,
      initialDelay: 1000,
      maxDelay: 30000,
      backoffMultiplier: 2,
      jitterFactor: 0.1,
      retryableErrors: ['timeout', 'network', 'ECONNREFUSED'],
      ...config,
    };
    this.strategy = strategy;
    this.circuitBreaker = new CircuitBreaker();
  }

  // Execute with retry
  async executeWithRetry<T>(
    testId: string,
    fn: () => Promise<T>
  ): Promise<{ success: boolean; result?: T; attempts: number; error?: Error }> {
    const context = this.getOrCreateContext(testId);

    while (true) {
      // Check circuit breaker
      if (!this.circuitBreaker.canRetry()) {
        return {
          success: false,
          attempts: context.attempt,
          error: new Error('Circuit breaker open'),
        };
      }

      const startTime = Date.now();

      try {
        console.log(`   Attempt ${context.attempt + 1}/${this.config.maxRetries + 1}`);
        const result = await fn();

        // Success
        this.circuitBreaker.recordSuccess();
        context.history.push({
          attempt: context.attempt,
          timestamp: new Date(),
          duration: Date.now() - startTime,
          success: true,
        });

        if (this.strategy instanceof AdaptiveRetryStrategy) {
          this.strategy.updateSuccessRate(testId, true);
        }

        return { success: true, result, attempts: context.attempt + 1 };
      } catch (error: any) {
        const duration = Date.now() - startTime;
        context.lastError = error;
        context.totalDuration += duration;

        context.history.push({
          attempt: context.attempt,
          timestamp: new Date(),
          duration,
          success: false,
          error: error.message,
        });

        this.circuitBreaker.recordFailure();

        if (this.strategy instanceof AdaptiveRetryStrategy) {
          this.strategy.updateSuccessRate(testId, false);
        }

        // Check if error is retryable
        if (!this.isRetryable(error)) {
          return {
            success: false,
            attempts: context.attempt + 1,
            error: new Error(`Non-retryable error: ${error.message}`),
          };
        }

        // Get retry decision
        context.attempt++;
        const decision = this.strategy.shouldRetry(context, this.config);

        if (!decision.shouldRetry) {
          return {
            success: false,
            attempts: context.attempt,
            error,
          };
        }

        console.log(`   ⏳ Retrying in ${decision.delay}ms (${decision.reason})`);
        await this.delay(decision.delay);
      }
    }
  }

  private isRetryable(error: Error): boolean {
    return this.config.retryableErrors.some(pattern =>
      error.message.toLowerCase().includes(pattern.toLowerCase())
    );
  }

  private getOrCreateContext(testId: string): RetryContext {
    if (!this.contexts.has(testId)) {
      this.contexts.set(testId, {
        testId,
        attempt: 0,
        totalDuration: 0,
        history: [],
      });
    }
    return this.contexts.get(testId)!;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Get retry stats
  getStats(testId: string): RetryContext | undefined {
    return this.contexts.get(testId);
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleRetryLogic() {
  console.log('='.repeat(50));
  console.log('🔄 RETRY LOGIC DEMO');
  console.log('='.repeat(50));

  const manager = new RetryManager({
    maxRetries: 3,
    initialDelay: 500,
    backoffMultiplier: 2,
  });

  // Simulate flaky test
  let attempts = 0;
  const flakyTest = async (): Promise<string> => {
    attempts++;
    if (attempts < 3) {
      throw new Error('Timeout waiting for element');
    }
    return 'Test passed!';
  };

  console.log('\n📋 Running flaky test with retry...');
  const result = await manager.executeWithRetry('flaky-test', flakyTest);

  console.log(`\n📊 Result:`);
  console.log(`   Success: ${result.success}`);
  console.log(`   Attempts: ${result.attempts}`);
  if (result.result) console.log(`   Result: ${result.result}`);
  if (result.error) console.log(`   Error: ${result.error.message}`);

  const stats = manager.getStats('flaky-test');
  if (stats) {
    console.log(`\n📈 Retry History:`);
    stats.history.forEach((h, i) => {
      console.log(`   ${i + 1}. ${h.success ? '✅' : '❌'} ${h.duration}ms ${h.error || ''}`);
    });
  }
}

/**
 * EXERCISE:
 * 1. Add retry budget (max total retry time)
 * 2. Implement retry with different strategies per error
 * 3. Add retry metrics and monitoring
 * 4. Create retry policy configuration
 * 5. Implement distributed retry coordination
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you NOT retry a test?
 * A1: Don't retry assertion failures (deterministic),
 *     tests with side effects that can't be undone,
 *     or when circuit breaker is open.
 *
 * Q2: How do you prevent retry storms?
 * A2: Use exponential backoff with jitter, implement
 *     circuit breakers, set retry budgets, and
 *     coordinate retries across distributed systems.
 */

/**
 * LEARNING:
 * - Smart retry improves test reliability
 * - Backoff prevents overwhelming systems
 * - Circuit breakers prevent cascading failures
 * - Adaptive strategies learn from history
 *
 * ONE LINER:
 * "Retry logic: Persistence with intelligence."
 */

export { RetryManager, ExponentialBackoffStrategy, CircuitBreaker };
