/**
 * Lab 1227: Distributed Tracing for Test Automation
 *
 * CONCEPT:
 * Distributed tracing tracks requests across services. For test
 * automation, it helps identify slow steps, bottlenecks, and
 * failures in complex test scenarios.
 *
 * BULLET POINTS:
 * - Trace, Span, Context concepts
 * - OpenTelemetry integration
 * - Jaeger/Zipkin visualization
 * - Correlating tests with backend traces
 * - Performance analysis
 *
 * EXAMPLES:
 * - Trace E2E test execution
 * - Identify slow API calls
 * - Debug microservice failures
 */

// ============================================
// 1. Tracing Concepts
// ============================================

interface SpanContext {
  traceId: string;
  spanId: string;
  traceFlags: number;
}

interface Span {
  context: SpanContext;
  name: string;
  parentSpanId?: string;
  startTime: number;
  endTime?: number;
  attributes: Record<string, string | number | boolean>;
  events: { name: string; timestamp: number; attributes?: Record<string, string> }[];
  status: { code: 'OK' | 'ERROR'; message?: string };
}

// ============================================
// 2. Simple Tracer Implementation
// ============================================

class SimpleTracer {
  private serviceName: string;
  private spans: Map<string, Span> = new Map();
  private activeSpanStack: Span[] = [];

  constructor(serviceName: string) {
    this.serviceName = serviceName;
  }

  private generateId(): string {
    return Array.from({ length: 16 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }

  startSpan(name: string, attributes: Record<string, string | number | boolean> = {}): Span {
    const parentSpan = this.activeSpanStack[this.activeSpanStack.length - 1];

    const span: Span = {
      context: {
        traceId: parentSpan?.context.traceId || this.generateId(),
        spanId: this.generateId(),
        traceFlags: 1,
      },
      name,
      parentSpanId: parentSpan?.context.spanId,
      startTime: Date.now(),
      attributes: {
        'service.name': this.serviceName,
        ...attributes,
      },
      events: [],
      status: { code: 'OK' },
    };

    this.spans.set(span.context.spanId, span);
    this.activeSpanStack.push(span);

    return span;
  }

  endSpan(span: Span): void {
    span.endTime = Date.now();
    this.activeSpanStack.pop();
  }

  addEvent(span: Span, name: string, attributes?: Record<string, string>): void {
    span.events.push({ name, timestamp: Date.now(), attributes });
  }

  setError(span: Span, error: Error): void {
    span.status = { code: 'ERROR', message: error.message };
    span.attributes['error'] = true;
    span.attributes['error.message'] = error.message;
  }

  getTrace(traceId: string): Span[] {
    return Array.from(this.spans.values())
      .filter(s => s.context.traceId === traceId)
      .sort((a, b) => a.startTime - b.startTime);
  }

  // Export in Jaeger format
  toJaegerFormat(traceId: string): object {
    const spans = this.getTrace(traceId);
    return {
      data: [
        {
          traceID: traceId,
          spans: spans.map(s => ({
            traceID: s.context.traceId,
            spanID: s.context.spanId,
            operationName: s.name,
            references: s.parentSpanId
              ? [{ refType: 'CHILD_OF', traceID: s.context.traceId, spanID: s.parentSpanId }]
              : [],
            startTime: s.startTime * 1000,
            duration: ((s.endTime || Date.now()) - s.startTime) * 1000,
            tags: Object.entries(s.attributes).map(([k, v]) => ({ key: k, value: v })),
          })),
          processes: { p1: { serviceName: this.serviceName } },
        },
      ],
    };
  }
}

// ============================================
// 3. Test Tracing Integration
// ============================================

class TestTracer {
  private tracer: SimpleTracer;
  private testSpan: Span | null = null;

  constructor() {
    this.tracer = new SimpleTracer('playwright-tests');
  }

  startTest(testName: string, testFile: string): Span {
    this.testSpan = this.tracer.startSpan(`test:${testName}`, {
      'test.name': testName,
      'test.file': testFile,
      'test.type': 'e2e',
    });
    return this.testSpan;
  }

  startStep(stepName: string): Span {
    return this.tracer.startSpan(`step:${stepName}`, {
      'step.name': stepName,
    });
  }

  startApiCall(method: string, url: string): Span {
    return this.tracer.startSpan(`http:${method}`, {
      'http.method': method,
      'http.url': url,
    });
  }

  endSpan(span: Span): void {
    this.tracer.endSpan(span);
  }

  endTest(passed: boolean, error?: Error): void {
    if (this.testSpan) {
      this.testSpan.attributes['test.passed'] = passed;
      if (error) {
        this.tracer.setError(this.testSpan, error);
      }
      this.tracer.endSpan(this.testSpan);
    }
  }

  getTraceId(): string | undefined {
    return this.testSpan?.context.traceId;
  }
}

// ============================================
// 4. OpenTelemetry Config
// ============================================

const OTEL_CONFIG = `
// otel-setup.ts
import { NodeSDK } from '@opentelemetry/sdk-node';
import { JaegerExporter } from '@opentelemetry/exporter-jaeger';
import { Resource } from '@opentelemetry/resources';

const sdk = new NodeSDK({
  resource: new Resource({
    'service.name': 'playwright-tests',
  }),
  traceExporter: new JaegerExporter({
    endpoint: 'http://localhost:14268/api/traces',
  }),
});

sdk.start();
`;

// ============================================
// 5. Example Usage
// ============================================

async function exampleTracing(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔍 DISTRIBUTED TRACING FOR TESTS');
  console.log('='.repeat(50));

  const testTracer = new TestTracer();

  // Start test
  testTracer.startTest('login test', 'auth.spec.ts');

  // Test steps
  const step1 = testTracer.startStep('Navigate to login');
  await new Promise(r => setTimeout(r, 50));
  testTracer.endSpan(step1);

  const apiCall = testTracer.startApiCall('POST', '/api/login');
  await new Promise(r => setTimeout(r, 100));
  testTracer.endSpan(apiCall);

  const step2 = testTracer.startStep('Verify dashboard');
  await new Promise(r => setTimeout(r, 30));
  testTracer.endSpan(step2);

  // End test
  testTracer.endTest(true);

  console.log('\n1️⃣ Trace ID:\n');
  console.log(`   ${testTracer.getTraceId()}`);

  console.log('\n2️⃣ Trace Structure:\n');
  console.log('   test:login test');
  console.log('     ├─ step:Navigate to login (50ms)');
  console.log('     ├─ http:POST /api/login (100ms)');
  console.log('     └─ step:Verify dashboard (30ms)');

  console.log('\n3️⃣ View in Jaeger:\n');
  console.log('   http://localhost:16686/trace/{traceId}');
}

// Run example
exampleTracing();

/**
 * EXERCISE:
 * 1. Set up Jaeger locally
 * 2. Integrate OpenTelemetry
 * 3. Trace test execution
 * 4. Correlate with backend traces
 * 5. Analyze slow tests
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between trace and span?
 * A1: Trace is the entire request journey (test run).
 *     Span is a single operation within the trace.
 *     Spans have parent-child relationships.
 *
 * Q2: How do you correlate test traces with backend?
 * A2: Pass trace context (traceId, spanId) in headers.
 *     Backend services continue the trace.
 *     View full journey in Jaeger/Zipkin.
 */

/**
 * LEARNING:
 * - Traces show request flow across services
 * - Spans represent individual operations
 * - OpenTelemetry is the standard
 * - Jaeger/Zipkin visualize traces
 *
 * ONE LINER:
 * "Distributed tracing: Follow your test through the maze."
 */

export { SimpleTracer, TestTracer, OTEL_CONFIG };
