/**
 * Lab 1168: Complete Chaos Testing Framework
 *
 * CONCEPT:
 * This lab brings together all chaos testing concepts into a complete
 * framework. It combines failure injection, network chaos, resource limits,
 * recovery testing, and observability into a unified system.
 *
 * BULLET POINTS:
 * - Unified chaos experiment API
 * - Hypothesis-driven testing
 * - Automated steady state verification
 * - Comprehensive observability
 * - Safety controls and rollback
 *
 * EXAMPLES:
 * - Complete chaos framework
 * - Playwright integration
 * - CI/CD pipeline integration
 */

import { Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. Complete Chaos Framework
// ============================================

interface ChaosExperiment {
  id: string;
  name: string;
  hypothesis: string;
  steadyState: SteadyStateDefinition;
  injection: InjectionConfig;
  duration: number;
  rollback: RollbackConfig;
}

interface SteadyStateDefinition {
  metrics: SteadyStateMetric[];
  checkInterval: number;
}

interface SteadyStateMetric {
  name: string;
  check: () => Promise<boolean>;
  threshold?: number;
}

interface InjectionConfig {
  type: 'network' | 'resource' | 'failure' | 'latency';
  params: Record<string, any>;
}

interface RollbackConfig {
  automatic: boolean;
  timeout: number;
  procedure: () => Promise<void>;
}

interface ExperimentResult {
  experimentId: string;
  startTime: Date;
  endTime: Date;
  hypothesisConfirmed: boolean;
  steadyStateMaintained: boolean;
  metrics: Record<string, number>;
  errors: string[];
}

// ============================================
// 2. Chaos Framework Implementation
// ============================================

class CompleteChaosFramework {
  private experiments: Map<string, ChaosExperiment> = new Map();
  private results: ExperimentResult[] = [];
  private isRunning: boolean = false;

  // Register an experiment
  registerExperiment(experiment: ChaosExperiment): void {
    this.experiments.set(experiment.id, experiment);
    console.log(`📝 Registered experiment: ${experiment.name}`);
  }

  // Run a single experiment
  async runExperiment(experimentId: string): Promise<ExperimentResult> {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      throw new Error(`Experiment not found: ${experimentId}`);
    }

    console.log('\n' + '='.repeat(50));
    console.log(`🧪 CHAOS EXPERIMENT: ${experiment.name}`);
    console.log('='.repeat(50));
    console.log(`📋 Hypothesis: ${experiment.hypothesis}`);

    const result: ExperimentResult = {
      experimentId,
      startTime: new Date(),
      endTime: new Date(),
      hypothesisConfirmed: false,
      steadyStateMaintained: true,
      metrics: {},
      errors: [],
    };

    this.isRunning = true;

    try {
      // 1. Verify initial steady state
      console.log('\n1️⃣ Verifying initial steady state...');
      const initialSteady = await this.checkSteadyState(experiment.steadyState);
      if (!initialSteady) {
        throw new Error('Initial steady state not met');
      }
      console.log('   ✅ Initial steady state verified');

      // 2. Inject chaos
      console.log('\n2️⃣ Injecting chaos...');
      await this.injectChaos(experiment.injection);
      console.log(`   💥 Chaos injected: ${experiment.injection.type}`);

      // 3. Monitor during experiment
      console.log('\n3️⃣ Monitoring system...');
      const monitoringResult = await this.monitorDuringChaos(
        experiment.steadyState,
        experiment.duration
      );
      result.steadyStateMaintained = monitoringResult.maintained;
      result.metrics = monitoringResult.metrics;

      if (!result.steadyStateMaintained) {
        console.log('   ⚠️ Steady state violated during chaos');
      } else {
        console.log('   ✅ Steady state maintained');
      }

      // 4. Rollback
      console.log('\n4️⃣ Rolling back...');
      await experiment.rollback.procedure();
      console.log('   ✅ Rollback complete');

      // 5. Verify recovery
      console.log('\n5️⃣ Verifying recovery...');
      const recovered = await this.waitForRecovery(experiment.steadyState, 60000);
      if (recovered) {
        console.log('   ✅ System recovered');
      } else {
        console.log('   ❌ System did not recover');
        result.errors.push('System did not recover within timeout');
      }

      // 6. Evaluate hypothesis
      result.hypothesisConfirmed = result.steadyStateMaintained && recovered;

    } catch (error: any) {
      console.log(`\n❌ Experiment failed: ${error.message}`);
      result.errors.push(error.message);

      // Emergency rollback
      if (experiment.rollback.automatic) {
        console.log('🔄 Executing emergency rollback...');
        await experiment.rollback.procedure();
      }
    }

    result.endTime = new Date();
    this.isRunning = false;
    this.results.push(result);

    // Print result
    console.log('\n' + '='.repeat(50));
    console.log(`📊 RESULT: ${result.hypothesisConfirmed ? '✅ CONFIRMED' : '❌ REJECTED'}`);
    console.log('='.repeat(50));

    return result;
  }

  // Check steady state
  private async checkSteadyState(definition: SteadyStateDefinition): Promise<boolean> {
    for (const metric of definition.metrics) {
      const passed = await metric.check();
      if (!passed) {
        console.log(`   ❌ ${metric.name} failed`);
        return false;
      }
    }
    return true;
  }

  // Inject chaos
  private async injectChaos(config: InjectionConfig): Promise<void> {
    console.log(`   Type: ${config.type}`);
    console.log(`   Params: ${JSON.stringify(config.params)}`);
    // In real implementation, call appropriate chaos injector
  }

  // Monitor during chaos
  private async monitorDuringChaos(
    definition: SteadyStateDefinition,
    durationMs: number
  ): Promise<{ maintained: boolean; metrics: Record<string, number> }> {
    const startTime = Date.now();
    const metrics: Record<string, number> = {};
    let maintained = true;
    let checks = 0;

    while (Date.now() - startTime < durationMs) {
      checks++;
      const steady = await this.checkSteadyState(definition);
      if (!steady) {
        maintained = false;
      }
      metrics[`check_${checks}`] = steady ? 1 : 0;
      await this.wait(definition.checkInterval);
    }

    return { maintained, metrics };
  }

  // Wait for recovery
  private async waitForRecovery(
    definition: SteadyStateDefinition,
    timeoutMs: number
  ): Promise<boolean> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const steady = await this.checkSteadyState(definition);
      if (steady) return true;
      await this.wait(1000);
    }

    return false;
  }

  private wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================
