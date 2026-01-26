/**
 * Lab 1320: MCP Debugging for Test Automation
 *
 * CONCEPT:
 * Debugging MCP servers and clients requires specialized tools
 * to trace messages, inspect state, and diagnose issues in
 * AI-driven test automation workflows.
 *
 * BULLET POINTS:
 * - Message tracing and logging
 * - Request/response inspection
 * - Performance profiling
 * - Error diagnosis
 * - State inspection
 *
 * EXAMPLES:
 * - Debug tool execution failures
 * - Trace message flow
 * - Profile performance bottlenecks
 */

// ============================================
// 1. Debug Types
// ============================================

interface DebugMessage {
  id: string;
  timestamp: Date;
  direction: 'incoming' | 'outgoing';
  type: 'request' | 'response' | 'notification';
  method?: string;
  content: any;
  duration?: number;
}

interface DebugSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  messages: DebugMessage[];
  errors: DebugError[];
  metrics: DebugMetrics;
}

interface DebugError {
  timestamp: Date;
  message: string;
  stack?: string;
  context?: Record<string, any>;
}

interface DebugMetrics {
  totalMessages: number;
  totalRequests: number;
  totalResponses: number;
  totalNotifications: number;
  averageResponseTime: number;
  errorCount: number;
}

// ============================================
// 2. Message Tracer
// ============================================

class MessageTracer {
  private messages: DebugMessage[] = [];
  private enabled = true;
  private maxMessages = 1000;
  private pendingRequests: Map<string | number, { timestamp: Date; method: string }> = new Map();

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
  }

  traceOutgoing(message: any): void {
    if (!this.enabled) return;

    const debugMessage: DebugMessage = {
      id: this.generateId(),
      timestamp: new Date(),
      direction: 'outgoing',
      type: this.getMessageType(message),
      method: message.method,
      content: this.sanitize(message),
    };

    // Track request for response timing
    if (message.id !== undefined && message.method) {
      this.pendingRequests.set(message.id, {
        timestamp: new Date(),
        method: message.method,
      });
    }

    this.addMessage(debugMessage);
    this.logMessage(debugMessage);
  }

  traceIncoming(message: any): void {
    if (!this.enabled) return;

    let duration: number | undefined;

    // Calculate response time
    if (message.id !== undefined && !message.method) {
      const pending = this.pendingRequests.get(message.id);
      if (pending) {
        duration = Date.now() - pending.timestamp.getTime();
        this.pendingRequests.delete(message.id);
      }
    }

    const debugMessage: DebugMessage = {
      id: this.generateId(),
      timestamp: new Date(),
      direction: 'incoming',
      type: this.getMessageType(message),
      method: message.method,
      content: this.sanitize(message),
      duration,
    };

    this.addMessage(debugMessage);
    this.logMessage(debugMessage);
  }

  getMessages(filter?: {
    direction?: 'incoming' | 'outgoing';
    type?: 'request' | 'response' | 'notification';
    method?: string;
    since?: Date;
  }): DebugMessage[] {
    let filtered = this.messages;

    if (filter?.direction) {
      filtered = filtered.filter(m => m.direction === filter.direction);
    }
    if (filter?.type) {
      filtered = filtered.filter(m => m.type === filter.type);
    }
    if (filter?.method) {
      filtered = filtered.filter(m => m.method === filter.method);
    }
    if (filter?.since) {
      filtered = filtered.filter(m => m.timestamp >= filter.since!);
    }

    return filtered;
  }

  clear(): void {
    this.messages = [];
    this.pendingRequests.clear();
  }

  private addMessage(message: DebugMessage): void {
    this.messages.push(message);

    if (this.messages.length > this.maxMessages) {
      this.messages = this.messages.slice(-this.maxMessages);
    }
  }

  private getMessageType(message: any): 'request' | 'response' | 'notification' {
    if (message.id !== undefined && message.method) return 'request';
    if (message.id !== undefined && !message.method) return 'response';
    return 'notification';
  }

  private sanitize(message: any): any {
    // Remove sensitive data
    const sanitized = { ...message };

    if (sanitized.params?.apiKey) {
      sanitized.params = { ...sanitized.params, apiKey: '[REDACTED]' };
    }
    if (sanitized.params?.token) {
      sanitized.params = { ...sanitized.params, token: '[REDACTED]' };
    }

    return sanitized;
  }

  private generateId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  private logMessage(message: DebugMessage): void {
    const arrow = message.direction === 'outgoing' ? '→' : '←';
    const type = message.type.toUpperCase().padEnd(12);
    const method = message.method || '-';
    const duration = message.duration ? ` (${message.duration}ms)` : '';

    console.log(`   ${arrow} ${type} ${method}${duration}`);
  }
}

// ============================================
// 3. Performance Profiler
// ============================================

class PerformanceProfiler {
  private operations: Map<string, OperationProfile[]> = new Map();

  startOperation(name: string): OperationHandle {
    const startTime = performance.now();
    const id = `${name}_${Date.now()}`;

    return {
      id,
      name,
      end: (metadata?: Record<string, any>) => {
        const duration = performance.now() - startTime;
        this.recordOperation(name, duration, metadata);
      },
    };
  }

