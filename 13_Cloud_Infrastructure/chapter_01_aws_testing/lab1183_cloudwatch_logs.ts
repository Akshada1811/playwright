/**
 * Lab 1183: CloudWatch Logs for Test Automation
 *
 * CONCEPT:
 * Amazon CloudWatch Logs enables centralized logging for test automation.
 * It's essential for debugging test failures, monitoring test execution,
 * and analyzing test patterns across distributed test runs.
 *
 * BULLET POINTS:
 * - Log groups and streams
 * - Structured logging
 * - Log queries with Insights
 * - Metrics from logs
 * - Alerting on test failures
 *
 * EXAMPLES:
 * - Centralized test logging
 * - Test failure analysis
 * - Performance monitoring
 */

// ============================================
// 1. CloudWatch Logs Configuration
// ============================================

/*
AWS SDK Installation:
npm install @aws-sdk/client-cloudwatch-logs
*/

interface CloudWatchConfig {
  region: string;
  logGroupName: string;
  logStreamPrefix: string;
}

const DEFAULT_CW_CONFIG: CloudWatchConfig = {
  region: 'us-east-1',
  logGroupName: '/test-automation/playwright',
  logStreamPrefix: 'test-run-',
};

// ============================================
// 2. CloudWatch Logger
// ============================================

interface LogEvent {
  timestamp: number;
  message: string;
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
  testName?: string;
  metadata?: Record<string, any>;
}

class CloudWatchLogger {
  private config: CloudWatchConfig;
  private logStreamName: string;
  private buffer: LogEvent[] = [];
  private sequenceToken?: string;

  constructor(config: CloudWatchConfig = DEFAULT_CW_CONFIG) {
    this.config = config;
    this.logStreamName = `${config.logStreamPrefix}${Date.now()}`;
  }

  // Initialize log stream
  async initialize(): Promise<void> {
    console.log(`📋 Creating log stream: ${this.logStreamName}`);

    // Mock implementation
    /*
    const command = new CreateLogStreamCommand({
      logGroupName: this.config.logGroupName,
      logStreamName: this.logStreamName,
    });
    await cwClient.send(command);
    */

    console.log(`   ✅ Log stream created`);
  }

  // Log message
  log(level: LogEvent['level'], message: string, metadata?: Record<string, any>): void {
    const event: LogEvent = {
      timestamp: Date.now(),
      message,
      level,
      metadata,
    };

    this.buffer.push(event);

    // Console output for debugging
    const prefix = { DEBUG: '🔍', INFO: 'ℹ️', WARN: '⚠️', ERROR: '❌' }[level];
    console.log(`${prefix} [${level}] ${message}`);
  }

  // Convenience methods
  debug(message: string, metadata?: Record<string, any>): void {
    this.log('DEBUG', message, metadata);
  }

  info(message: string, metadata?: Record<string, any>): void {
    this.log('INFO', message, metadata);
  }

  warn(message: string, metadata?: Record<string, any>): void {
    this.log('WARN', message, metadata);
  }

  error(message: string, metadata?: Record<string, any>): void {
    this.log('ERROR', message, metadata);
  }

  // Flush buffer to CloudWatch
  async flush(): Promise<void> {
    if (this.buffer.length === 0) return;

    console.log(`📤 Flushing ${this.buffer.length} log events to CloudWatch`);

    // Format events for CloudWatch
    const logEvents = this.buffer.map(event => ({
      timestamp: event.timestamp,
      message: JSON.stringify({
        level: event.level,
        message: event.message,
        ...event.metadata,
      }),
    }));

    // Mock implementation
    /*
    const command = new PutLogEventsCommand({
      logGroupName: this.config.logGroupName,
      logStreamName: this.logStreamName,
      logEvents,
      sequenceToken: this.sequenceToken,
    });
    const response = await cwClient.send(command);
    this.sequenceToken = response.nextSequenceToken;
    */

    this.buffer = [];
    console.log(`   ✅ Logs flushed`);
  }
}

// ============================================
// 3. Test Logger
// ============================================

class TestLogger {
  private cwLogger: CloudWatchLogger;
  private currentTest?: string;

  constructor(config?: CloudWatchConfig) {
    this.cwLogger = new CloudWatchLogger(config);
  }

  async initialize(): Promise<void> {
    await this.cwLogger.initialize();
  }

  // Start test
  startTest(testName: string): void {
    this.currentTest = testName;
    this.cwLogger.info(`Test started: ${testName}`, { testName, event: 'test_start' });
  }

  // End test
  endTest(status: 'passed' | 'failed' | 'skipped', duration: number, error?: string): void {
    const metadata = {
      testName: this.currentTest,
      event: 'test_end',
      status,
      duration,
      ...(error && { error }),
    };

    if (status === 'failed') {
      this.cwLogger.error(`Test failed: ${this.currentTest}`, metadata);
    } else {
      this.cwLogger.info(`Test ${status}: ${this.currentTest}`, metadata);
    }

    this.currentTest = undefined;
  }

  // Log step
  step(description: string): void {
    this.cwLogger.debug(`Step: ${description}`, {
      testName: this.currentTest,
      event: 'step',
    });
  }

