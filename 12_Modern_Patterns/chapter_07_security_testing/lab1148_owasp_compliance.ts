/**
 * Lab 1148: OWASP Top 10 Compliance Testing
 *
 * CONCEPT:
 * OWASP Top 10 lists the most critical web application security risks.
 * Testing for OWASP compliance ensures your application is protected
 * against the most common and dangerous vulnerabilities.
 *
 * OWASP TOP 10 (2021):
 * 1. A01: Broken Access Control
 * 2. A02: Cryptographic Failures
 * 3. A03: Injection
 * 4. A04: Insecure Design
 * 5. A05: Security Misconfiguration
 * 6. A06: Vulnerable Components
 * 7. A07: Authentication Failures
 * 8. A08: Software/Data Integrity Failures
 * 9. A09: Security Logging Failures
 * 10. A10: Server-Side Request Forgery (SSRF)
 *
 * EXAMPLES:
 * - Test for SQL injection
 * - Test for broken access control
 * - Test for XSS vulnerabilities
 */

import { test, expect, Page, APIRequestContext } from '@playwright/test';

// ============================================
// 1. OWASP Test Categories
// ============================================

interface OWASPTest {
  id: string;
  name: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  test: (context: TestContext) => Promise<TestResult>;
}

interface TestContext {
  page: Page;
  request: APIRequestContext;
  baseUrl: string;
}

interface TestResult {
  passed: boolean;
  vulnerability?: string;
  evidence?: string;
  recommendation?: string;
}

// ============================================
// 2. A01: Broken Access Control Tests
// ============================================

class BrokenAccessControlTests {
  async testIDOR(context: TestContext): Promise<TestResult> {
    // Test Insecure Direct Object Reference
    const { request, baseUrl } = context;

    // Try to access another user's data
    const response = await request.get(`${baseUrl}/api/users/999`, {
      headers: { Authorization: 'Bearer user1_token' },
    });

    if (response.status() === 200) {
      return {
        passed: false,
        vulnerability: 'IDOR - Can access other users data',
        evidence: `GET /api/users/999 returned 200`,
        recommendation: 'Implement proper authorization checks',
      };
    }

    return { passed: true };
  }

  async testPrivilegeEscalation(context: TestContext): Promise<TestResult> {
    const { request, baseUrl } = context;

    // Try admin endpoint with regular user token
    const response = await request.get(`${baseUrl}/api/admin/users`, {
      headers: { Authorization: 'Bearer regular_user_token' },
    });

    if (response.status() === 200) {
      return {
        passed: false,
        vulnerability: 'Privilege Escalation - Regular user can access admin endpoints',
        evidence: `GET /api/admin/users returned 200 with regular user token`,
        recommendation: 'Implement role-based access control',
      };
    }

    return { passed: true };
  }

  async testForcedBrowsing(context: TestContext): Promise<TestResult> {
    const { request, baseUrl } = context;

    // Try to access protected pages without authentication
    const protectedPaths = ['/admin', '/dashboard', '/settings', '/api/internal'];

    for (const path of protectedPaths) {
      const response = await request.get(`${baseUrl}${path}`);

      if (response.status() === 200) {
        return {
          passed: false,
          vulnerability: 'Forced Browsing - Unauthenticated access to protected resource',
          evidence: `GET ${path} returned 200 without authentication`,
          recommendation: 'Require authentication for all protected resources',
        };
      }
    }

    return { passed: true };
  }
}

// ============================================
// 3. A03: Injection Tests
// ============================================

class InjectionTests {
  async testSQLInjection(context: TestContext): Promise<TestResult> {
    const { request, baseUrl } = context;

    const payloads = [
      "' OR '1'='1",
      "'; DROP TABLE users; --",
      "1' AND '1'='1",
      "admin'--",
    ];

    for (const payload of payloads) {
      const response = await request.get(`${baseUrl}/api/users`, {
        params: { search: payload },
      });

      const body = await response.text();

      // Check for SQL error messages
      if (
        body.includes('SQL syntax') ||
        body.includes('mysql_') ||
        body.includes('ORA-') ||
        body.includes('PostgreSQL')
      ) {
        return {
          passed: false,
          vulnerability: 'SQL Injection - Database error exposed',
          evidence: `Payload: ${payload}`,
          recommendation: 'Use parameterized queries',
        };
      }
    }

    return { passed: true };
  }

