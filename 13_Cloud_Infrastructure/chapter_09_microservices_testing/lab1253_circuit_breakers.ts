/**
 * Lab 1253: Circuit Breaker Testing
 *
 * CONCEPT:
 * Circuit breakers prevent cascading failures by stopping requests
 * to failing services. Testing ensures the circuit opens on failures,
 * stays open during recovery, and closes when service recovers.
 *
 * BULLET POINTS:
 * - Closed state (normal operation)
 * - Open state (failing fast)
 * - Half-open state (testing recovery)
 * - Threshold configuration
 * - Fallback behavior
 *
 * EXAMPLES:
 * - Netflix Hystrix pattern
 * - Resilience4j circuit breaker
 * - Custom implementation
 */

// ============================================
// 1. Circuit Breaker States
// ============================================

type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

interface CircuitBreakerConfig {
  failureThreshold: number;      // Failures before opening
  successThreshold: number;      // Successes to close from half-open
  timeout: number;               // Time before trying half-open (ms)
  monitoringWindow: number;      // Window for counting failures (ms)
}

interface CircuitBreakerStats {
  state: CircuitState;
  failures: number;
  successes: number;
  lastFailure: Date | null;
  lastStateChange: Date;
}

// ============================================
// 2. Circuit Breaker Implementation
// ============================================

class CircuitBreaker {
  private state: CircuitState = 'CLOSED';
  private failures: number = 0;
  private successes: number = 0;
  private lastFailure: Date | null = null;
  private lastStateChange: Date = new Date();
  private config: CircuitBreakerConfig;

  constructor(config: CircuitBreakerConfig) {
    this.config = config;
  }

  // Execute with circuit breaker
  async execute<T>(operation: () => Promise<T>, fallback?: () => T): Promise<T> {
    // Check if circuit is open
    if (this.state === 'OPEN') {
      if (this.shouldAttemptReset()) {
        this.transitionTo('HALF_OPEN');
      } else {
        console.log('⚡ Circuit OPEN - failing fast');
        if (fallback) return fallback();
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      if (fallback) return fallback();
      throw error;
    }
  }

  // Handle successful call
  private onSuccess(): void {
    this.failures = 0;

    if (this.state === 'HALF_OPEN') {
      this.successes++;
      console.log(`✅ Success in HALF_OPEN (${this.successes}/${this.config.successThreshold})`);

      if (this.successes >= this.config.successThreshold) {
        this.transitionTo('CLOSED');
      }
    }
  }

  // Handle failed call
  private onFailure(): void {
    this.failures++;
    this.lastFailure = new Date();
    console.log(`❌ Failure (${this.failures}/${this.config.failureThreshold})`);

    if (this.state === 'HALF_OPEN') {
      this.transitionTo('OPEN');
    } else if (this.failures >= this.config.failureThreshold) {
      this.transitionTo('OPEN');
    }
  }

  // Check if should attempt reset
  private shouldAttemptReset(): boolean {
    const timeSinceOpen = Date.now() - this.lastStateChange.getTime();
    return timeSinceOpen >= this.config.timeout;
  }

  // Transition to new state
  private transitionTo(newState: CircuitState): void {
    console.log(`🔄 Circuit: ${this.state} → ${newState}`);
    this.state = newState;
    this.lastStateChange = new Date();

    if (newState === 'HALF_OPEN') {
      this.successes = 0;
    }
  }

  // Get current stats
  getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      lastFailure: this.lastFailure,
      lastStateChange: this.lastStateChange,
    };
  }

  // Reset circuit breaker
  reset(): void {
    this.state = 'CLOSED';
    this.failures = 0;
    this.successes = 0;
    this.lastFailure = null;
    this.lastStateChange = new Date();
  }
}

// ============================================
// 3. Circuit Breaker Test Helper
// ============================================

