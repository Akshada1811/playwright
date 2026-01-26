/**
 * Lab 1274: AI Agent Error Recovery
 *
 * CONCEPT:
 * Error recovery enables AI agents to handle failures gracefully,
 * attempt alternative approaches, and continue toward their goals
 * despite encountering problems.
 *
 * BULLET POINTS:
 * - Error classification: Understand failure types
 * - Recovery strategies: Retry, fallback, skip
 * - Self-healing: Automatically fix common issues
 * - Graceful degradation: Partial success handling
 * - Learning from errors: Improve future attempts
 *
 * EXAMPLES:
 * - Retry with exponential backoff
 * - Alternative selector strategies
 * - State recovery after crashes
 */

// ============================================
// 1. Error Types
// ============================================

interface AgentError {
  type: ErrorType;
  message: string;
  action: string;
  context: Record<string, any>;
  timestamp: Date;
  recoverable: boolean;
}

type ErrorType =
  | 'element-not-found'
  | 'timeout'
  | 'network-error'
  | 'assertion-failed'
  | 'state-invalid'
  | 'resource-unavailable'
  | 'unknown';

interface RecoveryResult {
  success: boolean;
  strategy: string;
  attempts: number;
  finalError?: AgentError;
}

// ============================================
// 2. Error Classifier
// ============================================

class ErrorClassifier {
  // Classify error by type
  classify(error: Error, context: Record<string, any>): AgentError {
    const message = error.message.toLowerCase();

    let type: ErrorType = 'unknown';
    let recoverable = true;

    if (message.includes('timeout') || message.includes('exceeded')) {
      type = 'timeout';
    } else if (message.includes('not found') || message.includes('no element')) {
      type = 'element-not-found';
    } else if (message.includes('network') || message.includes('fetch')) {
      type = 'network-error';
    } else if (message.includes('expect') || message.includes('assertion')) {
      type = 'assertion-failed';
      recoverable = false; // Assertions usually indicate real failures
    } else if (message.includes('state') || message.includes('invalid')) {
      type = 'state-invalid';
    }

    return {
      type,
      message: error.message,
      action: context.action || 'unknown',
      context,
      timestamp: new Date(),
      recoverable,
    };
  }

  // Check if error is transient (likely to succeed on retry)
  isTransient(error: AgentError): boolean {
    return ['timeout', 'network-error', 'element-not-found'].includes(error.type);
  }
}

// ============================================
// 3. Recovery Strategies
// ============================================

interface RecoveryStrategy {
  name: string;
  canHandle(error: AgentError): boolean;
  recover(error: AgentError, context: RecoveryContext): Promise<boolean>;
}

interface RecoveryContext {
  retryCount: number;
  maxRetries: number;
  page: any; // Playwright page
  originalAction: () => Promise<any>;
}

// Retry with backoff
class RetryStrategy implements RecoveryStrategy {
  name = 'retry-with-backoff';

  canHandle(error: AgentError): boolean {
    return error.recoverable && ['timeout', 'network-error'].includes(error.type);
  }

  async recover(error: AgentError, context: RecoveryContext): Promise<boolean> {
    if (context.retryCount >= context.maxRetries) {
      return false;
    }

    // Exponential backoff
    const delay = Math.min(1000 * Math.pow(2, context.retryCount), 10000);
    console.log(`   ⏳ Retrying in ${delay}ms (attempt ${context.retryCount + 1})`);

    await new Promise(r => setTimeout(r, delay));

    try {
      await context.originalAction();
      return true;
    } catch {
      return false;
    }
  }
}

// Alternative selector strategy
class AlternativeSelectorStrategy implements RecoveryStrategy {
  name = 'alternative-selector';

  private selectorAlternatives: Map<string, string[]> = new Map([
    ['#login-btn', ['button[type="submit"]', '.login-button', '[data-testid="login"]']],
    ['#username', ['input[name="username"]', '[data-testid="username"]', '.username-input']],
  ]);