// 3. Playwright Chaos Integration
// ============================================

class PlaywrightChaosFramework {
  constructor(private page: Page, private context: BrowserContext) {}

  // Create a complete chaos experiment for UI testing
  createUIExperiment(name: string, hypothesis: string): ChaosExperiment {
    return {
      id: `ui-${Date.now()}`,
      name,
      hypothesis,
      steadyState: {
        metrics: [
          {
            name: 'Page responsive',
            check: async () => {
              try {
                await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 });
                return true;
              } catch {
                return false;
              }
            },
          },
          {
            name: 'No console errors',
            check: async () => {
              // Check for console errors (would need to set up listener)
              return true;
            },
          },
        ],
        checkInterval: 2000,
      },
      injection: {
        type: 'network',
        params: { latency: 2000 },
      },
      duration: 30000,
      rollback: {
        automatic: true,
        timeout: 10000,
        procedure: async () => {
          await this.context.setOffline(false);
        },
      },
    };
  }

  // Run network chaos
  async runNetworkChaos(latencyMs: number, durationMs: number): Promise<void> {
    console.log(`🌐 Network chaos: ${latencyMs}ms latency for ${durationMs}ms`);

    await this.page.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, latencyMs));
      await route.continue();
    });

    await new Promise(resolve => setTimeout(resolve, durationMs));

    await this.page.unroute('**/*');
  }

  // Run offline chaos
  async runOfflineChaos(durationMs: number): Promise<void> {
    console.log(`📴 Offline chaos for ${durationMs}ms`);

    await this.context.setOffline(true);
    await new Promise(resolve => setTimeout(resolve, durationMs));
    await this.context.setOffline(false);
  }
}

// ============================================
// 4. Chaos Testing Checklist
// ============================================

const CHAOS_TESTING_CHECKLIST = {
  preparation: [
    '[ ] Define steady state hypothesis',
    '[ ] Identify blast radius',
    '[ ] Prepare rollback procedures',
    '[ ] Set up monitoring and alerts',
    '[ ] Notify stakeholders',
    '[ ] Schedule during low-traffic period',
  ],
  execution: [
    '[ ] Verify initial steady state',
    '[ ] Start monitoring',
    '[ ] Inject chaos',
    '[ ] Observe system behavior',
    '[ ] Document observations',
    '[ ] Execute rollback',
  ],
  postExperiment: [
    '[ ] Verify system recovery',
    '[ ] Analyze metrics and logs',
    '[ ] Document findings',
    '[ ] Create action items',
    '[ ] Share learnings with team',
    '[ ] Plan follow-up experiments',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function exampleCompleteChaos(): void {
  console.log('='.repeat(50));
  console.log('🧪 COMPLETE CHAOS TESTING FRAMEWORK');
  console.log('='.repeat(50));

  // Framework overview
  console.log('\n1️⃣ Framework Components:\n');
  console.log('   • Experiment registration');
  console.log('   • Steady state verification');
  console.log('   • Chaos injection');
  console.log('   • Monitoring during chaos');
  console.log('   • Automatic rollback');
  console.log('   • Recovery verification');

  // Checklist
  console.log('\n2️⃣ Preparation Checklist:\n');
  CHAOS_TESTING_CHECKLIST.preparation.forEach(item => {
    console.log(`   ${item}`);
  });

  // Best practices
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   • Start small, expand gradually');
  console.log('   • Always have rollback ready');
  console.log('   • Monitor everything');
  console.log('   • Document and share learnings');
}

// Run example
exampleCompleteChaos();

/**
 * EXERCISE:
 * 1. Create a complete chaos experiment for your app
 * 2. Define steady state metrics
 * 3. Implement chaos injection
 * 4. Set up monitoring and alerts
 * 5. Run the experiment and document findings
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a good chaos experiment?
 * A1: Clear hypothesis, measurable steady state, controlled blast radius,
 *     automatic rollback, and comprehensive observability.
 *
 * Q2: How do you convince stakeholders to allow chaos testing?
 * A2: Start in staging, show value through findings, demonstrate safety
 *     controls, and share success stories from other companies.
 */

/**
 * LEARNING:
 * - Complete chaos testing requires all components working together
 * - Hypothesis-driven approach ensures meaningful experiments
 * - Safety controls are non-negotiable
 * - Observability is essential for learning
 *
 * ONE LINER:
 * "Complete chaos: Systematic destruction for systematic improvement."
 */

export { CompleteChaosFramework, PlaywrightChaosFramework, CHAOS_TESTING_CHECKLIST };
