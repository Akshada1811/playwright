/**
 * Lab 1136: Load Testing with k6 and Artillery
 *
 * CONCEPT:
 * Load testing verifies your application can handle expected traffic.
 * Use tools like k6 or Artillery to simulate concurrent users and
 * measure response times, throughput, and error rates.
 *
 * BULLET POINTS:
 * - Load testing types
 * - k6 scripting
 * - Artillery configuration
 * - Metrics and thresholds
 * - CI/CD integration
 *
 * EXAMPLES:
 * - k6 test script
 * - Artillery scenario
 * - Results analysis
 */

// ============================================
// 1. Load Testing Types
// ============================================

interface LoadTestType {
  name: string;
  description: string;
  duration: string;
  users: string;
}

const LOAD_TEST_TYPES: LoadTestType[] = [
  {
    name: 'Smoke Test',
    description: 'Verify system works under minimal load',
    duration: '1-2 minutes',
    users: '1-5 VUs',
  },
  {
    name: 'Load Test',
    description: 'Test under expected normal load',
    duration: '5-60 minutes',
    users: 'Expected concurrent users',
  },
  {
    name: 'Stress Test',
    description: 'Find breaking point by increasing load',
    duration: '10-60 minutes',
    users: 'Gradually increase beyond normal',
  },
  {
    name: 'Spike Test',
    description: 'Test sudden traffic spikes',
    duration: '5-10 minutes',
    users: 'Sudden jump to high load',
  },
  {
    name: 'Soak Test',
    description: 'Test stability over extended period',
    duration: '1-24 hours',
    users: 'Normal load sustained',
  },
];

// ============================================
// 2. k6 Test Script
// ============================================

const K6_LOAD_TEST = `
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');

// Test configuration
export const options = {
  stages: [
    { duration: '1m', target: 10 },   // Ramp up to 10 users
    { duration: '3m', target: 10 },   // Stay at 10 users
    { duration: '1m', target: 50 },   // Ramp up to 50 users
    { duration: '3m', target: 50 },   // Stay at 50 users
    { duration: '1m', target: 0 },    // Ramp down to 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% of requests under 500ms
    errors: ['rate<0.01'],              // Error rate under 1%
    http_req_failed: ['rate<0.01'],     // HTTP failures under 1%
  },
};

export default function () {
  // Test homepage
  const homeRes = http.get('https://example.com/');
  check(homeRes, {
    'homepage status is 200': (r) => r.status === 200,
    'homepage loads fast': (r) => r.timings.duration < 500,
  });
  responseTime.add(homeRes.timings.duration);
  errorRate.add(homeRes.status !== 200);

  sleep(1);

  // Test API endpoint
  const apiRes = http.get('https://example.com/api/data');
  check(apiRes, {
    'API status is 200': (r) => r.status === 200,
    'API response is JSON': (r) => r.headers['Content-Type'].includes('application/json'),
  });
  responseTime.add(apiRes.timings.duration);
  errorRate.add(apiRes.status !== 200);

  sleep(1);
}
`;

// ============================================
// 3. Artillery Configuration
// ============================================

const ARTILLERY_CONFIG = `
config:
  target: "https://example.com"
  phases:
    - duration: 60
      arrivalRate: 5
      name: "Warm up"
    - duration: 120
      arrivalRate: 10
      name: "Normal load"
    - duration: 60
      arrivalRate: 50
      name: "Peak load"
  defaults:
    headers:
      Content-Type: "application/json"

scenarios:
  - name: "Browse and search"
    weight: 70
    flow:
      - get:
          url: "/"
          expect:
            - statusCode: 200
      - think: 2
      - get:
          url: "/search?q=test"
          expect:
            - statusCode: 200
            - contentType: json

  - name: "API calls"
    weight: 30
    flow:
      - get:
          url: "/api/products"
          expect:
            - statusCode: 200
      - post:
          url: "/api/cart"
          json:
            productId: "123"
            quantity: 1
          expect:
            - statusCode: 201
`;

// ============================================
// 4. Key Metrics
// ============================================

interface LoadTestMetric {
  name: string;
  description: string;
  goodValue: string;
}

