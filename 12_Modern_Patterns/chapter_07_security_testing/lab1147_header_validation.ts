/**
 * Lab 1147: Security Header Validation
 *
 * CONCEPT:
 * Security headers protect web applications from common attacks like XSS,
 * clickjacking, and MIME sniffing. Testing ensures these headers are
 * properly configured on all responses.
 *
 * BULLET POINTS:
 * - Content-Security-Policy (CSP): Prevents XSS attacks
 * - X-Frame-Options: Prevents clickjacking
 * - X-Content-Type-Options: Prevents MIME sniffing
 * - Strict-Transport-Security (HSTS): Forces HTTPS
 * - X-XSS-Protection: Legacy XSS filter (deprecated but still used)
 *
 * EXAMPLES:
 * - Validate CSP blocks inline scripts
 * - Verify HSTS max-age is sufficient
 * - Check X-Frame-Options prevents embedding
 */

import { test, expect, APIRequestContext, Response } from '@playwright/test';

// ============================================
// 1. Security Header Definitions
// ============================================

interface SecurityHeader {
  name: string;
  required: boolean;
  validator: (value: string | null) => ValidationResult;
  description: string;
}

interface ValidationResult {
  valid: boolean;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

const SECURITY_HEADERS: SecurityHeader[] = [
  {
    name: 'Content-Security-Policy',
    required: true,
    description: 'Prevents XSS by controlling resource loading',
    validator: (value) => {
      if (!value) {
        return { valid: false, message: 'CSP header missing', severity: 'critical' };
      }
      if (!value.includes('default-src')) {
        return { valid: false, message: 'CSP missing default-src directive', severity: 'high' };
      }
      if (value.includes("'unsafe-inline'") && !value.includes('nonce-')) {
        return { valid: false, message: 'CSP allows unsafe-inline without nonce', severity: 'high' };
      }
      if (value.includes("'unsafe-eval'")) {
        return { valid: false, message: 'CSP allows unsafe-eval', severity: 'medium' };
      }
      return { valid: true, message: 'CSP properly configured', severity: 'low' };
    },
  },
  {
    name: 'Strict-Transport-Security',
    required: true,
    description: 'Forces HTTPS connections',
    validator: (value) => {
      if (!value) {
        return { valid: false, message: 'HSTS header missing', severity: 'critical' };
      }
      const maxAgeMatch = value.match(/max-age=(\d+)/);
      if (!maxAgeMatch) {
        return { valid: false, message: 'HSTS missing max-age', severity: 'high' };
      }
      const maxAge = parseInt(maxAgeMatch[1]);
      if (maxAge < 31536000) { // 1 year
        return { valid: false, message: 'HSTS max-age should be at least 1 year', severity: 'medium' };
      }
      if (!value.includes('includeSubDomains')) {
        return { valid: false, message: 'HSTS should include subdomains', severity: 'medium' };
      }
      return { valid: true, message: 'HSTS properly configured', severity: 'low' };
    },
  },
  {
    name: 'X-Frame-Options',
    required: true,
    description: 'Prevents clickjacking attacks',
    validator: (value) => {
      if (!value) {
        return { valid: false, message: 'X-Frame-Options missing', severity: 'high' };
      }
      const validValues = ['DENY', 'SAMEORIGIN'];
      if (!validValues.includes(value.toUpperCase())) {
        return { valid: false, message: 'X-Frame-Options has invalid value', severity: 'high' };
      }
      return { valid: true, message: 'X-Frame-Options properly configured', severity: 'low' };
    },
  },
  {
    name: 'X-Content-Type-Options',
    required: true,
    description: 'Prevents MIME type sniffing',
    validator: (value) => {
      if (!value) {
        return { valid: false, message: 'X-Content-Type-Options missing', severity: 'medium' };
      }
      if (value.toLowerCase() !== 'nosniff') {
        return { valid: false, message: 'X-Content-Type-Options should be nosniff', severity: 'medium' };
      }
      return { valid: true, message: 'X-Content-Type-Options properly configured', severity: 'low' };
    },
  },
  {
    name: 'Referrer-Policy',
    required: false,
    description: 'Controls referrer information sent with requests',
    validator: (value) => {
      if (!value) {
        return { valid: false, message: 'Referrer-Policy missing', severity: 'low' };
      }
      const secureValues = ['no-referrer', 'strict-origin', 'strict-origin-when-cross-origin'];
      if (!secureValues.includes(value.toLowerCase())) {
        return { valid: false, message: 'Referrer-Policy should be more restrictive', severity: 'low' };
      }
      return { valid: true, message: 'Referrer-Policy properly configured', severity: 'low' };
    },
  },
  {
    name: 'Permissions-Policy',
    required: false,
    description: 'Controls browser features and APIs',
    validator: (value) => {
      if (!value) {
        return { valid: false, message: 'Permissions-Policy missing', severity: 'low' };
      }
      return { valid: true, message: 'Permissions-Policy present', severity: 'low' };
    },
  },
];

// ============================================
// 2. Security Header Validator
// ============================================

class SecurityHeaderValidator {
  private headers: SecurityHeader[];

  constructor(headers: SecurityHeader[] = SECURITY_HEADERS) {
    this.headers = headers;
  }

  validateResponse(response: Response): HeaderValidationReport {
    const results: HeaderValidationResult[] = [];

    for (const header of this.headers) {
      const value = response.headers()[header.name.toLowerCase()];
      const validation = header.validator(value);

      results.push({
        header: header.name,
        value: value || null,
        ...validation,
        description: header.description,
        required: header.required,
      });
    }

    return this.generateReport(results);
  }

