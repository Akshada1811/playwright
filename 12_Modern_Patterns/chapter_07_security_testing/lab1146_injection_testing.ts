/**
 * Lab 1146: Injection Testing (SQL, NoSQL, Command, LDAP)
 *
 * CONCEPT:
 * Injection attacks occur when untrusted data is sent to an interpreter
 * as part of a command or query. Testing verifies that user input is
 * properly sanitized and parameterized.
 *
 * BULLET POINTS:
 * - SQL Injection: Manipulate database queries
 * - NoSQL Injection: Attack MongoDB, Redis, etc.
 * - Command Injection: Execute OS commands
 * - LDAP Injection: Manipulate directory queries
 * - XPath Injection: Attack XML queries
 *
 * EXAMPLES:
 * - Test login form for SQL injection
 * - Check search fields for command injection
 * - Verify API parameters are sanitized
 */

import { test, expect, Page, APIRequestContext } from '@playwright/test';

// ============================================
// 1. Injection Payloads
// ============================================

const SQL_INJECTION_PAYLOADS = [
  // Basic SQL injection
  "' OR '1'='1",
  "' OR '1'='1' --",
  "' OR '1'='1' /*",
  "admin'--",
  "1' OR '1' = '1",

  // Union-based
  "' UNION SELECT NULL--",
  "' UNION SELECT username, password FROM users--",

  // Error-based
  "' AND 1=CONVERT(int, @@version)--",
  "' AND extractvalue(1, concat(0x7e, version()))--",

  // Time-based blind
  "'; WAITFOR DELAY '0:0:5'--",
  "' AND SLEEP(5)--",

  // Stacked queries
  "'; DROP TABLE users;--",
  "'; INSERT INTO users VALUES('hacker','hacked');--",
];

const NOSQL_INJECTION_PAYLOADS = [
  // MongoDB
  '{"$gt": ""}',
  '{"$ne": null}',
  '{"$where": "sleep(5000)"}',
  '{"$regex": ".*"}',

  // Object injection
  '{"username": {"$gt": ""}, "password": {"$gt": ""}}',
];

const COMMAND_INJECTION_PAYLOADS = [
  // Unix
  '; ls -la',
  '| cat /etc/passwd',
  '`whoami`',
  '$(id)',
  '; sleep 5',

  // Windows
  '& dir',
  '| type C:\\Windows\\win.ini',

  // Encoded
  '%3B%20ls',
  '%7C%20cat%20%2Fetc%2Fpasswd',
];

const LDAP_INJECTION_PAYLOADS = [
  '*',
  '*)(&',
  '*)(uid=*))(|(uid=*',
  'admin)(&)',
  '*()|%26',
];

// ============================================
// 2. Injection Tester
// ============================================

interface InjectionTestResult {
  vulnerable: boolean;
  injectionType: string;
  payload: string;
  evidence?: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

class InjectionTester {
  private page: Page;
  private request: APIRequestContext;
  private baseUrl: string;

  constructor(page: Page, request: APIRequestContext, baseUrl: string) {
    this.page = page;
    this.request = request;
    this.baseUrl = baseUrl;
  }

  // Test SQL Injection
  async testSQLInjection(
    endpoint: string,
    paramName: string,
    method: 'GET' | 'POST' = 'POST'
  ): Promise<InjectionTestResult[]> {
    const results: InjectionTestResult[] = [];

    for (const payload of SQL_INJECTION_PAYLOADS) {
      const startTime = Date.now();

      let response;
      if (method === 'GET') {
        const url = `${this.baseUrl}${endpoint}?${paramName}=${encodeURIComponent(payload)}`;
        response = await this.request.get(url);
      } else {
        response = await this.request.post(`${this.baseUrl}${endpoint}`, {
          data: { [paramName]: payload },
        });
      }

      const responseTime = Date.now() - startTime;
      const body = await response.text();

      // Check for SQL error messages
      const sqlErrors = [
        'sql syntax',
        'mysql_fetch',
        'ORA-',
        'PostgreSQL',
        'SQLite',
        'ODBC',
        'syntax error',
        'unclosed quotation',
      ];

      const hasError = sqlErrors.some(err =>
        body.toLowerCase().includes(err.toLowerCase())
      );

      // Check for time-based injection (response > 5 seconds)
      const isTimeBased = payload.includes('SLEEP') || payload.includes('WAITFOR');
      const timeBasedSuccess = isTimeBased && responseTime > 4500;

      // Check for successful bypass (200 OK when it shouldn't be)
      const possibleBypass = response.ok() && payload.includes("'1'='1");

      if (hasError || timeBasedSuccess || possibleBypass) {
        results.push({
          vulnerable: true,
          injectionType: 'SQL Injection',
          payload,
          evidence: hasError ? 'SQL error in response' :
                   timeBasedSuccess ? `Response delayed ${responseTime}ms` :
                   'Possible authentication bypass',
          severity: 'critical',
        });
      }
    }

    return results;
  }

