/**
 * Lab 1293: Monitoring Autonomous AI Agents
 *
 * CONCEPT:
 * Monitoring autonomous agents is critical for observability, debugging,
 * and ensuring agents behave as expected. Track actions, resource usage,
 * errors, and progress toward goals.
 *
 * BULLET POINTS:
 * - Action logging: Record every agent decision and action
 * - Resource tracking: Monitor API calls, tokens, time
 * - Error detection: Identify and alert on failures
 * - Progress metrics: Track goal completion
 * - Dashboards: Visualize agent behavior
 *
 * EXAMPLES:
 * - Dashboard showing agent test generation progress
 * - Alerts when agent exceeds resource limits
 * - Logs for debugging agent decisions
 */

// ============================================
// 1. Monitoring Types
// ============================================

interface AgentMetrics {
  agentId: string;
  startTime: Date;
  endTime?: Date;
  status: 'running' | 'completed' | 'failed' | 'paused';
  iterations: number;
  actions: ActionMetric[];
  resources: ResourceMetrics;
  errors: ErrorMetric[];
  progress: ProgressMetric;
}

interface ActionMetric {
  timestamp: Date;
  iteration: number;
  action: string;
  input: any;
  output: any;
  duration: number;
  success: boolean;
}

interface ResourceMetrics {
  apiCalls: number;
  tokensUsed: number;
  totalDuration: number;
  peakMemoryMB: number;
  estimatedCost: number;
}

interface ErrorMetric {
  timestamp: Date;
  iteration: number;
  error: string;
  stack?: string;
  recovered: boolean;
}

interface ProgressMetric {
  goal: string;
  completionPercentage: number;
  milestonesReached: string[];
  currentPhase: string;
}

// ============================================
// 2. Agent Monitor
// ============================================

class AgentMonitor {
  private metrics: AgentMetrics;
  private listeners: MonitorListener[] = [];
  private alertThresholds: AlertThresholds;

  constructor(agentId: string, goal: string, thresholds?: Partial<AlertThresholds>) {
    this.metrics = {
      agentId,
      startTime: new Date(),
      status: 'running',
      iterations: 0,
      actions: [],
      resources: {
        apiCalls: 0,
        tokensUsed: 0,
        totalDuration: 0,
        peakMemoryMB: 0,
        estimatedCost: 0,
      },
      errors: [],
      progress: {
        goal,
        completionPercentage: 0,
        milestonesReached: [],
        currentPhase: 'initializing',
      },
    };

    this.alertThresholds = {
      maxApiCalls: 500,
      maxTokens: 100000,
      maxDurationMs: 30 * 60 * 1000,
      maxErrors: 10,
      maxConsecutiveErrors: 3,
      ...thresholds,
    };
  }

  // Record an action
  recordAction(action: Omit<ActionMetric, 'timestamp'>): void {
    const metric: ActionMetric = {
      ...action,
      timestamp: new Date(),
    };

    this.metrics.actions.push(metric);
    this.metrics.iterations = action.iteration;
    this.metrics.resources.apiCalls++;
    this.metrics.resources.totalDuration += action.duration;

    // Check thresholds
    this.checkThresholds();

    // Notify listeners
    this.notifyListeners('action', metric);

    console.log(`📊 [${action.iteration}] ${action.action}: ${action.success ? '✅' : '❌'} (${action.duration}ms)`);
  }

  // Record an error
  recordError(error: Omit<ErrorMetric, 'timestamp'>): void {
    const metric: ErrorMetric = {
      ...error,
      timestamp: new Date(),
    };

    this.metrics.errors.push(metric);

    // Check error threshold
    if (this.metrics.errors.length >= this.alertThresholds.maxErrors) {
      this.alert('error_threshold', `Error count exceeded: ${this.metrics.errors.length}`);
    }

    // Check consecutive errors
    const recentErrors = this.metrics.errors.slice(-this.alertThresholds.maxConsecutiveErrors);
    if (recentErrors.length === this.alertThresholds.maxConsecutiveErrors &&
        recentErrors.every(e => !e.recovered)) {
      this.alert('consecutive_errors', 'Too many consecutive unrecovered errors');
    }

    this.notifyListeners('error', metric);

    console.log(`⚠️ Error at iteration ${error.iteration}: ${error.error}`);
  }

  // Update progress
  updateProgress(update: Partial<ProgressMetric>): void {
    this.metrics.progress = { ...this.metrics.progress, ...update };

    this.notifyListeners('progress', this.metrics.progress);

    console.log(`📈 Progress: ${this.metrics.progress.completionPercentage}% - ${this.metrics.progress.currentPhase}`);
  }

  // Update resource usage
  updateResources(update: Partial<ResourceMetrics>): void {
    this.metrics.resources = { ...this.metrics.resources, ...update };

    // Check resource thresholds
    if (this.metrics.resources.apiCalls >= this.alertThresholds.maxApiCalls) {
      this.alert('api_limit', `API call limit reached: ${this.metrics.resources.apiCalls}`);
    }

    if (this.metrics.resources.tokensUsed >= this.alertThresholds.maxTokens) {
      this.alert('token_limit', `Token limit reached: ${this.metrics.resources.tokensUsed}`);
    }
  }

  // Check all thresholds
  private checkThresholds(): void {
    const elapsed = Date.now() - this.metrics.startTime.getTime();

    if (elapsed >= this.alertThresholds.maxDurationMs) {
      this.alert('time_limit', `Duration limit reached: ${elapsed}ms`);
    }
  }

  // Send alert
  private alert(type: string, message: string): void {
    console.log(`🚨 ALERT [${type}]: ${message}`);
    this.notifyListeners('alert', { type, message, timestamp: new Date() });
  }

