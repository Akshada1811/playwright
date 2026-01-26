/**
 * Lab 1262: AWS Step Functions Testing
 *
 * CONCEPT:
 * AWS Step Functions orchestrate serverless workflows. Testing
 * includes state machine definition, state transitions, error
 * handling, and integration with other services.
 *
 * BULLET POINTS:
 * - State machine definition testing
 * - State transition testing
 * - Error handling and retry logic
 * - Parallel execution testing
 * - Wait state and timeout testing
 *
 * EXAMPLES:
 * - Order processing workflow
 * - Data pipeline orchestration
 * - Human approval workflows
 */

// ============================================
// 1. Step Function State Types
// ============================================

type StateType = 'Task' | 'Pass' | 'Choice' | 'Wait' | 'Succeed' | 'Fail' | 'Parallel';

interface StateDefinition {
  Type: StateType;
  Next?: string;
  End?: boolean;
  Result?: any;
  Choices?: { Variable: string; StringEquals?: string; Next: string }[];
  Catch?: { ErrorEquals: string[]; Next: string }[];
  Retry?: { ErrorEquals: string[]; MaxAttempts: number }[];
}

interface StateMachineDefinition {
  StartAt: string;
  States: Record<string, StateDefinition>;
}

// ============================================
// 2. Step Function Simulator
// ============================================

class StepFunctionSimulator {
  private definition: StateMachineDefinition;
  private executionHistory: { state: string; input: any; output: any; timestamp: Date }[] = [];

  constructor(definition: StateMachineDefinition) {
    this.definition = definition;
  }

  // Execute state machine
  async execute(input: any): Promise<{ output: any; history: typeof this.executionHistory }> {
    this.executionHistory = [];
    let currentState = this.definition.StartAt;
    let currentInput = input;

    console.log(`\n🚀 Starting execution at: ${currentState}`);

    while (currentState) {
      const state = this.definition.States[currentState];
      if (!state) throw new Error(`State not found: ${currentState}`);

      console.log(`   ▶️ ${currentState} (${state.Type})`);

      const output = await this.executeState(currentState, state, currentInput);

      this.executionHistory.push({
        state: currentState,
        input: currentInput,
        output,
        timestamp: new Date(),
      });

      if (state.End || state.Type === 'Succeed' || state.Type === 'Fail') {
        console.log(`   🏁 Execution ended at: ${currentState}`);
        return { output, history: this.executionHistory };
      }

      // Determine next state
      if (state.Type === 'Choice') {
        currentState = this.evaluateChoice(state, currentInput) || '';
      } else {
        currentState = state.Next || '';
      }
      currentInput = output;
    }

    return { output: currentInput, history: this.executionHistory };
  }

  // Execute single state
  private async executeState(name: string, state: StateDefinition, input: any): Promise<any> {
    switch (state.Type) {
      case 'Task':
        return this.executeTask(name, input);
      case 'Pass':
        return state.Result || input;
      case 'Choice':
        return input;
      case 'Wait':
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate wait
        return input;
      case 'Succeed':
        return input;
      case 'Fail':
        throw new Error('State machine failed');
      case 'Parallel':
        return input;
      default:
        return input;
    }
  }

  // Execute task (mock)
  private async executeTask(taskName: string, input: any): Promise<any> {
    // Simulate task execution
    return { ...input, processedBy: taskName, timestamp: new Date().toISOString() };
  }

  // Evaluate choice state
  private evaluateChoice(state: StateDefinition, input: any): string | undefined {
    for (const choice of state.Choices || []) {
      const value = this.getValueByPath(input, choice.Variable);
      if (choice.StringEquals && value === choice.StringEquals) {
        return choice.Next;
      }
    }
    return undefined;
  }

  // Get value by JSON path
  private getValueByPath(obj: any, path: string): any {
    const parts = path.replace('$.', '').split('.');
    return parts.reduce((o, p) => o?.[p], obj);
  }

  // Get execution history
  getHistory() {
    return [...this.executionHistory];
  }
}

