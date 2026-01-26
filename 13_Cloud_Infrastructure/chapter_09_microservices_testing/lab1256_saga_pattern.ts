/**
 * Lab 1256: Saga Pattern Testing
 *
 * CONCEPT:
 * Sagas manage distributed transactions through a sequence of local
 * transactions with compensating actions. Testing ensures the saga
 * completes successfully or compensates correctly on failure.
 *
 * BULLET POINTS:
 * - Orchestration saga testing
 * - Choreography saga testing
 * - Compensation testing
 * - Timeout handling
 * - Idempotency verification
 *
 * EXAMPLES:
 * - Order fulfillment saga
 * - Payment processing saga
 * - Booking reservation saga
 */

// ============================================
// 1. Saga Step Definition
// ============================================

interface SagaStep {
  name: string;
  execute: () => Promise<boolean>;
  compensate: () => Promise<void>;
}

interface SagaResult {
  sagaId: string;
  status: 'completed' | 'compensated' | 'failed';
  completedSteps: string[];
  compensatedSteps: string[];
  failedAt?: string;
  duration: number;
}

// ============================================
// 2. Saga Orchestrator
// ============================================

class SagaOrchestrator {
  private steps: SagaStep[] = [];
  private results: Map<string, SagaResult> = new Map();

  // Add step to saga
  addStep(step: SagaStep): void {
    this.steps.push(step);
  }

  // Execute saga
  async execute(sagaId: string): Promise<SagaResult> {
    console.log(`\n🎭 Starting saga: ${sagaId}`);
    const startTime = Date.now();
    const completedSteps: string[] = [];
    const compensatedSteps: string[] = [];
    let failedAt: string | undefined;

    // Execute steps forward
    for (const step of this.steps) {
      console.log(`   ▶️ Executing: ${step.name}`);

      try {
        const success = await step.execute();

        if (success) {
          completedSteps.push(step.name);
          console.log(`      ✅ Success`);
        } else {
          failedAt = step.name;
          console.log(`      ❌ Failed`);
          break;
        }
      } catch (error) {
        failedAt = step.name;
        console.log(`      ❌ Error: ${error}`);
        break;
      }
    }

    // If failed, compensate
    if (failedAt) {
      console.log(`\n   ⏪ Compensating...`);

      // Compensate in reverse order
      for (let i = completedSteps.length - 1; i >= 0; i--) {
        const stepName = completedSteps[i];
        const step = this.steps.find(s => s.name === stepName);

        if (step) {
          console.log(`      ↩️ Compensating: ${step.name}`);
          await step.compensate();
          compensatedSteps.push(step.name);
        }
      }
    }

    const result: SagaResult = {
      sagaId,
      status: failedAt ? 'compensated' : 'completed',
      completedSteps,
      compensatedSteps,
      failedAt,
      duration: Date.now() - startTime,
    };

    this.results.set(sagaId, result);
    console.log(`\n📊 Saga ${sagaId}: ${result.status.toUpperCase()}`);

    return result;
  }

  // Get saga result
  getResult(sagaId: string): SagaResult | undefined {
    return this.results.get(sagaId);
  }
}

// ============================================
// 3. Mock Saga Steps
// ============================================

function createMockStep(name: string, shouldFail: boolean = false): SagaStep {
  let executed = false;

  return {
    name,
    execute: async () => {
      if (shouldFail) return false;
      executed = true;
      return true;
    },
    compensate: async () => {
      if (executed) {
        console.log(`         ${name} compensated`);
        executed = false;
      }
    },
  };
}

// ============================================
// 4. Saga Test Helper
// ============================================

class SagaTestHelper {
  // Test successful saga
  async testSuccessfulSaga(): Promise<boolean> {
    console.log('\n🧪 Testing successful saga...');

    const saga = new SagaOrchestrator();
    saga.addStep(createMockStep('CreateOrder'));
    saga.addStep(createMockStep('ReserveInventory'));
    saga.addStep(createMockStep('ProcessPayment'));
    saga.addStep(createMockStep('ShipOrder'));

    const result = await saga.execute('SAGA-001');

    const passed = result.status === 'completed' && result.completedSteps.length === 4;
    console.log(`   ${passed ? '✅' : '❌'} Test: ${passed ? 'PASS' : 'FAIL'}`);

    return passed;
  }

  // Test saga compensation
  async testSagaCompensation(): Promise<boolean> {
    console.log('\n🧪 Testing saga compensation...');

    const saga = new SagaOrchestrator();
    saga.addStep(createMockStep('CreateOrder'));
    saga.addStep(createMockStep('ReserveInventory'));
    saga.addStep(createMockStep('ProcessPayment', true)); // Will fail
    saga.addStep(createMockStep('ShipOrder'));

    const result = await saga.execute('SAGA-002');

    const passed = result.status === 'compensated' &&
                   result.compensatedSteps.length === 2 &&
                   result.failedAt === 'ProcessPayment';

    console.log(`   ${passed ? '✅' : '❌'} Test: ${passed ? 'PASS' : 'FAIL'}`);

    return passed;
  }

  // Test compensation order
  async testCompensationOrder(): Promise<boolean> {
    console.log('\n🧪 Testing compensation order (reverse)...');

    const saga = new SagaOrchestrator();
    saga.addStep(createMockStep('Step1'));
    saga.addStep(createMockStep('Step2'));
    saga.addStep(createMockStep('Step3', true)); // Will fail

    const result = await saga.execute('SAGA-003');

    // Should compensate in reverse: Step2, Step1
    const correctOrder = result.compensatedSteps[0] === 'Step2' &&
                         result.compensatedSteps[1] === 'Step1';

    console.log(`   Compensation order: ${result.compensatedSteps.join(' → ')}`);
    console.log(`   ${correctOrder ? '✅' : '❌'} Order: ${correctOrder ? 'PASS' : 'FAIL'}`);

    return correctOrder;
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleSagaTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🎭 SAGA PATTERN TESTING');
  console.log('='.repeat(50));

  const tester = new SagaTestHelper();

  // Test successful saga
  await tester.testSuccessfulSaga();

  // Test compensation
  await tester.testSagaCompensation();

  // Test compensation order
  await tester.testCompensationOrder();
}

// Run example
exampleSagaTesting();

/**
 * EXERCISE:
 * 1. Test successful saga completion
 * 2. Test compensation on failure
 * 3. Verify compensation order
 * 4. Test idempotent steps
 * 5. Test timeout handling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between orchestration and choreography sagas?
 * A1: Orchestration: Central coordinator controls flow.
 *     Choreography: Services react to events, no central control.
 *
 * Q2: How do you test saga idempotency?
 * A2: Execute same saga twice with same ID, verify no duplicate
 *     side effects, verify compensation is idempotent too.
 */

/**
 * LEARNING:
 * - Test both success and failure paths
 * - Verify compensation happens in reverse order
 * - Test idempotency of steps and compensations
 * - Test timeout and retry scenarios
 *
 * ONE LINER:
 * "Sagas: When things go wrong, make them right."
 */

export { SagaOrchestrator, SagaTestHelper, createMockStep };
