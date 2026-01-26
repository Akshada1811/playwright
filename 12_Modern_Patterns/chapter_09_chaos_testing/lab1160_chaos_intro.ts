/**
 * Lab 1160: Chaos Engineering Introduction
 *
 * CONCEPT:
 * Chaos engineering deliberately introduces failures into systems to test
 * their resilience. By breaking things on purpose in controlled conditions,
 * you discover weaknesses before they cause real outages.
 *
 * BULLET POINTS:
 * - Hypothesis: Define expected behavior under failure
 * - Blast radius: Limit impact of experiments
 * - Steady state: Measure normal system behavior first
 * - Inject failure: Network, CPU, memory, dependencies
 * - Observe & learn: Document findings and fix issues
 *
 * EXAMPLES:
 * - Kill random service instances
 * - Inject network latency
 * - Exhaust memory or CPU
 * - Simulate database failures
 */

// ============================================
// 1. Chaos Experiment Definition
// ============================================

interface ChaosExperiment {
  name: string;
  description: string;
  hypothesis: string;
  steadyState: SteadyStateDefinition;
  method: ChaosMethod;
  rollback: () => Promise<void>;
}

interface SteadyStateDefinition {
  metric: string;
  threshold: number;
  comparison: 'lt' | 'gt' | 'eq' | 'lte' | 'gte';
}

interface ChaosMethod {
  type: 'network' | 'resource' | 'process' | 'dependency';
  action: string;
  duration: number; // seconds
  target: string;
}

// ============================================
// 2. Chaos Experiment Runner
// ============================================

class ChaosExperimentRunner {
  private experiments: ChaosExperiment[] = [];
  private results: Map<string, ExperimentResult> = new Map();

  registerExperiment(experiment: ChaosExperiment): void {
    this.experiments.push(experiment);
    console.log(`📝 Registered experiment: ${experiment.name}`);
  }

  async runExperiment(name: string): Promise<ExperimentResult> {
    const experiment = this.experiments.find(e => e.name === name);
    if (!experiment) {
      throw new Error(`Experiment not found: ${name}`);
    }

    console.log(`\n🔬 Running experiment: ${experiment.name}`);
    console.log(`   Hypothesis: ${experiment.hypothesis}`);

    const result: ExperimentResult = {
      name: experiment.name,
      startTime: new Date(),
      endTime: new Date(),
      hypothesis: experiment.hypothesis,
      steadyStateBefore: false,
      steadyStateDuring: false,
      steadyStateAfter: false,
      passed: false,
      observations: [],
    };

    try {
      // 1. Verify steady state before
      console.log('📊 Checking steady state before...');
      result.steadyStateBefore = await this.checkSteadyState(experiment.steadyState);

      if (!result.steadyStateBefore) {
        result.observations.push('System not in steady state before experiment');
        return result;
      }

      // 2. Inject chaos
      console.log(`💥 Injecting chaos: ${experiment.method.action}`);
      await this.injectChaos(experiment.method);

      // 3. Check steady state during chaos
      console.log('📊 Checking steady state during chaos...');
      result.steadyStateDuring = await this.checkSteadyState(experiment.steadyState);

      // 4. Wait for duration
      await this.wait(experiment.method.duration * 1000);

      // 5. Rollback
      console.log('🔄 Rolling back...');
      await experiment.rollback();

      // 6. Check steady state after
      console.log('📊 Checking steady state after...');
      result.steadyStateAfter = await this.checkSteadyState(experiment.steadyState);

      // 7. Evaluate hypothesis
      result.passed = result.steadyStateDuring && result.steadyStateAfter;
      result.endTime = new Date();

      if (result.passed) {
        console.log('✅ Hypothesis confirmed: System is resilient');
      } else {
        console.log('❌ Hypothesis failed: System is NOT resilient');
        result.observations.push('System did not maintain steady state under chaos');
      }

    } catch (error: any) {
      result.observations.push(`Error: ${error.message}`);
      await experiment.rollback();
    }

    this.results.set(name, result);
    return result;
  }

  private async checkSteadyState(definition: SteadyStateDefinition): Promise<boolean> {
    // In production, query actual metrics (Prometheus, CloudWatch, etc.)
    const currentValue = await this.getMetricValue(definition.metric);

    switch (definition.comparison) {
      case 'lt': return currentValue < definition.threshold;
      case 'gt': return currentValue > definition.threshold;
      case 'eq': return currentValue === definition.threshold;
      case 'lte': return currentValue <= definition.threshold;
      case 'gte': return currentValue >= definition.threshold;
    }
  }

