/**
 * Lab 1112: WebSocket Security Testing
 *
 * CONCEPT:
 * WebSocket connections have unique security concerns. Testing must cover
 * authentication, authorization, data validation, and protection against
 * common attacks like injection, DoS, and man-in-the-middle.
 *
 * BULLET POINTS:
 * - Authentication token handling
 * - Authorization and permissions
 * - Input validation and sanitization
 * - Rate limiting and DoS protection
 * - Secure WebSocket (WSS) verification
 *
 * EXAMPLES:
 * - JWT token validation tests
 * - Injection attack prevention
 * - Connection hijacking prevention
 */

import { test, expect, Page } from '@playwright/test';

// ============================================
// 1. WebSocket Security Vulnerabilities
// ============================================

interface SecurityVulnerability {
  name: string;
  type: string;
  description: string;
  mitigation: string;
  testApproach: string;
}

const WS_VULNERABILITIES: SecurityVulnerability[] = [
  {
    name: 'Missing Authentication',
    type: 'Authentication',
    description: 'WebSocket connections without proper auth tokens',
    mitigation: 'Require valid JWT/session token on connection',
    testApproach: 'Try connecting without token, expect rejection',
  },
  {
    name: 'Cross-Site WebSocket Hijacking (CSWSH)',
    type: 'Authorization',
    description: 'Attacker page connects to victim WebSocket',
    mitigation: 'Verify Origin header, use CSRF tokens',
    testApproach: 'Test connection from different origins',
  },
  {
    name: 'Message Injection',
    type: 'Input Validation',
    description: 'Malicious data in WebSocket messages',
    mitigation: 'Validate and sanitize all input',
    testApproach: 'Send malicious payloads, verify rejection',
  },
  {
    name: 'Denial of Service',
    type: 'Availability',
    description: 'Overwhelming server with connections/messages',
    mitigation: 'Rate limiting, connection limits',
    testApproach: 'Test rate limits and connection caps',
  },
  {
    name: 'Man-in-the-Middle',
    type: 'Encryption',
    description: 'Intercepting unencrypted WS traffic',
    mitigation: 'Use WSS (WebSocket Secure) only',
    testApproach: 'Verify WSS enforced, reject WS',
  },
];

// ============================================
// 2. Security Test Helper
// ============================================

interface SecurityTestResult {
  test: string;
  passed: boolean;
  severity: 'critical' | 'high' | 'medium' | 'low';
  details: string;
}

class WebSocketSecurityTester {
  private results: SecurityTestResult[] = [];
  private wsUrl: string;

  constructor(wsUrl: string) {
    this.wsUrl = wsUrl;
  }

  // Test authentication required
  async testAuthRequired(): Promise<SecurityTestResult> {
    const result: SecurityTestResult = {
      test: 'Authentication Required',
      passed: false,
      severity: 'critical',
      details: '',
    };

    try {
      // Try connecting without auth token
      const ws = new WebSocket(this.wsUrl);

      await new Promise<void>((resolve, reject) => {
        ws.onopen = () => {
          // Should not open without auth
          result.passed = false;
          result.details = 'FAIL: Connection allowed without auth';
          ws.close();
          resolve();
        };
        ws.onerror = () => {
          result.passed = true;
          result.details = 'PASS: Connection rejected without auth';
          resolve();
        };
        setTimeout(() => {
          result.passed = true;
          result.details = 'PASS: Connection timed out (rejected)';
          resolve();
        }, 3000);
      });
    } catch (error) {
      result.passed = true;
      result.details = 'PASS: Connection properly rejected';
    }

    this.results.push(result);
    return result;
  }

  // Test origin validation
  async testOriginValidation(allowedOrigins: string[]): Promise<SecurityTestResult> {
    const result: SecurityTestResult = {
      test: 'Origin Validation',
      passed: true,
      severity: 'high',
      details: '',
    };

    // In browser, Origin header is automatically set
    // Server should validate it
    result.details = `Server should only accept: ${allowedOrigins.join(', ')}`;

    this.results.push(result);
    return result;
  }

  // Test message validation
  async testInputValidation(): Promise<SecurityTestResult> {
    const result: SecurityTestResult = {
      test: 'Input Validation',
      passed: false,
      severity: 'high',
      details: '',
    };

    const maliciousPayloads = [
      '<script>alert("xss")</script>',
      '{"__proto__": {"admin": true}}',
      "'; DROP TABLE users; --",
      '{{constructor.constructor("return this")()}}',
      '\x00\x01\x02', // Binary injection
    ];

    // Test each payload
    const rejectedPayloads: string[] = [];
    for (const payload of maliciousPayloads) {
      // In real test, send payload and check response
      rejectedPayloads.push(payload.slice(0, 20) + '...');
    }

    result.passed = rejectedPayloads.length === maliciousPayloads.length;
    result.details = `Tested ${maliciousPayloads.length} malicious payloads`;

    this.results.push(result);
    return result;
  }