  private recordOperation(name: string, duration: number, metadata?: Record<string, any>): void {
    const profiles = this.operations.get(name) || [];
    profiles.push({
      timestamp: new Date(),
      duration,
      metadata,
    });

    // Keep last 100 operations per type
    if (profiles.length > 100) {
      profiles.shift();
    }

    this.operations.set(name, profiles);
  }

  getStats(name: string): OperationStats | null {
    const profiles = this.operations.get(name);
    if (!profiles || profiles.length === 0) return null;

    const durations = profiles.map(p => p.duration);
    const sorted = [...durations].sort((a, b) => a - b);

    return {
      name,
      count: profiles.length,
      min: Math.min(...durations),
      max: Math.max(...durations),
      avg: durations.reduce((a, b) => a + b, 0) / durations.length,
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
    };
  }

  getAllStats(): OperationStats[] {
    const stats: OperationStats[] = [];

    for (const name of this.operations.keys()) {
      const stat = this.getStats(name);
      if (stat) stats.push(stat);
    }

    return stats.sort((a, b) => b.avg - a.avg);
  }

  clear(): void {
    this.operations.clear();
  }
}

interface OperationHandle {
  id: string;
  name: string;
  end: (metadata?: Record<string, any>) => void;
}

interface OperationProfile {
  timestamp: Date;
  duration: number;
  metadata?: Record<string, any>;
}

interface OperationStats {
  name: string;
  count: number;
  min: number;
  max: number;
  avg: number;
  p50: number;
  p95: number;
  p99: number;
}

// ============================================
// 4. State Inspector
// ============================================

class StateInspector {
  private snapshots: StateSnapshot[] = [];
  private maxSnapshots = 50;

  captureSnapshot(name: string, state: Record<string, any>): void {
    const snapshot: StateSnapshot = {
      id: `snap_${Date.now()}`,
      name,
      timestamp: new Date(),
      state: this.deepClone(state),
    };

    this.snapshots.push(snapshot);

    if (this.snapshots.length > this.maxSnapshots) {
      this.snapshots.shift();
    }
  }

  getSnapshot(id: string): StateSnapshot | null {
    return this.snapshots.find(s => s.id === id) || null;
  }

  getLatestSnapshot(name?: string): StateSnapshot | null {
    const filtered = name
      ? this.snapshots.filter(s => s.name === name)
      : this.snapshots;

    return filtered[filtered.length - 1] || null;
  }

  compareSnapshots(id1: string, id2: string): StateDiff | null {
    const snap1 = this.getSnapshot(id1);
    const snap2 = this.getSnapshot(id2);

    if (!snap1 || !snap2) return null;

    return {
      from: snap1,
      to: snap2,
      changes: this.diffObjects(snap1.state, snap2.state),
    };
  }

  private deepClone(obj: any): any {
    return JSON.parse(JSON.stringify(obj));
  }

  private diffObjects(obj1: any, obj2: any, path = ''): Change[] {
    const changes: Change[] = [];

    const keys = new Set([...Object.keys(obj1 || {}), ...Object.keys(obj2 || {})]);

    for (const key of keys) {
      const fullPath = path ? `${path}.${key}` : key;
      const val1 = obj1?.[key];
      const val2 = obj2?.[key];

      if (val1 === undefined && val2 !== undefined) {
        changes.push({ type: 'added', path: fullPath, value: val2 });
      } else if (val1 !== undefined && val2 === undefined) {
        changes.push({ type: 'removed', path: fullPath, value: val1 });
      } else if (typeof val1 === 'object' && typeof val2 === 'object') {
        changes.push(...this.diffObjects(val1, val2, fullPath));
      } else if (val1 !== val2) {
        changes.push({ type: 'changed', path: fullPath, oldValue: val1, newValue: val2 });
      }
    }

    return changes;
  }
}

interface StateSnapshot {
  id: string;
  name: string;
  timestamp: Date;
  state: Record<string, any>;
}

interface StateDiff {
  from: StateSnapshot;
  to: StateSnapshot;
  changes: Change[];
}

interface Change {
  type: 'added' | 'removed' | 'changed';
  path: string;
  value?: any;
  oldValue?: any;
  newValue?: any;
}

// ============================================
// 5. Debug Session Manager
// ============================================

class DebugSessionManager {
  private tracer: MessageTracer;
  private profiler: PerformanceProfiler;
  private inspector: StateInspector;
  private currentSession: DebugSession | null = null;
  private sessions: DebugSession[] = [];

  constructor() {
    this.tracer = new MessageTracer();
    this.profiler = new PerformanceProfiler();
    this.inspector = new StateInspector();
  }

  startSession(): string {
    const session: DebugSession = {
      id: `session_${Date.now()}`,
      startTime: new Date(),
      messages: [],
      errors: [],
      metrics: {
        totalMessages: 0,
        totalRequests: 0,
        totalResponses: 0,
        totalNotifications: 0,
        averageResponseTime: 0,
        errorCount: 0,
      },
    };

    this.currentSession = session;
    this.tracer.clear();
    this.profiler.clear();

    console.log(`   Started debug session: ${session.id}`);
    return session.id;
  }