  async testXSS(context: TestContext): Promise<TestResult> {
    const { page, baseUrl } = context;

    const payloads = [
      '<script>alert("XSS")</script>',
      '<img src=x onerror=alert("XSS")>',
      '"><script>alert("XSS")</script>',
      "javascript:alert('XSS')",
    ];

    for (const payload of payloads) {
      await page.goto(`${baseUrl}/search?q=${encodeURIComponent(payload)}`);

      // Check if script executed
      const alertTriggered = await page.evaluate(() => {
        return (window as any).xssTriggered === true;
      });

      if (alertTriggered) {
        return {
          passed: false,
          vulnerability: 'XSS - Script execution in page',
          evidence: `Payload: ${payload}`,
          recommendation: 'Sanitize and encode all user input',
        };
      }

      // Check if payload appears unencoded in HTML
      const content = await page.content();
      if (content.includes(payload) && !content.includes(encodeURIComponent(payload))) {
        return {
          passed: false,
          vulnerability: 'XSS - Unencoded user input in HTML',
          evidence: `Payload reflected: ${payload}`,
          recommendation: 'HTML encode all user input before rendering',
        };
      }
    }

    return { passed: true };
  }

  async testCommandInjection(context: TestContext): Promise<TestResult> {
    const { request, baseUrl } = context;

    const payloads = [
      '; ls -la',
      '| cat /etc/passwd',
      '`whoami`',
      '$(id)',
    ];

    for (const payload of payloads) {
      const response = await request.post(`${baseUrl}/api/ping`, {
        data: { host: `localhost${payload}` },
      });

      const body = await response.text();

      // Check for command output
      if (
        body.includes('root:') ||
        body.includes('uid=') ||
        body.includes('drwx')
      ) {
        return {
          passed: false,
          vulnerability: 'Command Injection - OS command executed',
          evidence: `Payload: ${payload}`,
          recommendation: 'Never pass user input to shell commands',
        };
      }
    }

    return { passed: true };
  }
}

// ============================================
// 4. A07: Authentication Failures Tests
// ============================================

class AuthenticationTests {
  async testBruteForce(context: TestContext): Promise<TestResult> {
    const { request, baseUrl } = context;

    // Attempt multiple failed logins
    for (let i = 0; i < 10; i++) {
      await request.post(`${baseUrl}/api/login`, {
        data: { email: 'test@example.com', password: `wrong${i}` },
      });
    }

    // Try one more time
    const response = await request.post(`${baseUrl}/api/login`, {
      data: { email: 'test@example.com', password: 'wrong10' },
    });

    if (response.status() !== 429 && response.status() !== 423) {
      return {
        passed: false,
        vulnerability: 'No brute force protection',
        evidence: '10+ failed logins without rate limiting',
        recommendation: 'Implement rate limiting and account lockout',
      };
    }

    return { passed: true };
  }

  async testWeakPassword(context: TestContext): Promise<TestResult> {
    const { request, baseUrl } = context;

    const weakPasswords = ['123456', 'password', 'admin', 'qwerty'];

    for (const password of weakPasswords) {
      const response = await request.post(`${baseUrl}/api/register`, {
        data: {
          email: `test${Date.now()}@example.com`,
          password,
        },
      });

      if (response.status() === 201) {
        return {
          passed: false,
          vulnerability: 'Weak password accepted',
          evidence: `Password "${password}" was accepted`,
          recommendation: 'Enforce strong password policy',
        };
      }
    }

    return { passed: true };
  }

  async testSessionFixation(context: TestContext): Promise<TestResult> {
    const { request, baseUrl } = context;

    // Get session before login
    const beforeLogin = await request.get(`${baseUrl}/`);
    const sessionBefore = beforeLogin.headers()['set-cookie'];

    // Login
    await request.post(`${baseUrl}/api/login`, {
      data: { email: 'test@example.com', password: 'password123' },
    });

    // Get session after login
    const afterLogin = await request.get(`${baseUrl}/dashboard`);
    const sessionAfter = afterLogin.headers()['set-cookie'];

    if (sessionBefore === sessionAfter) {
      return {
        passed: false,
        vulnerability: 'Session Fixation - Session ID not regenerated after login',
        evidence: 'Same session ID before and after authentication',
        recommendation: 'Regenerate session ID after successful login',
      };
    }

    return { passed: true };
  }
}

