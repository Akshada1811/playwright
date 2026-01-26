/**
 * Lab 1228: Log Aggregation for Test Automation
 *
 * CONCEPT:
 * Log aggregation centralizes logs from multiple sources for analysis.
 * In testing, this helps correlate test failures with application logs,
 * enabling faster debugging and root cause analysis.
 *
 * BULLET POINTS:
 * - Structured logging formats (JSON)
 * - Log shipping and collection
 * - Correlation IDs for tracing
 * - Log querying and analysis
 * - Integration with ELK/Loki/CloudWatch
 *
 * EXAMPLES:
 * - Test logs with correlation IDs
 * - Application log analysis
 * - Failure investigation queries
 */

// ============================================
// 1. Structured Log Entry
// ============================================

interface LogEntry {
  timestamp: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  correlationId?: string;
  testId?: string;
  testName?: string;
  metadata?: Record<string, any>;
  source: string;
}

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

// ============================================
// 2. Test Logger with Correlation
// ============================================

class TestLogger {
  private logs: LogEntry[] = [];
  private correlationId: string;
  private testId: string;
  private source: string;

  constructor(testId: string, testName: string) {
    this.testId = testId;
    this.correlationId = this.generateCorrelationId();
    this.source = `test:${testName}`;
  }

  private generateCorrelationId(): string {
    return `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private createEntry(level: LogLevel, message: string, metadata?: Record<string, any>): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      correlationId: this.correlationId,
      testId: this.testId,
      source: this.source,
      metadata,
    };
  }

  debug(message: string, metadata?: Record<string, any>): void {
    const entry = this.createEntry('debug', message, metadata);
    this.logs.push(entry);
    console.log(JSON.stringify(entry));
  }

  info(message: string, metadata?: Record<string, any>): void {
    const entry = this.createEntry('info', message, metadata);
    this.logs.push(entry);
    console.log(JSON.stringify(entry));
  }

  warn(message: string, metadata?: Record<string, any>): void {
    const entry = this.createEntry('warn', message, metadata);
    this.logs.push(entry);
    console.warn(JSON.stringify(entry));
  }

  error(message: string, error?: Error, metadata?: Record<string, any>): void {
    const entry = this.createEntry('error', message, {
      ...metadata,
      error: error ? { message: error.message, stack: error.stack } : undefined,
    });
    this.logs.push(entry);
    console.error(JSON.stringify(entry));
  }

  getCorrelationId(): string {
    return this.correlationId;
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }
}

// ============================================
// 3. Log Aggregator
// ============================================

interface LogQuery {
  correlationId?: string;
  testId?: string;
  level?: LogLevel;
  startTime?: Date;
  endTime?: Date;
  searchText?: string;
}

class LogAggregator {
  private logs: LogEntry[] = [];

  // Add logs
  addLogs(entries: LogEntry[]): void {
    this.logs.push(...entries);
  }

  // Query logs
  query(filter: LogQuery): LogEntry[] {
    return this.logs.filter(log => {
      if (filter.correlationId && log.correlationId !== filter.correlationId) return false;
      if (filter.testId && log.testId !== filter.testId) return false;
      if (filter.level && log.level !== filter.level) return false;
      if (filter.startTime && new Date(log.timestamp) < filter.startTime) return false;
      if (filter.endTime && new Date(log.timestamp) > filter.endTime) return false;
      if (filter.searchText && !log.message.includes(filter.searchText)) return false;
      return true;
    });
  }

  // Get logs for failed test
  getFailureLogs(correlationId: string): LogEntry[] {
    return this.query({ correlationId }).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }

  // Export for ELK/Loki
  exportNDJSON(): string {
    return this.logs.map(log => JSON.stringify(log)).join('\n');
  }

  // Get error summary
  getErrorSummary(): { message: string; count: number }[] {
    const errorCounts = new Map<string, number>();

    this.logs
      .filter(l => l.level === 'error')
      .forEach(log => {
        const count = errorCounts.get(log.message) || 0;
        errorCounts.set(log.message, count + 1);
      });

    return Array.from(errorCounts.entries())
      .map(([message, count]) => ({ message, count }))
      .sort((a, b) => b.count - a.count);
  }
}

// ============================================
// 4. Popular Log Aggregation Tools
// ============================================

interface LogTool {
  name: string;
  type: string;
  queryLanguage: string;
  useCase: string;
}

const LOG_AGGREGATION_TOOLS: LogTool[] = [
  {
    name: 'Elasticsearch + Kibana (ELK)',
    type: 'Self-hosted / Cloud',
    queryLanguage: 'KQL / Lucene',
    useCase: 'Full-text search, dashboards, alerting',
  },
  {
    name: 'Grafana Loki',
    type: 'Self-hosted / Cloud',
    queryLanguage: 'LogQL',
    useCase: 'Lightweight, label-based, Prometheus integration',
  },
  {
    name: 'AWS CloudWatch Logs',
    type: 'Cloud (AWS)',
    queryLanguage: 'CloudWatch Insights',
    useCase: 'AWS-native, integrated with Lambda/ECS',
  },
  {
    name: 'Datadog Logs',
    type: 'SaaS',
    queryLanguage: 'Datadog Query',
    useCase: 'APM integration, real-time analytics',
  },
  {
    name: 'Splunk',
    type: 'Self-hosted / Cloud',
    queryLanguage: 'SPL',
    useCase: 'Enterprise, security, compliance',
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleLogAggregation(): void {
  console.log('='.repeat(50));
  console.log('📊 LOG AGGREGATION FOR TESTING');
  console.log('='.repeat(50));

  // Logger demo
  console.log('\n1️⃣ Structured Logging:\n');
  const logger = new TestLogger('test-001', 'login_flow');
  logger.info('Starting login test');
  logger.debug('Navigating to login page', { url: '/login' });
  logger.info('Entering credentials');
  logger.error('Login failed', new Error('Invalid password'));

  // Aggregator demo
  console.log('\n2️⃣ Log Aggregation:\n');
  const aggregator = new LogAggregator();
  aggregator.addLogs(logger.getLogs());

  const errors = aggregator.query({ level: 'error' });
  console.log(`   Found ${errors.length} error(s)`);

  // Tools
  console.log('\n3️⃣ Popular Tools:\n');
  LOG_AGGREGATION_TOOLS.slice(0, 3).forEach(tool => {
    console.log(`   ${tool.name}`);
    console.log(`     Query: ${tool.queryLanguage}`);
  });
}

// Run example
exampleLogAggregation();

/**
 * EXERCISE:
 * 1. Implement structured logging in your tests
 * 2. Add correlation IDs to trace requests
 * 3. Set up log aggregation (ELK or Loki)
 * 4. Create queries for failed test analysis
 * 5. Build dashboard for test health
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use correlation IDs in test logs?
 * A1: Correlation IDs link test actions to application logs,
 *     making it easy to find all related logs when debugging.
 *
 * Q2: What's the best log format for aggregation?
 * A2: JSON (structured logging). It's searchable, filterable,
 *     and supported by all major log aggregation tools.
 */

/**
 * LEARNING:
 * - Structured JSON logs enable powerful querying
 * - Correlation IDs connect test and app logs
 * - Centralized logs speed up debugging
 * - Use appropriate retention policies
 *
 * ONE LINER:
 * "Aggregate logs, accelerate debugging."
 */

export { TestLogger, LogAggregator, LOG_AGGREGATION_TOOLS };