  canHandle(error: AgentError): boolean {
    return error.type === 'element-not-found' && !!error.context.selector;
  }

  async recover(error: AgentError, context: RecoveryContext): Promise<boolean> {
    const originalSelector = error.context.selector;
    const alternatives = this.selectorAlternatives.get(originalSelector) || [];

    for (const altSelector of alternatives) {
      console.log(`   🔄 Trying alternative selector: ${altSelector}`);

      try {
        const element = await context.page.locator(altSelector);
        if (await element.isVisible()) {
          // Update context with working selector
          error.context.workingSelector = altSelector;
          return true;
        }
      } catch {
        continue;
      }
    }

    return false;
  }
}

// Page refresh strategy
class RefreshStrategy implements RecoveryStrategy {
  name = 'page-refresh';

  canHandle(error: AgentError): boolean {
    return error.type === 'state-invalid';
  }

  async recover(error: AgentError, context: RecoveryContext): Promise<boolean> {
    console.log(`   🔄 Refreshing page to recover state`);

    try {
      await context.page.reload();
      await context.page.waitForLoadState('networkidle');
      return true;
    } catch {
      return false;
    }
  }
}

// Wait and retry strategy
class WaitStrategy implements RecoveryStrategy {
  name = 'wait-and-retry';

  canHandle(error: AgentError): boolean {
    return error.type === 'element-not-found';
  }

  async recover(error: AgentError, context: RecoveryContext): Promise<boolean> {
    console.log(`   ⏳ Waiting for element to appear`);

    try {
      const selector = error.context.selector;
      await context.page.waitForSelector(selector, { timeout: 10000 });
      return true;
    } catch {
      return false;
    }
  }
}

// ============================================
// 4. Recovery Manager
// ============================================

class RecoveryManager {
  private strategies: RecoveryStrategy[] = [];
  private classifier = new ErrorClassifier();
  private errorHistory: AgentError[] = [];

  constructor() {
    // Register default strategies
    this.strategies = [
      new RetryStrategy(),
      new WaitStrategy(),
      new AlternativeSelectorStrategy(),
      new RefreshStrategy(),
    ];
  }

  // Attempt recovery from error
  async recover(
    error: Error,
    context: Omit<RecoveryContext, 'retryCount'>
  ): Promise<RecoveryResult> {
    const agentError = this.classifier.classify(error, context);
    this.errorHistory.push(agentError);

    console.log(`\n🔧 Attempting recovery from: ${agentError.type}`);
    console.log(`   Message: ${agentError.message}`);

    if (!agentError.recoverable) {
      console.log(`   ❌ Error is not recoverable`);
      return {
        success: false,
        strategy: 'none',
        attempts: 0,
        finalError: agentError,
      };
    }

    // Try each applicable strategy
    let attempts = 0;
    for (const strategy of this.strategies) {
      if (!strategy.canHandle(agentError)) continue;

      console.log(`   📋 Trying strategy: ${strategy.name}`);
      attempts++;

      const recoveryContext: RecoveryContext = {
        ...context,
        retryCount: attempts - 1,
      };

      const success = await strategy.recover(agentError, recoveryContext);

      if (success) {
        console.log(`   ✅ Recovery successful with: ${strategy.name}`);
        return {
          success: true,
          strategy: strategy.name,
          attempts,
        };
      }
    }

    console.log(`   ❌ All recovery strategies failed`);
    return {
      success: false,
      strategy: 'all-failed',
      attempts,
      finalError: agentError,
    };
  }

  // Add custom strategy
  addStrategy(strategy: RecoveryStrategy): void {
    this.strategies.unshift(strategy); // Add to front for priority
  }

  // Get error statistics
  getErrorStats(): ErrorStats {
    const byType = new Map<ErrorType, number>();
    let recovered = 0;

    for (const error of this.errorHistory) {
      byType.set(error.type, (byType.get(error.type) || 0) + 1);
      if (error.recoverable) recovered++;
    }

    return {
      total: this.errorHistory.length,
      recovered,
      byType: Object.fromEntries(byType),
    };
  }
}