// ============================================
// 5. OWASP Compliance Checker
// ============================================

class OWASPComplianceChecker {
  private accessControlTests = new BrokenAccessControlTests();
  private injectionTests = new InjectionTests();
  private authTests = new AuthenticationTests();

  async runAllTests(context: TestContext): Promise<ComplianceReport> {
    const results: CategoryResult[] = [];

    // A01: Broken Access Control
    results.push({
      category: 'A01: Broken Access Control',
      tests: [
        { name: 'IDOR', result: await this.accessControlTests.testIDOR(context) },
        { name: 'Privilege Escalation', result: await this.accessControlTests.testPrivilegeEscalation(context) },
        { name: 'Forced Browsing', result: await this.accessControlTests.testForcedBrowsing(context) },
      ],
    });

    // A03: Injection
    results.push({
      category: 'A03: Injection',
      tests: [
        { name: 'SQL Injection', result: await this.injectionTests.testSQLInjection(context) },
        { name: 'XSS', result: await this.injectionTests.testXSS(context) },
        { name: 'Command Injection', result: await this.injectionTests.testCommandInjection(context) },
      ],
    });

    // A07: Authentication Failures
    results.push({
      category: 'A07: Authentication Failures',
      tests: [
        { name: 'Brute Force', result: await this.authTests.testBruteForce(context) },
        { name: 'Weak Password', result: await this.authTests.testWeakPassword(context) },
        { name: 'Session Fixation', result: await this.authTests.testSessionFixation(context) },
      ],
    });

    return this.generateReport(results);
  }

  private generateReport(results: CategoryResult[]): ComplianceReport {
    let totalTests = 0;
    let passedTests = 0;
    const vulnerabilities: string[] = [];

    for (const category of results) {
      for (const test of category.tests) {
        totalTests++;
        if (test.result.passed) {
          passedTests++;
        } else if (test.result.vulnerability) {
          vulnerabilities.push(test.result.vulnerability);
        }
      }
    }

    return {
      results,
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: totalTests - passedTests,
        score: Math.round((passedTests / totalTests) * 100),
      },
      vulnerabilities,
      compliant: vulnerabilities.length === 0,
    };
  }
}

interface CategoryResult {
  category: string;
  tests: Array<{ name: string; result: TestResult }>;
}

interface ComplianceReport {
  results: CategoryResult[];
  summary: { total: number; passed: number; failed: number; score: number };
  vulnerabilities: string[];
  compliant: boolean;
}

// ============================================
// 6. Playwright Tests
// ============================================

test.describe('OWASP Compliance Tests', () => {
  const checker = new OWASPComplianceChecker();

  test('should pass OWASP compliance check', async ({ page, request }) => {
    const context: TestContext = {
      page,
      request,
      baseUrl: 'https://example.com',
    };

    const report = await checker.runAllTests(context);

    console.log(`OWASP Score: ${report.summary.score}%`);
    console.log(`Passed: ${report.summary.passed}/${report.summary.total}`);

    if (report.vulnerabilities.length > 0) {
      console.log('Vulnerabilities found:');
      report.vulnerabilities.forEach(v => console.log(`  - ${v}`));
    }

    expect(report.compliant).toBe(true);
  });
});

/**
 * EXERCISE:
 * 1. Run OWASP tests against your application
 * 2. Add tests for remaining OWASP categories
 * 3. Create remediation plan for failures
 * 4. Integrate into CI/CD pipeline
 * 5. Schedule regular security scans
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the most critical OWASP category?
 * A1: A01 Broken Access Control is #1 because it allows
 *     attackers to access unauthorized data and functions.
 *
 * Q2: How do you prevent SQL injection?
 * A2: Use parameterized queries (prepared statements),
 *     ORMs, input validation, and least privilege DB accounts.
 */

/**
 * LEARNING:
 * - OWASP Top 10 covers most critical web vulnerabilities
 * - Test for injection, access control, and auth failures
 * - Automate security testing in CI/CD
 * - Regular testing catches new vulnerabilities
 *
 * ONE LINER:
 * "OWASP compliance: Protect against the top 10 threats."
 */

export { OWASPComplianceChecker, BrokenAccessControlTests, InjectionTests };