// ============================================
// 3. Sample State Machine
// ============================================

const ORDER_PROCESSING_STATE_MACHINE: StateMachineDefinition = {
  StartAt: 'ValidateOrder',
  States: {
    ValidateOrder: {
      Type: 'Task',
      Next: 'CheckInventory',
    },
    CheckInventory: {
      Type: 'Choice',
      Choices: [
        { Variable: '$.inventoryStatus', StringEquals: 'available', Next: 'ProcessPayment' },
        { Variable: '$.inventoryStatus', StringEquals: 'unavailable', Next: 'OrderFailed' },
      ],
    },
    ProcessPayment: {
      Type: 'Task',
      Next: 'ShipOrder',
      Catch: [{ ErrorEquals: ['PaymentError'], Next: 'OrderFailed' }],
    },
    ShipOrder: {
      Type: 'Task',
      Next: 'OrderComplete',
    },
    OrderComplete: {
      Type: 'Succeed',
    },
    OrderFailed: {
      Type: 'Fail',
    },
  },
};

// ============================================
// 4. Step Function Test Helper
// ============================================

class StepFunctionTestHelper {
  // Test state machine execution
  async testExecution(
    definition: StateMachineDefinition,
    input: any,
    expectedEndState: string
  ): Promise<{ passed: boolean; actualEndState: string }> {
    const simulator = new StepFunctionSimulator(definition);

    try {
      const result = await simulator.execute(input);
      const lastState = result.history[result.history.length - 1]?.state || '';

      return {
        passed: lastState === expectedEndState,
        actualEndState: lastState,
      };
    } catch {
      return { passed: expectedEndState === 'OrderFailed', actualEndState: 'Error' };
    }
  }

  // Verify state transition
  verifyTransition(
    history: { state: string }[],
    from: string,
    to: string
  ): boolean {
    for (let i = 0; i < history.length - 1; i++) {
      if (history[i].state === from && history[i + 1].state === to) {
        return true;
      }
    }
    return false;
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleStepFunctionsTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('📋 STEP FUNCTIONS TESTING');
  console.log('='.repeat(50));

  const simulator = new StepFunctionSimulator(ORDER_PROCESSING_STATE_MACHINE);
  const tester = new StepFunctionTestHelper();

  // Test successful order
  console.log('\n1️⃣ Testing Successful Order:');
  const successResult = await tester.testExecution(
    ORDER_PROCESSING_STATE_MACHINE,
    { orderId: 'ORD-001', inventoryStatus: 'available' },
    'OrderComplete'
  );
  console.log(`   ${successResult.passed ? '✅' : '❌'} Ended at: ${successResult.actualEndState}`);

  // Test failed order
  console.log('\n2️⃣ Testing Failed Order:');
  const failResult = await tester.testExecution(
    ORDER_PROCESSING_STATE_MACHINE,
    { orderId: 'ORD-002', inventoryStatus: 'unavailable' },
    'OrderFailed'
  );
  console.log(`   ${failResult.passed ? '✅' : '❌'} Ended at: ${failResult.actualEndState}`);
}

// Run example
exampleStepFunctionsTesting();

/**
 * EXERCISE:
 * 1. Test state machine definition
 * 2. Test state transitions
 * 3. Test error handling and retries
 * 4. Test parallel execution
 * 5. Test wait states
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test Step Functions locally?
 * A1: Use AWS Step Functions Local (Docker) or stepfunctions-local
 *     npm package. Test with different inputs and verify transitions.
 *
 * Q2: How do you test error handling in Step Functions?
 * A2: Configure Catch blocks, simulate errors in tasks, verify
 *     state machine transitions to error handling states.
 */

/**
 * LEARNING:
 * - Test all state types and transitions
 * - Verify error handling with Catch blocks
 * - Test retry logic configuration
 * - Test parallel and choice states
 *
 * ONE LINER:
 * "Step Functions testing: Orchestrate confidence."
 */

export { StepFunctionSimulator, StepFunctionTestHelper, ORDER_PROCESSING_STATE_MACHINE };