  // Log assertion
  assertion(description: string, passed: boolean): void {
    const level = passed ? 'DEBUG' : 'ERROR';
    this.cwLogger.log(level, `Assertion: ${description} - ${passed ? 'PASSED' : 'FAILED'}`, {
      testName: this.currentTest,
      event: 'assertion',
      passed,
    });
  }

  // Flush logs
  async flush(): Promise<void> {
    await this.cwLogger.flush();
  }
}

// ============================================
// 4. CloudWatch Insights Queries
// ============================================

const CLOUDWATCH_INSIGHTS_QUERIES = {
  // Failed tests in last hour
  failedTests: `
    fields @timestamp, @message
    | filter level = "ERROR" and event = "test_end"
    | sort @timestamp desc
    | limit 100
  `,

  // Test duration statistics
  testDurations: `
    fields testName, duration
    | filter event = "test_end"
    | stats avg(duration) as avgDuration,
            max(duration) as maxDuration,
            count(*) as runCount
      by testName
    | sort avgDuration desc
  `,

  // Error patterns
  errorPatterns: `
    fields @timestamp, error, testName
    | filter level = "ERROR"
    | stats count(*) as errorCount by error
    | sort errorCount desc
    | limit 20
  `,

  // Test pass rate
  passRate: `
    fields testName, status
    | filter event = "test_end"
    | stats count(*) as total,
            sum(case when status = "passed" then 1 else 0 end) as passed
      by testName
    | display testName, passed, total, (passed * 100.0 / total) as passRate
    | sort passRate asc
  `,
};

// ============================================
// 5. CloudWatch Metrics
// ============================================

interface TestMetric {
  name: string;
  value: number;
  unit: 'Count' | 'Milliseconds' | 'Percent';
  dimensions?: Record<string, string>;
}

class TestMetricsPublisher {
  private namespace: string = 'TestAutomation';

  // Publish metric
  async publishMetric(metric: TestMetric): Promise<void> {
    console.log(`📊 Publishing metric: ${metric.name} = ${metric.value} ${metric.unit}`);

    // Mock implementation
    /*
    const command = new PutMetricDataCommand({
      Namespace: this.namespace,
      MetricData: [{
        MetricName: metric.name,
        Value: metric.value,
        Unit: metric.unit,
        Dimensions: Object.entries(metric.dimensions || {}).map(([Name, Value]) => ({
          Name,
          Value,
        })),
      }],
    });
    await cwClient.send(command);
    */
  }

  // Publish test run metrics
  async publishTestRunMetrics(results: {
    total: number;
    passed: number;
    failed: number;
    duration: number;
  }): Promise<void> {
    await this.publishMetric({ name: 'TestsTotal', value: results.total, unit: 'Count' });
    await this.publishMetric({ name: 'TestsPassed', value: results.passed, unit: 'Count' });
    await this.publishMetric({ name: 'TestsFailed', value: results.failed, unit: 'Count' });
    await this.publishMetric({ name: 'TestDuration', value: results.duration, unit: 'Milliseconds' });
    await this.publishMetric({
      name: 'PassRate',
      value: (results.passed / results.total) * 100,
      unit: 'Percent',
    });
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleCloudWatchLogs(): void {
  console.log('='.repeat(50));
  console.log('📋 CLOUDWATCH LOGS FOR TESTING');
  console.log('='.repeat(50));

  // Test logging
  console.log('\n1️⃣ Test Logging:\n');
  const logger = new TestLogger();
  logger.startTest('Login Test');
  logger.step('Navigate to login page');
  logger.step('Enter credentials');
  logger.assertion('Login button visible', true);
  logger.endTest('passed', 1500);

  // Insights queries
  console.log('\n2️⃣ CloudWatch Insights Queries:\n');
  console.log('   Failed Tests Query:');
  console.log('   ' + CLOUDWATCH_INSIGHTS_QUERIES.failedTests.trim().split('\n')[0]);
  console.log('\n   Pass Rate Query:');
  console.log('   ' + CLOUDWATCH_INSIGHTS_QUERIES.passRate.trim().split('\n')[0]);

  // Metrics
  console.log('\n3️⃣ Test Metrics:\n');
  const metrics = new TestMetricsPublisher();
  metrics.publishTestRunMetrics({
    total: 100,
    passed: 95,
    failed: 5,
    duration: 300000,
  });
}

// Run example
exampleCloudWatchLogs();

/**
 * EXERCISE:
 * 1. Set up CloudWatch log group
 * 2. Implement test logger
 * 3. Create Insights queries for analysis
 * 4. Set up CloudWatch alarms for failures
 * 5. Create dashboard for test metrics
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle high-volume logging?
 * A1: Buffer logs and batch send. Use async logging.
 *     Consider log sampling for verbose tests.
 *
 * Q2: How do you set up alerts for test failures?
 * A2: Create metric filter for ERROR logs, then create
 *     CloudWatch alarm on that metric with SNS notification.
 */

/**
 * LEARNING:
 * - CloudWatch provides centralized test logging
 * - Use structured JSON logs for queryability
 * - Insights queries enable powerful analysis
 * - Metrics and alarms for proactive monitoring
 *
 * ONE LINER:
 * "CloudWatch: See everything, miss nothing."
 */

export { CloudWatchLogger, TestLogger, TestMetricsPublisher, CLOUDWATCH_INSIGHTS_QUERIES };