  // Add listener
  addListener(listener: MonitorListener): void {
    this.listeners.push(listener);
  }

  // Notify listeners
  private notifyListeners(event: string, data: any): void {
    this.listeners.forEach(listener => {
      try {
        listener(event, data, this.metrics);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }

  // Complete monitoring
  complete(status: 'completed' | 'failed'): void {
    this.metrics.status = status;
    this.metrics.endTime = new Date();

    this.notifyListeners('complete', this.metrics);
    this.printSummary();
  }

  // Get current metrics
  getMetrics(): AgentMetrics {
    return { ...this.metrics };
  }

  // Print summary
  printSummary(): void {
    const duration = (this.metrics.endTime?.getTime() || Date.now()) - this.metrics.startTime.getTime();

    console.log('\n' + '='.repeat(50));
    console.log('📊 AGENT MONITORING SUMMARY');
    console.log('='.repeat(50));
    console.log(`Agent ID: ${this.metrics.agentId}`);
    console.log(`Status: ${this.metrics.status}`);
    console.log(`Duration: ${(duration / 1000).toFixed(1)}s`);
    console.log(`Iterations: ${this.metrics.iterations}`);
    console.log(`Actions: ${this.metrics.actions.length}`);
    console.log(`  - Successful: ${this.metrics.actions.filter(a => a.success).length}`);
    console.log(`  - Failed: ${this.metrics.actions.filter(a => !a.success).length}`);
    console.log(`Errors: ${this.metrics.errors.length}`);
    console.log(`  - Recovered: ${this.metrics.errors.filter(e => e.recovered).length}`);
    console.log(`Resources:`);
    console.log(`  - API Calls: ${this.metrics.resources.apiCalls}`);
    console.log(`  - Tokens: ${this.metrics.resources.tokensUsed}`);
    console.log(`Progress: ${this.metrics.progress.completionPercentage}%`);
    console.log('='.repeat(50));
  }
}

type MonitorListener = (event: string, data: any, metrics: AgentMetrics) => void;

interface AlertThresholds {
  maxApiCalls: number;
  maxTokens: number;
  maxDurationMs: number;
  maxErrors: number;
  maxConsecutiveErrors: number;
}

// ============================================
// 3. Dashboard Reporter
// ============================================

class DashboardReporter {
  private monitor: AgentMonitor;

  constructor(monitor: AgentMonitor) {
    this.monitor = monitor;

    // Subscribe to events
    monitor.addListener((event, data, metrics) => {
      this.handleEvent(event, data, metrics);
    });
  }

  private handleEvent(event: string, data: any, metrics: AgentMetrics): void {
    switch (event) {
      case 'action':
        this.updateActionChart(data);
        break;
      case 'error':
        this.updateErrorLog(data);
        break;
      case 'progress':
        this.updateProgressBar(data);
        break;
      case 'alert':
        this.showAlert(data);
        break;
      case 'complete':
        this.showFinalReport(metrics);
        break;
    }
  }

  private updateActionChart(action: ActionMetric): void {
    // In real implementation, update dashboard chart
    console.log(`📈 Dashboard: Action ${action.action} recorded`);
  }

  private updateErrorLog(error: ErrorMetric): void {
    console.log(`📋 Dashboard: Error logged`);
  }

  private updateProgressBar(progress: ProgressMetric): void {
    const bar = '█'.repeat(Math.floor(progress.completionPercentage / 5)) +
                '░'.repeat(20 - Math.floor(progress.completionPercentage / 5));
    console.log(`📊 [${bar}] ${progress.completionPercentage}%`);
  }

  private showAlert(alert: { type: string; message: string }): void {
    console.log(`🔔 Dashboard Alert: ${alert.message}`);
  }

  private showFinalReport(metrics: AgentMetrics): void {
    console.log('📊 Dashboard: Final report generated');
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleMonitoring() {
  const monitor = new AgentMonitor('agent-001', 'Generate 10 tests for login feature');
  const dashboard = new DashboardReporter(monitor);

  // Simulate agent actions
  for (let i = 1; i <= 5; i++) {
    monitor.recordAction({
      iteration: i,
      action: 'generate_test',
      input: { scenario: `test-${i}` },
      output: { success: true },
      duration: Math.random() * 1000,
      success: Math.random() > 0.2,
    });

    monitor.updateProgress({
      completionPercentage: i * 20,
      currentPhase: `Generating test ${i}`,
    });

    await new Promise(r => setTimeout(r, 100));
  }

  monitor.complete('completed');
}

/**
 * EXERCISE:
 * 1. Create a web-based monitoring dashboard
 * 2. Add Prometheus/Grafana integration
 * 3. Implement log aggregation with ELK stack
 * 4. Create custom alert channels (Slack, email)
 * 5. Add cost tracking and budgeting
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What metrics are most important for AI agents?
 * A1: Action success rate, resource consumption (API calls,
 *     tokens), error rate, progress toward goal, and
 *     time per iteration.
 *
 * Q2: How do you detect agent misbehavior?
 * A2: Monitor for repeated actions, excessive resource use,
 *     lack of progress, unusual patterns, and threshold
 *     violations. Set up alerts for anomalies.
 */

/**
 * LEARNING:
 * - Monitoring provides visibility into agent behavior
 * - Thresholds prevent runaway resource usage
 * - Real-time alerts enable quick intervention
 * - Metrics help optimize agent performance
 *
 * ONE LINER:
 * "Monitor your agents: What you can't see, you can't fix."
 */

export { AgentMonitor, DashboardReporter };