  endSession(): DebugSession | null {
    if (!this.currentSession) return null;

    this.currentSession.endTime = new Date();
    this.currentSession.messages = this.tracer.getMessages();

    // Calculate metrics
    const messages = this.currentSession.messages;
    this.currentSession.metrics = {
      totalMessages: messages.length,
      totalRequests: messages.filter(m => m.type === 'request').length,
      totalResponses: messages.filter(m => m.type === 'response').length,
      totalNotifications: messages.filter(m => m.type === 'notification').length,
      averageResponseTime: this.calculateAverageResponseTime(messages),
      errorCount: this.currentSession.errors.length,
    };

    this.sessions.push(this.currentSession);
    const session = this.currentSession;
    this.currentSession = null;

    console.log(`   Ended debug session: ${session.id}`);
    return session;
  }

  logError(error: Error, context?: Record<string, any>): void {
    if (!this.currentSession) return;

    this.currentSession.errors.push({
      timestamp: new Date(),
      message: error.message,
      stack: error.stack,
      context,
    });
  }

  getTracer(): MessageTracer {
    return this.tracer;
  }

  getProfiler(): PerformanceProfiler {
    return this.profiler;
  }

  getInspector(): StateInspector {
    return this.inspector;
  }

  private calculateAverageResponseTime(messages: DebugMessage[]): number {
    const responses = messages.filter(m => m.type === 'response' && m.duration);
    if (responses.length === 0) return 0;

    const total = responses.reduce((sum, m) => sum + (m.duration || 0), 0);
    return total / responses.length;
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleMCPDebugging() {
  console.log('='.repeat(50));
  console.log('🔍 MCP DEBUGGING');
  console.log('='.repeat(50));

  const debugManager = new DebugSessionManager();

  // Start session
  console.log('\n1️⃣ Start Debug Session:');
  debugManager.startSession();

  // Trace messages
  console.log('\n2️⃣ Trace Messages:');
  const tracer = debugManager.getTracer();

  tracer.traceOutgoing({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  await new Promise(r => setTimeout(r, 50));
  tracer.traceIncoming({ jsonrpc: '2.0', id: 1, result: { tools: [] } });

  tracer.traceOutgoing({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'run_test' } });
  await new Promise(r => setTimeout(r, 100));
  tracer.traceIncoming({ jsonrpc: '2.0', id: 2, result: { content: [] } });

  // Profile operations
  console.log('\n3️⃣ Profile Operations:');
  const profiler = debugManager.getProfiler();

  for (let i = 0; i < 10; i++) {
    const op = profiler.startOperation('tool_execution');
    await new Promise(r => setTimeout(r, Math.random() * 100));
    op.end({ toolName: 'run_test' });
  }

  const stats = profiler.getStats('tool_execution');
  if (stats) {
    console.log(`   Operations: ${stats.count}`);
    console.log(`   Avg: ${stats.avg.toFixed(2)}ms`);
    console.log(`   P95: ${stats.p95.toFixed(2)}ms`);
  }

  // Inspect state
  console.log('\n4️⃣ Inspect State:');
  const inspector = debugManager.getInspector();

  inspector.captureSnapshot('before', { tools: ['run_test'], connected: true });
  inspector.captureSnapshot('after', { tools: ['run_test', 'get_results'], connected: true });

  const snap1 = inspector.getLatestSnapshot('before');
  const snap2 = inspector.getLatestSnapshot('after');

  if (snap1 && snap2) {
    const diff = inspector.compareSnapshots(snap1.id, snap2.id);
    if (diff) {
      console.log(`   Changes: ${diff.changes.length}`);
      diff.changes.forEach(c => console.log(`   - ${c.type}: ${c.path}`));
    }
  }

  // End session
  console.log('\n5️⃣ End Session:');
  const session = debugManager.endSession();

  if (session) {
    console.log(`   Total messages: ${session.metrics.totalMessages}`);
    console.log(`   Avg response time: ${session.metrics.averageResponseTime.toFixed(2)}ms`);
    console.log(`   Errors: ${session.metrics.errorCount}`);
  }
}

/**
 * EXERCISE:
 * 1. Add message replay functionality
 * 2. Implement breakpoints
 * 3. Create debug visualization
 * 4. Add remote debugging support
 * 5. Implement debug export/import
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you debug production issues?
 * A1: Use structured logging, implement tracing,
 *     capture error context, and use sampling
 *     for high-volume systems.
 *
 * Q2: How do you minimize debug overhead?
 * A2: Use conditional logging, implement sampling,
 *     buffer messages, and disable in production
 *     unless needed.
 */

/**
 * LEARNING:
 * - Message tracing reveals communication issues
 * - Profiling identifies bottlenecks
 * - State inspection tracks changes
 * - Sessions organize debug data
 *
 * ONE LINER:
 * "MCP debugging: Finding the needle in the AI haystack."
 */

export { DebugSessionManager, MessageTracer, PerformanceProfiler, StateInspector };
