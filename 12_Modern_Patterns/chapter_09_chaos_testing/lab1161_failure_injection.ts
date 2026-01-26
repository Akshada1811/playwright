/**
 * Lab 1161: Failure Injection Techniques
 *
 * CONCEPT:
 * Failure injection is the core technique of chaos engineering. It involves
 * deliberately introducing failures into a system to test its resilience
 * and recovery mechanisms.
 *
 * BULLET POINTS:
 * - Types of failures: process, network, resource, dependency
 * - Injection methods: kill, pause, corrupt, delay
 * - Controlled vs random injection
 * - Rollback mechanisms
 * - Safety controls
 *
 * EXAMPLES:
 * - Process termination
 * - Exception injection
 * - Data corruption simulation
 */

import { Page } from '@playwright/test';

// ============================================
// 1. Failure Types
// ============================================

type FailureType = 'process' | 'network' | 'resource' | 'dependency' | 'data';
type FailureAction = 'kill' | 'pause' | 'delay' | 'corrupt' | 'timeout' | 'error';

interface FailureDefinition {
  type: FailureType;
  action: FailureAction;
  target: string;
  probability: number; // 0-1
  duration?: number;   // seconds
  parameters?: Record<string, any>;
}

const FAILURE_CATALOG: FailureDefinition[] = [
  // Process failures
  { type: 'process', action: 'kill', target: 'service', probability: 1, parameters: { signal: 'SIGKILL' } },
  { type: 'process', action: 'pause', target: 'service', probability: 1, duration: 30, parameters: { signal: 'SIGSTOP' } },

  // Network failures
  { type: 'network', action: 'delay', target: 'api', probability: 1, duration: 60, parameters: { latencyMs: 500 } },
  { type: 'network', action: 'timeout', target: 'api', probability: 0.5, parameters: { timeoutMs: 30000 } },
  { type: 'network', action: 'error', target: 'api', probability: 0.3, parameters: { statusCode: 500 } },

  // Resource failures
  { type: 'resource', action: 'corrupt', target: 'memory', probability: 1, parameters: { consumePercent: 90 } },
  { type: 'resource', action: 'corrupt', target: 'cpu', probability: 1, parameters: { loadPercent: 95 } },
  { type: 'resource', action: 'corrupt', target: 'disk', probability: 1, parameters: { fillPercent: 95 } },

  // Dependency failures
  { type: 'dependency', action: 'kill', target: 'database', probability: 1 },
  { type: 'dependency', action: 'delay', target: 'cache', probability: 1, parameters: { latencyMs: 1000 } },

  // Data failures
  { type: 'data', action: 'corrupt', target: 'response', probability: 0.1, parameters: { corruptFields: ['id', 'timestamp'] } },
];

// ============================================
// 2. Failure Injector
// ============================================

interface InjectionResult {
  success: boolean;
  failureId: string;
  startTime: Date;
  endTime?: Date;
  rollbackAvailable: boolean;
}

class FailureInjector {
  private activeFailures: Map<string, FailureDefinition> = new Map();
  private injectionHistory: InjectionResult[] = [];

  // Inject a failure
  async inject(failure: FailureDefinition): Promise<InjectionResult> {
    const failureId = `${failure.type}-${failure.action}-${Date.now()}`;

    console.log(`💥 Injecting failure: ${failure.type}/${failure.action} on ${failure.target}`);

    // Check probability
    if (Math.random() > failure.probability) {
      console.log('   Skipped due to probability');
      return { success: false, failureId, startTime: new Date(), rollbackAvailable: false };
    }

    const result: InjectionResult = {
      success: true,
      failureId,
      startTime: new Date(),
      rollbackAvailable: true,
    };

    // Execute injection based on type
    switch (failure.type) {
      case 'process':
        await this.injectProcessFailure(failure);
        break;
      case 'network':
        await this.injectNetworkFailure(failure);
        break;
      case 'resource':
        await this.injectResourceFailure(failure);
        break;
      case 'dependency':
        await this.injectDependencyFailure(failure);
        break;
      case 'data':
        await this.injectDataFailure(failure);
        break;
    }

    this.activeFailures.set(failureId, failure);
    this.injectionHistory.push(result);

    // Auto-rollback after duration
    if (failure.duration) {
      setTimeout(() => this.rollback(failureId), failure.duration * 1000);
    }

    return result;
  }

  // Rollback a failure
  async rollback(failureId: string): Promise<void> {
    const failure = this.activeFailures.get(failureId);
    if (!failure) {
      console.log(`⚠️ No active failure found: ${failureId}`);
      return;
    }

    console.log(`🔄 Rolling back: ${failureId}`);
    // Implement rollback logic based on failure type
    this.activeFailures.delete(failureId);
  }