  // Test NoSQL Injection
  async testNoSQLInjection(
    endpoint: string,
    paramName: string
  ): Promise<InjectionTestResult[]> {
    const results: InjectionTestResult[] = [];

    for (const payload of NOSQL_INJECTION_PAYLOADS) {
      try {
        const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
          data: { [paramName]: JSON.parse(payload) },
          headers: { 'Content-Type': 'application/json' },
        });

        // Check if injection succeeded (unexpected success)
        if (response.ok()) {
          const body = await response.json();
          if (body.data && Array.isArray(body.data) && body.data.length > 1) {
            results.push({
              vulnerable: true,
              injectionType: 'NoSQL Injection',
              payload,
              evidence: 'Query returned multiple records',
              severity: 'critical',
            });
          }
        }
      } catch {
        // JSON parse error is expected for some payloads
      }
    }

    return results;
  }

  // Test Command Injection
  async testCommandInjection(
    endpoint: string,
    paramName: string
  ): Promise<InjectionTestResult[]> {
    const results: InjectionTestResult[] = [];

    for (const payload of COMMAND_INJECTION_PAYLOADS) {
      const startTime = Date.now();

      const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
        data: { [paramName]: payload },
      });

      const responseTime = Date.now() - startTime;
      const body = await response.text();

      // Check for command output in response
      const commandOutputIndicators = [
        'root:',           // /etc/passwd
        'uid=',            // id command
        'total ',          // ls -la
        'Directory of',    // Windows dir
        '[extensions]',    // win.ini
      ];

      const hasOutput = commandOutputIndicators.some(indicator =>
        body.includes(indicator)
      );

      // Check for time-based (sleep command)
      const isTimeBased = payload.includes('sleep');
      const timeBasedSuccess = isTimeBased && responseTime > 4500;

      if (hasOutput || timeBasedSuccess) {
        results.push({
          vulnerable: true,
          injectionType: 'Command Injection',
          payload,
          evidence: hasOutput ? 'Command output in response' :
                   `Response delayed ${responseTime}ms`,
          severity: 'critical',
        });
      }
    }

    return results;
  }

  // Test form fields for injection
  async testFormInjection(
    formUrl: string,
    fieldSelectors: string[]
  ): Promise<InjectionTestResult[]> {
    const results: InjectionTestResult[] = [];

    await this.page.goto(`${this.baseUrl}${formUrl}`);

    for (const selector of fieldSelectors) {
      for (const payload of SQL_INJECTION_PAYLOADS.slice(0, 5)) {
        await this.page.fill(selector, payload);

        // Check if page shows SQL error
        const pageContent = await this.page.content();
        if (pageContent.toLowerCase().includes('sql') &&
            pageContent.toLowerCase().includes('error')) {
          results.push({
            vulnerable: true,
            injectionType: 'SQL Injection (Form)',
            payload,
            evidence: `Field ${selector} shows SQL error`,
            severity: 'critical',
          });
        }
      }
    }

    return results;
  }
}

// ============================================
// 3. Playwright Injection Tests
// ============================================

test.describe('Injection Security Tests', () => {
  let injectionTester: InjectionTester;

  test.beforeEach(async ({ page, request }) => {
    injectionTester = new InjectionTester(page, request, 'https://example.com');
  });

  test('login should be protected against SQL injection', async () => {
    const results = await injectionTester.testSQLInjection(
      '/api/login',
      'username'
    );

    const vulnerabilities = results.filter(r => r.vulnerable);
    expect(vulnerabilities).toHaveLength(0);
  });

  test('search should be protected against command injection', async () => {
    const results = await injectionTester.testCommandInjection(
      '/api/search',
      'query'
    );

    const vulnerabilities = results.filter(r => r.vulnerable);
    expect(vulnerabilities).toHaveLength(0);
  });
});

// ============================================
// 4. Safe Input Validation Example
// ============================================

function sanitizeInput(input: string): string {
  // Remove potentially dangerous characters
  return input
    .replace(/['"`;\\]/g, '')  // Remove quotes and special chars
    .replace(/--/g, '')         // Remove SQL comments
    .replace(/\/\*/g, '')       // Remove block comments
    .trim();
}

function isValidInput(input: string, pattern: RegExp): boolean {
  return pattern.test(input);
}

// Example: Validate username (alphanumeric only)
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

/**
 * EXERCISE:
 * 1. Test your application's login form for SQL injection
 * 2. Check search functionality for command injection
 * 3. Test API endpoints with NoSQL payloads
 * 4. Verify file upload paths for path traversal
 * 5. Test XML inputs for XXE injection
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prevent SQL injection?
 * A1: Use parameterized queries (prepared statements),
 *     ORMs with proper escaping, input validation,
 *     and least privilege database accounts.
 *
 * Q2: What's the difference between SQL and NoSQL injection?
 * A2: SQL injection targets relational databases with SQL syntax.
 *     NoSQL injection targets document databases using operators
 *     like $gt, $ne, $where in MongoDB.
 */

/**
 * LEARNING:
 * - Always use parameterized queries, never string concatenation
 * - Validate and sanitize all user input
 * - Use allowlists for expected input patterns
 * - Test with both error-based and time-based payloads
 *
 * ONE LINER:
 * "Injection testing: Never trust user input, always parameterize."
 */

export { InjectionTester, SQL_INJECTION_PAYLOADS, sanitizeInput };