  validateHeaders(headers: Record<string, string>): HeaderValidationReport {
    const results: HeaderValidationResult[] = [];

    for (const header of this.headers) {
      const value = headers[header.name.toLowerCase()] || headers[header.name];
      const validation = header.validator(value || null);

      results.push({
        header: header.name,
        value: value || null,
        ...validation,
        description: header.description,
        required: header.required,
      });
    }

    return this.generateReport(results);
  }

  private generateReport(results: HeaderValidationResult[]): HeaderValidationReport {
    const critical = results.filter(r => !r.valid && r.severity === 'critical');
    const high = results.filter(r => !r.valid && r.severity === 'high');
    const medium = results.filter(r => !r.valid && r.severity === 'medium');
    const low = results.filter(r => !r.valid && r.severity === 'low');

    const score = this.calculateScore(results);

    return {
      results,
      summary: {
        total: results.length,
        passed: results.filter(r => r.valid).length,
        failed: results.filter(r => !r.valid).length,
        critical: critical.length,
        high: high.length,
        medium: medium.length,
        low: low.length,
      },
      score,
      grade: this.getGrade(score),
      passed: critical.length === 0 && high.length === 0,
    };
  }

  private calculateScore(results: HeaderValidationResult[]): number {
    const weights = { critical: 30, high: 20, medium: 10, low: 5 };
    let totalWeight = 0;
    let earnedWeight = 0;

    for (const result of results) {
      const weight = weights[result.severity];
      totalWeight += weight;
      if (result.valid) {
        earnedWeight += weight;
      }
    }

    return totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 100;
  }

  private getGrade(score: number): string {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }
}

interface HeaderValidationResult {
  header: string;
  value: string | null;
  valid: boolean;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  required: boolean;
}

interface HeaderValidationReport {
  results: HeaderValidationResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  score: number;
  grade: string;
  passed: boolean;
}

// ============================================
// 3. Playwright Tests
// ============================================

test.describe('Security Header Validation', () => {
  const validator = new SecurityHeaderValidator();

  test('should have all required security headers', async ({ request }) => {
    const response = await request.get('https://example.com');
    const report = validator.validateResponse(response);

    console.log(`Security Score: ${report.score}% (Grade: ${report.grade})`);
    console.log(`Passed: ${report.summary.passed}/${report.summary.total}`);

    // Log failures
    for (const result of report.results.filter(r => !r.valid)) {
      console.log(`❌ ${result.header}: ${result.message} [${result.severity}]`);
    }

    expect(report.passed).toBe(true);
  });

  test('should have valid CSP header', async ({ request }) => {
    const response = await request.get('https://example.com');
    const csp = response.headers()['content-security-policy'];

    expect(csp).toBeDefined();
    expect(csp).toContain('default-src');
    expect(csp).not.toContain("'unsafe-eval'");
  });

  test('should have HSTS with sufficient max-age', async ({ request }) => {
    const response = await request.get('https://example.com');
    const hsts = response.headers()['strict-transport-security'];

    expect(hsts).toBeDefined();
    expect(hsts).toContain('max-age=');

    const maxAge = parseInt(hsts.match(/max-age=(\d+)/)?.[1] || '0');
    expect(maxAge).toBeGreaterThanOrEqual(31536000); // 1 year
  });

  test('should prevent clickjacking', async ({ request }) => {
    const response = await request.get('https://example.com');
    const xfo = response.headers()['x-frame-options'];

    expect(xfo).toBeDefined();
    expect(['DENY', 'SAMEORIGIN']).toContain(xfo.toUpperCase());
  });

  test('should validate multiple endpoints', async ({ request }) => {
    const endpoints = ['/', '/api/health', '/login', '/dashboard'];
    const results: { endpoint: string; report: HeaderValidationReport }[] = [];

    for (const endpoint of endpoints) {
      const response = await request.get(`https://example.com${endpoint}`);
      const report = validator.validateResponse(response);
      results.push({ endpoint, report });
    }

    // All endpoints should pass
    for (const { endpoint, report } of results) {
      console.log(`${endpoint}: ${report.grade} (${report.score}%)`);
      expect(report.passed).toBe(true);
    }
  });
});

/**
 * EXERCISE:
 * 1. Test all security headers on your application
 * 2. Validate CSP blocks inline scripts
 * 3. Test HSTS preload eligibility
 * 4. Check headers on API endpoints
 * 5. Create security header baseline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why is Content-Security-Policy important?
 * A1: CSP prevents XSS attacks by controlling which resources
 *     can be loaded. It blocks inline scripts, eval(), and
 *     resources from untrusted domains.
 *
 * Q2: What's the difference between X-Frame-Options and CSP frame-ancestors?
 * A2: X-Frame-Options is older, only supports DENY/SAMEORIGIN.
 *     CSP frame-ancestors is more flexible, supports multiple
 *     domains. Use both for backward compatibility.
 */

/**
 * LEARNING:
 * - Security headers are first line of defense
 * - CSP prevents XSS, HSTS forces HTTPS
 * - X-Frame-Options prevents clickjacking
 * - Test all endpoints, not just homepage
 *
 * ONE LINER:
 * "Security headers: Configure once, protect always."
 */

export { SecurityHeaderValidator, SECURITY_HEADERS, HeaderValidationReport };