  // Rollback all active failures
  async rollbackAll(): Promise<void> {
    console.log('🔄 Rolling back all active failures...');
    for (const failureId of this.activeFailures.keys()) {
      await this.rollback(failureId);
    }
  }

  private async injectProcessFailure(failure: FailureDefinition): Promise<void> {
    console.log(`   Process ${failure.action}: ${failure.target}`);
    // In production: use process management tools
  }

  private async injectNetworkFailure(failure: FailureDefinition): Promise<void> {
    console.log(`   Network ${failure.action}: ${failure.parameters?.latencyMs || failure.parameters?.statusCode}`);
    // In production: use tc, iptables, or service mesh
  }

  private async injectResourceFailure(failure: FailureDefinition): Promise<void> {
    console.log(`   Resource ${failure.action}: ${failure.target} at ${failure.parameters?.consumePercent || failure.parameters?.loadPercent}%`);
    // In production: use stress-ng, memory hogs
  }

  private async injectDependencyFailure(failure: FailureDefinition): Promise<void> {
    console.log(`   Dependency ${failure.action}: ${failure.target}`);
    // In production: block connections, kill containers
  }

  private async injectDataFailure(failure: FailureDefinition): Promise<void> {
    console.log(`   Data ${failure.action}: ${failure.parameters?.corruptFields}`);
    // In production: modify responses, corrupt payloads
  }
}

// ============================================
// 3. Playwright Failure Injection
// ============================================

class PlaywrightFailureInjector {
  constructor(private page: Page) {}

  // Inject HTTP error responses
  async injectHTTPError(urlPattern: string, statusCode: number, probability: number = 1): Promise<void> {
    await this.page.route(urlPattern, async route => {
      if (Math.random() <= probability) {
        await route.fulfill({
          status: statusCode,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Injected failure', code: statusCode }),
        });
      } else {
        await route.continue();
      }
    });
  }

  // Inject network latency
  async injectLatency(urlPattern: string, latencyMs: number): Promise<void> {
    await this.page.route(urlPattern, async route => {
      await new Promise(resolve => setTimeout(resolve, latencyMs));
      await route.continue();
    });
  }

  // Inject timeout (never respond)
  async injectTimeout(urlPattern: string): Promise<void> {
    await this.page.route(urlPattern, async route => {
      // Never fulfill or continue - simulates timeout
      await new Promise(() => {}); // Hang forever
    });
  }

  // Inject corrupted response
  async injectCorruptedResponse(urlPattern: string): Promise<void> {
    await this.page.route(urlPattern, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{"invalid json',
      });
    });
  }

  // Clear all injections
  async clearInjections(): Promise<void> {
    await this.page.unrouteAll();
  }
}

// ============================================
// 4. Example Usage
// ============================================

function exampleFailureInjection(): void {
  console.log('='.repeat(50));
  console.log('💥 FAILURE INJECTION TECHNIQUES');
  console.log('='.repeat(50));

  // Show failure catalog
  console.log('\n1️⃣ Failure Catalog:\n');
  const types = [...new Set(FAILURE_CATALOG.map(f => f.type))];
  types.forEach(type => {
    console.log(`   ${type.toUpperCase()}:`);
    FAILURE_CATALOG.filter(f => f.type === type).forEach(f => {
      console.log(`     - ${f.action} ${f.target} (${f.probability * 100}% probability)`);
    });
  });

  // Demonstrate injector
  console.log('\n2️⃣ Injection Example:\n');
  const injector = new FailureInjector();

  // Inject network latency
  injector.inject({
    type: 'network',
    action: 'delay',
    target: 'api-gateway',
    probability: 1,
    duration: 30,
    parameters: { latencyMs: 500 },
  });
}

// Run example
exampleFailureInjection();

/**
 * EXERCISE:
 * 1. Create a failure catalog for your application
 * 2. Implement Playwright failure injection for API tests
 * 3. Test error handling with injected HTTP errors
 * 4. Verify timeout handling with injected delays
 * 5. Ensure proper rollback after each test
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you ensure safety during failure injection?
 * A1: Use probability controls, duration limits, automatic rollback,
 *     and always test in staging before production.
 *
 * Q2: What's the difference between kill and pause?
 * A2: Kill terminates the process (tests restart/failover).
 *     Pause suspends it (tests timeout handling).
 */

/**
 * LEARNING:
 * - Failure injection tests system resilience
 * - Use probability to simulate intermittent failures
 * - Always implement rollback mechanisms
 * - Playwright route interception enables UI chaos testing
 *
 * ONE LINER:
 * "Failure injection: Controlled destruction to build unbreakable systems."
 */

export { FailureInjector, PlaywrightFailureInjector, FAILURE_CATALOG };