interface ErrorStats {
  total: number;
  recovered: number;
  byType: Record<string, number>;
}

// ============================================
// 5. Self-Healing Agent
// ============================================

class SelfHealingAgent {
  private recoveryManager = new RecoveryManager();
  private page: any;

  constructor(page: any) {
    this.page = page;
  }

  // Execute action with automatic recovery
  async executeWithRecovery<T>(
    action: () => Promise<T>,
    context: Record<string, any> = {}
  ): Promise<T> {
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await action();
      } catch (error: any) {
        console.log(`\n⚠️ Action failed (attempt ${attempt}/${maxAttempts})`);

        if (attempt === maxAttempts) {
          throw error;
        }

        const result = await this.recoveryManager.recover(error, {
          maxRetries: maxAttempts - attempt,
          page: this.page,
          originalAction: action,
          ...context,
        });

        if (!result.success) {
          throw error;
        }

        // Retry the action after successful recovery
        console.log(`   🔄 Retrying action after recovery`);
      }
    }

    throw new Error('Max attempts reached');
  }

  // Click with recovery
  async click(selector: string): Promise<void> {
    await this.executeWithRecovery(
      () => this.page.locator(selector).click(),
      { action: 'click', selector }
    );
  }

  // Fill with recovery
  async fill(selector: string, value: string): Promise<void> {
    await this.executeWithRecovery(
      () => this.page.locator(selector).fill(value),
      { action: 'fill', selector, value }
    );
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleErrorRecovery() {
  console.log('='.repeat(50));
  console.log('🔧 AI AGENT ERROR RECOVERY');
  console.log('='.repeat(50));

  const classifier = new ErrorClassifier();
  const manager = new RecoveryManager();

  // Example 1: Classify errors
  console.log('\n📋 Error Classification:');

  const errors = [
    new Error('Timeout 30000ms exceeded'),
    new Error('Element not found: #login-btn'),
    new Error('Network request failed'),
    new Error('Expected "Dashboard" but got "Login"'),
  ];

  errors.forEach(err => {
    const classified = classifier.classify(err, { action: 'test' });
    console.log(`   ${err.message.substring(0, 30)}... → ${classified.type}`);
  });

  // Example 2: Recovery attempt
  console.log('\n🔧 Recovery Attempt:');

  const mockPage = {
    locator: () => ({
      click: async () => { throw new Error('Element not found'); },
      isVisible: async () => true,
    }),
    waitForSelector: async () => true,
    reload: async () => {},
    waitForLoadState: async () => {},
  };

  const result = await manager.recover(
    new Error('Element not found: #submit'),
    {
      maxRetries: 3,
      page: mockPage,
      originalAction: async () => {},
      selector: '#submit',
    }
  );

  console.log(`\n📊 Recovery Result:`);
  console.log(`   Success: ${result.success}`);
  console.log(`   Strategy: ${result.strategy}`);
  console.log(`   Attempts: ${result.attempts}`);
}

/**
 * EXERCISE:
 * 1. Implement ML-based error prediction
 * 2. Add recovery strategy learning
 * 3. Create recovery playbooks
 * 4. Implement distributed recovery
 * 5. Add recovery metrics dashboard
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you decide when to stop retrying?
 * A1: Use max attempts, total timeout, error type
 *     (some errors won't benefit from retry), and
 *     detect repeated identical failures.
 *
 * Q2: How do you prevent recovery loops?
 * A2: Track recovery history, detect cycles,
 *     implement circuit breakers, and set
 *     global recovery limits.
 */

/**
 * LEARNING:
 * - Error classification enables targeted recovery
 * - Multiple strategies increase success rate
 * - Self-healing reduces manual intervention
 * - Learning from errors improves over time
 *
 * ONE LINER:
 * "Error recovery: Fall down seven times, stand up eight."
 */

export { RecoveryManager, ErrorClassifier, SelfHealingAgent };