const LOAD_TEST_METRICS: LoadTestMetric[] = [
  { name: 'Response Time (p95)', description: '95th percentile response time', goodValue: '< 500ms' },
  { name: 'Response Time (p99)', description: '99th percentile response time', goodValue: '< 1000ms' },
  { name: 'Throughput', description: 'Requests per second', goodValue: 'Depends on capacity' },
  { name: 'Error Rate', description: 'Percentage of failed requests', goodValue: '< 1%' },
  { name: 'Concurrent Users', description: 'Virtual users at peak', goodValue: 'Target capacity' },
  { name: 'Apdex Score', description: 'Application Performance Index', goodValue: '> 0.9' },
];

// ============================================
// 5. Load Test Runner
// ============================================

interface LoadTestResult {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  requestsPerSecond: number;
  errorRate: number;
}

class LoadTestRunner {
  private results: number[] = [];

  // Simulate a load test (for demonstration)
  async runSimulation(
    targetUrl: string,
    virtualUsers: number,
    durationSeconds: number
  ): Promise<LoadTestResult> {
    console.log(`Running load test: ${virtualUsers} VUs for ${durationSeconds}s on ${targetUrl}`);

    // Simulate results
    const totalRequests = virtualUsers * durationSeconds * 2;
    const failedRequests = Math.floor(totalRequests * 0.005);

    return {
      totalRequests,
      successfulRequests: totalRequests - failedRequests,
      failedRequests,
      avgResponseTime: 150 + Math.random() * 100,
      p95ResponseTime: 350 + Math.random() * 100,
      p99ResponseTime: 500 + Math.random() * 200,
      requestsPerSecond: (totalRequests / durationSeconds),
      errorRate: (failedRequests / totalRequests) * 100,
    };
  }

  // Format results
  formatResults(results: LoadTestResult): string {
    return `
Load Test Results:
==================
Total Requests: ${results.totalRequests}
Successful: ${results.successfulRequests}
Failed: ${results.failedRequests}
Error Rate: ${results.errorRate.toFixed(2)}%

Response Times:
  Average: ${results.avgResponseTime.toFixed(0)}ms
  p95: ${results.p95ResponseTime.toFixed(0)}ms
  p99: ${results.p99ResponseTime.toFixed(0)}ms

Throughput: ${results.requestsPerSecond.toFixed(1)} req/s
    `.trim();
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleLoadTesting(): void {
  console.log('='.repeat(60));
  console.log('⚡ LOAD TESTING');
  console.log('='.repeat(60));

  // 1. Test types
  console.log('\n1️⃣ Load Test Types:\n');
  LOAD_TEST_TYPES.forEach(t => {
    console.log(`   ${t.name}: ${t.description}`);
    console.log(`      Duration: ${t.duration}, Users: ${t.users}`);
  });

  // 2. Key metrics
  console.log('\n2️⃣ Key Metrics:\n');
  LOAD_TEST_METRICS.slice(0, 4).forEach(m => {
    console.log(`   ${m.name}: ${m.goodValue}`);
  });

  // 3. Tools
  console.log('\n3️⃣ Popular Tools:\n');
  console.log('   - k6: Modern, scriptable in JavaScript');
  console.log('   - Artillery: YAML config, easy to use');
  console.log('   - JMeter: Java-based, GUI available');
  console.log('   - Locust: Python-based, distributed');

  // 4. CI integration
  console.log('\n4️⃣ CI Integration:\n');
  console.log('   - Run smoke tests on every PR');
  console.log('   - Run full load tests nightly');
  console.log('   - Set thresholds to fail builds');
  console.log('   - Track trends over time');
}

// Run example
exampleLoadTesting();

/**
 * EXERCISE:
 * 1. Write a k6 smoke test
 * 2. Create Artillery scenario
 * 3. Run load test locally
 * 4. Analyze results
 * 5. Set up CI integration
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between load and stress testing?
 * A1: Load testing verifies performance under expected
 *     load. Stress testing pushes beyond normal load
 *     to find the breaking point.
 *
 * Q2: Why use p95 instead of average response time?
 * A2: Averages hide outliers. p95 shows the response
 *     time that 95% of users experience, giving a
 *     more realistic picture of performance.
 */

/**
 * LEARNING:
 * - Different test types for different goals
 * - Use p95/p99 over averages
 * - Set thresholds to fail builds
 * - Run regularly in CI/CD
 *
 * ONE LINER:
 * "Load testing: Know your limits before your users find them."
 */

export { LoadTestRunner, LOAD_TEST_TYPES, LOAD_TEST_METRICS };