class CircuitBreakerTestHelper {
  // Test circuit opens after failures
  async testCircuitOpens(breaker: CircuitBreaker, failureCount: number): Promise<boolean> {
    console.log(`\n🧪 Testing circuit opens after ${failureCount} failures...`);

    for (let i = 0; i < failureCount; i++) {
      try {
        await breaker.execute(async () => {
          throw new Error('Simulated failure');
        });
      } catch {
        // Expected
      }
    }

    const stats = breaker.getStats();
    const opened = stats.state === 'OPEN';
    console.log(`   ${opened ? '✅' : '❌'} Circuit ${opened ? 'opened' : 'did not open'}`);

    return opened;
  }

  // Test circuit fails fast when open
  async testFailsFast(breaker: CircuitBreaker): Promise<boolean> {
    console.log('\n🧪 Testing fail-fast behavior...');

    const start = Date.now();
    try {
      await breaker.execute(async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return 'success';
      });
      return false;
    } catch {
      const duration = Date.now() - start;
      const failedFast = duration < 100;
      console.log(`   ${failedFast ? '✅' : '❌'} Failed in ${duration}ms`);
      return failedFast;
    }
  }

  // Test circuit recovery
  async testRecovery(breaker: CircuitBreaker, successCount: number): Promise<boolean> {
    console.log(`\n🧪 Testing recovery after ${successCount} successes...`);

    // Wait for timeout to transition to half-open
    await new Promise(resolve => setTimeout(resolve, 100));

    for (let i = 0; i < successCount; i++) {
      try {
        await breaker.execute(async () => 'success');
      } catch {
        // May fail if still open
      }
    }

    const stats = breaker.getStats();
    const recovered = stats.state === 'CLOSED';
    console.log(`   ${recovered ? '✅' : '❌'} Circuit ${recovered ? 'recovered' : 'still open'}`);

    return recovered;
  }

  // Test fallback behavior
  async testFallback(breaker: CircuitBreaker): Promise<boolean> {
    console.log('\n🧪 Testing fallback behavior...');

    const result = await breaker.execute(
      async () => { throw new Error('Failure'); },
      () => 'fallback-value'
    );

    const usedFallback = result === 'fallback-value';
    console.log(`   ${usedFallback ? '✅' : '❌'} Fallback ${usedFallback ? 'used' : 'not used'}`);

    return usedFallback;
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleCircuitBreakerTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('⚡ CIRCUIT BREAKER TESTING');
  console.log('='.repeat(50));

  const config: CircuitBreakerConfig = {
    failureThreshold: 3,
    successThreshold: 2,
    timeout: 100,
    monitoringWindow: 10000,
  };

  const breaker = new CircuitBreaker(config);
  const tester = new CircuitBreakerTestHelper();

  // Test circuit opens
  await tester.testCircuitOpens(breaker, 3);

  // Test fail-fast
  await tester.testFailsFast(breaker);

  // Test fallback
  await tester.testFallback(breaker);

  // Reset and show stats
  console.log('\n📊 Final Stats:');
  const stats = breaker.getStats();
  console.log(`   State: ${stats.state}`);
  console.log(`   Failures: ${stats.failures}`);
}

// Run example
exampleCircuitBreakerTesting();

/**
 * EXERCISE:
 * 1. Test circuit opens after threshold
 * 2. Test fail-fast behavior
 * 3. Test half-open state
 * 4. Test recovery to closed
 * 5. Test fallback behavior
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What are the three circuit breaker states?
 * A1: CLOSED (normal), OPEN (failing fast), HALF_OPEN (testing).
 *     Transitions: CLOSED→OPEN on failures, OPEN→HALF_OPEN after
 *     timeout, HALF_OPEN→CLOSED on success or OPEN on failure.
 *
 * Q2: How do you test circuit breaker timeout?
 * A2: Open circuit, wait for timeout period, verify next request
 *     transitions to HALF_OPEN instead of failing immediately.
 */

/**
 * LEARNING:
 * - Test all three states and transitions
 * - Verify fail-fast behavior when open
 * - Test recovery through half-open state
 * - Always test fallback behavior
 *
 * ONE LINER:
 * "Circuit breakers: Fail fast, recover gracefully."
 */

export { CircuitBreaker, CircuitBreakerTestHelper };