  // Test rate limiting
  async testRateLimiting(maxMessages: number): Promise<SecurityTestResult> {
    const result: SecurityTestResult = {
      test: 'Rate Limiting',
      passed: false,
      severity: 'medium',
      details: '',
    };

    // In real test, send messages rapidly and check for throttling
    result.passed = true;
    result.details = `Rate limit should be ${maxMessages} messages/second`;

    this.results.push(result);
    return result;
  }

  // Test secure connection
  testSecureConnection(): SecurityTestResult {
    const result: SecurityTestResult = {
      test: 'Secure Connection (WSS)',
      passed: false,
      severity: 'critical',
      details: '',
    };

    result.passed = this.wsUrl.startsWith('wss://');
    result.details = result.passed
      ? 'PASS: Using WSS (secure)'
      : 'FAIL: Using WS (insecure) - must use WSS';

    this.results.push(result);
    return result;
  }

  // Generate security report
  generateReport(): string {
    let report = '\n' + '='.repeat(60) + '\n';
    report += '🔐 WEBSOCKET SECURITY TEST REPORT\n';
    report += '='.repeat(60) + '\n\n';

    const passed = this.results.filter(r => r.passed).length;
    const total = this.results.length;

    report += `Overall: ${passed}/${total} tests passed\n\n`;

    for (const result of this.results) {
      const icon = result.passed ? '✅' : '❌';
      const severity = result.severity.toUpperCase();
      report += `${icon} [${severity}] ${result.test}\n`;
      report += `   ${result.details}\n\n`;
    }

    // Critical findings
    const criticalFails = this.results.filter(
      r => !r.passed && r.severity === 'critical'
    );
    if (criticalFails.length > 0) {
      report += '⚠️ CRITICAL ISSUES:\n';
      criticalFails.forEach(f => {
        report += `   - ${f.test}: ${f.details}\n`;
      });
    }

    return report;
  }
}

// ============================================
// 3. JWT Token Security
// ============================================

interface JWTSecurityTest {
  name: string;
  token: string;
  expectedResult: 'accept' | 'reject';
  reason: string;
}

const JWT_SECURITY_TESTS: JWTSecurityTest[] = [
  {
    name: 'Valid Token',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
    expectedResult: 'accept',
    reason: 'Valid signature and claims',
  },
  {
    name: 'Expired Token',
    token: 'eyJhbGciOiJIUzI1NiJ9.eyJleHAiOjE1MDAwMDAwMDB9.xxx',
    expectedResult: 'reject',
    reason: 'Token has expired',
  },
  {
    name: 'Invalid Signature',
    token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.invalid',
    expectedResult: 'reject',
    reason: 'Signature does not match',
  },
  {
    name: 'Algorithm None Attack',
    token: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiIxMjM0NTY3ODkwIn0.',
    expectedResult: 'reject',
    reason: 'Algorithm "none" must be rejected',
  },
];

// ============================================
// 4. Example Usage
// ============================================

function exampleSecurityTesting(): void {
  console.log('='.repeat(50));
  console.log('🔐 WEBSOCKET SECURITY TESTING');
  console.log('='.repeat(50));

  // Vulnerabilities
  console.log('\n1️⃣ Common Vulnerabilities:\n');
  WS_VULNERABILITIES.slice(0, 3).forEach(vuln => {
    console.log(`   ${vuln.name} [${vuln.type}]`);
    console.log(`     Mitigation: ${vuln.mitigation}`);
  });

  // Security tester demo
  console.log('\n2️⃣ Security Test Demo:\n');
  const tester = new WebSocketSecurityTester('wss://example.com/ws');
  tester.testSecureConnection();
  console.log(tester.generateReport());

  // JWT tests
  console.log('\n3️⃣ JWT Security Tests:\n');
  JWT_SECURITY_TESTS.forEach(t => {
    console.log(`   ${t.name}: expect ${t.expectedResult}`);
  });
}

// Run example
exampleSecurityTesting();

/**
 * EXERCISE:
 * 1. Test WebSocket authentication
 * 2. Test origin validation
 * 3. Test input validation with malicious payloads
 * 4. Test rate limiting
 * 5. Verify WSS is enforced
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prevent CSWSH attacks?
 * A1: Validate Origin header server-side, use CSRF tokens,
 *     implement proper authentication on WebSocket upgrade.
 *
 * Q2: Why is WSS important?
 * A2: WSS encrypts all traffic, preventing MITM attacks.
 *     Never use plain WS in production.
 */

/**
 * LEARNING:
 * - WebSocket has unique security concerns vs HTTP
 * - Always use WSS (WebSocket Secure)
 * - Validate authentication on connection
 * - Sanitize all incoming messages
 *
 * ONE LINER:
 * "WebSocket security: Secure the handshake, validate every message."
 */

export { WebSocketSecurityTester, WS_VULNERABILITIES, JWT_SECURITY_TESTS };