  private async getMetricValue(metric: string): Promise<number> {
    // Mock metric retrieval
    console.log(`   Fetching metric: ${metric}`);
    return Math.random() * 100; // Simulated value
  }

  private async injectChaos(method: ChaosMethod): Promise<void> {
    console.log(`   Target: ${method.target}`);
    console.log(`   Duration: ${method.duration}s`);

    // In production, use tools like:
    // - Chaos Monkey (Netflix)
    // - Gremlin
    // - Litmus Chaos
    // - Chaos Toolkit
  }

  private wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

interface ExperimentResult {
  name: string;
  startTime: Date;
  endTime: Date;
  hypothesis: string;
  steadyStateBefore: boolean;
  steadyStateDuring: boolean;
  steadyStateAfter: boolean;
  passed: boolean;
  observations: string[];
}

// ============================================
// 3. Common Chaos Experiments
// ============================================

const COMMON_EXPERIMENTS: Partial<ChaosExperiment>[] = [
  {
    name: 'Network Latency',
    description: 'Add 500ms latency to API calls',
    hypothesis: 'System handles increased latency gracefully with timeouts',
    method: {
      type: 'network',
      action: 'add-latency',
      duration: 60,
      target: 'api-service',
    },
  },
  {
    name: 'Service Kill',
    description: 'Kill random service instance',
    hypothesis: 'Load balancer routes to healthy instances',
    method: {
      type: 'process',
      action: 'kill-process',
      duration: 30,
      target: 'web-service-1',
    },
  },
  {
    name: 'Memory Exhaustion',
    description: 'Consume 90% of available memory',
    hypothesis: 'System degrades gracefully, no crashes',
    method: {
      type: 'resource',
      action: 'consume-memory',
      duration: 120,
      target: 'worker-node-1',
    },
  },
  {
    name: 'Database Failure',
    description: 'Block database connections',
    hypothesis: 'Application shows error page, no data corruption',
    method: {
      type: 'dependency',
      action: 'block-connection',
      duration: 30,
      target: 'postgres-primary',
    },
  },
];

// ============================================
// 4. Playwright Integration for UI Chaos
// ============================================

import { Page } from '@playwright/test';

class UIChaosTester {
  constructor(private page: Page) {}

  // Simulate slow network
  async simulateSlowNetwork(): Promise<void> {
    await this.page.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.continue();
    });
  }

  // Simulate API failures
  async simulateAPIFailure(urlPattern: string, statusCode: number = 500): Promise<void> {
    await this.page.route(urlPattern, route => {
      route.fulfill({
        status: statusCode,
        body: JSON.stringify({ error: 'Chaos injection' }),
      });
    });
  }

  // Simulate offline mode
  async goOffline(): Promise<void> {
    await this.page.context().setOffline(true);
  }

  // Restore online mode
  async goOnline(): Promise<void> {
    await this.page.context().setOffline(false);
  }

  // Test error handling
  async testErrorHandling(url: string): Promise<boolean> {
    await this.simulateAPIFailure('**/api/**');
    await this.page.goto(url);

    // Check for error message display
    const errorVisible = await this.page.locator('.error-message').isVisible();
    return errorVisible;
  }
}

/**
 * EXERCISE:
 * 1. Define a chaos experiment for your application
 * 2. Implement steady state checks with real metrics
 * 3. Run network latency experiment
 * 4. Test UI behavior during API failures
 * 5. Document findings and create runbooks
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between chaos testing and load testing?
 * A1: Load testing measures performance under high traffic.
 *     Chaos testing measures resilience under failures.
 *
 * Q2: How do you limit the blast radius of chaos experiments?
 * A2: Start small (one instance), use feature flags, have
 *     automatic rollback, run in staging first, monitor closely.
 */

/**
 * LEARNING:
 * - Chaos engineering builds confidence in system resilience
 * - Always define hypothesis and steady state first
 * - Start with small blast radius and expand
 * - Document findings and create runbooks
 *
 * ONE LINER:
 * "Chaos engineering: Break things on purpose to prevent real outages."
 */

export { ChaosExperimentRunner, UIChaosTester, COMMON_EXPERIMENTS };
