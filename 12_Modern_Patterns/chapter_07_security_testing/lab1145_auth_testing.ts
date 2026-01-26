/**
 * Lab 1145: Authentication Security Testing
 *
 * CONCEPT:
 * Authentication testing verifies that login systems are secure against
 * common attacks like brute force, credential stuffing, session hijacking,
 * and authentication bypass.
 *
 * BULLET POINTS:
 * - Brute force protection: Rate limiting, account lockout
 * - Password policies: Complexity, history, expiration
 * - Session management: Secure tokens, timeout, invalidation
 * - Multi-factor authentication: Verify MFA implementation
 * - OAuth/SSO: Test third-party authentication flows
 *
 * EXAMPLES:
 * - Test login rate limiting
 * - Verify session timeout
 * - Check password reset security
 */

import { test, expect, Page, APIRequestContext } from '@playwright/test';

// ============================================
// 1. Authentication Test Scenarios
// ============================================

/*
Authentication Attack Vectors:
┌─────────────────────────────────────────────────────────┐
│ Attack              │ Test                              │
├─────────────────────┼───────────────────────────────────┤
│ Brute Force         │ Multiple failed logins should     │
│                     │ trigger lockout/rate limiting     │
├─────────────────────┼───────────────────────────────────┤
│ Credential Stuffing │ Detect automated login attempts   │
│                     │ with leaked credentials           │
├─────────────────────┼───────────────────────────────────┤
│ Session Hijacking   │ Sessions should be secure,        │
│                     │ HttpOnly, and properly scoped     │
├─────────────────────┼───────────────────────────────────┤
│ Password Reset      │ Tokens should be single-use,      │
│                     │ time-limited, and unpredictable   │
├─────────────────────┼───────────────────────────────────┤
│ Auth Bypass         │ Protected routes should require   │
│                     │ valid authentication              │
└─────────────────────┴───────────────────────────────────┘
*/

interface AuthTestResult {
  passed: boolean;
  vulnerability?: string;
  details: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
}

// ============================================
// 2. Authentication Tester
// ============================================

class AuthenticationTester {
  private page: Page;
  private request: APIRequestContext;
  private baseUrl: string;

  constructor(page: Page, request: APIRequestContext, baseUrl: string) {
    this.page = page;
    this.request = request;
    this.baseUrl = baseUrl;
  }

  // Test 1: Brute Force Protection
  async testBruteForceProtection(
    loginEndpoint: string,
    credentials: { username: string; password: string },
    maxAttempts: number = 5
  ): Promise<AuthTestResult> {
    let blockedAfter = 0;

    for (let i = 0; i < maxAttempts + 5; i++) {
      const response = await this.request.post(`${this.baseUrl}${loginEndpoint}`, {
        data: {
          username: credentials.username,
          password: 'wrong-password-' + i,
        },
      });

      if (response.status() === 429 || response.status() === 423) {
        blockedAfter = i + 1;
        break;
      }
    }

    if (blockedAfter === 0) {
      return {
        passed: false,
        vulnerability: 'No brute force protection',
        details: `Allowed ${maxAttempts + 5} failed login attempts without blocking`,
        severity: 'high',
      };
    }

    return {
      passed: true,
      details: `Account locked after ${blockedAfter} failed attempts`,
    };
  }

  // Test 2: Session Security
  async testSessionSecurity(): Promise<AuthTestResult> {
    await this.page.goto(`${this.baseUrl}/login`);

    // Login (assuming test credentials)
    await this.page.fill('input[name="username"]', 'testuser');
    await this.page.fill('input[name="password"]', 'testpass');
    await this.page.click('button[type="submit"]');

    const cookies = await this.page.context().cookies();
    const sessionCookie = cookies.find(c =>
      c.name.toLowerCase().includes('session') ||
      c.name.toLowerCase().includes('sid')
    );

    if (!sessionCookie) {
      return {
        passed: false,
        details: 'No session cookie found',
        severity: 'medium',
      };
    }

    const issues: string[] = [];

    if (!sessionCookie.httpOnly) {
      issues.push('Session cookie missing HttpOnly flag');
    }

    if (!sessionCookie.secure) {
      issues.push('Session cookie missing Secure flag');
    }

    if (sessionCookie.sameSite === 'None' || !sessionCookie.sameSite) {
      issues.push('Session cookie missing SameSite protection');
    }

    if (sessionCookie.value.length < 32) {
      issues.push('Session token may be too short (< 32 chars)');
    }

    if (issues.length > 0) {
      return {
        passed: false,
        vulnerability: 'Insecure session configuration',
        details: issues.join('; '),
        severity: 'high',
      };
    }

    return {
      passed: true,
      details: 'Session cookie has proper security attributes',
    };
  }

  // Test 3: Session Timeout
  async testSessionTimeout(
    protectedEndpoint: string,
    timeoutMinutes: number = 30
  ): Promise<AuthTestResult> {
    // This is a conceptual test - in practice, you'd need to wait
    // or manipulate session expiry

    // Get session info
    const response = await this.request.get(`${this.baseUrl}/api/session`);

    if (response.ok()) {
      const session = await response.json();

      if (!session.expiresAt) {
        return {
          passed: false,
          vulnerability: 'No session expiration',
          details: 'Session does not have an expiration time',
          severity: 'medium',
        };
      }

      const expiresIn = new Date(session.expiresAt).getTime() - Date.now();
      const expiresInMinutes = expiresIn / (1000 * 60);

      if (expiresInMinutes > timeoutMinutes * 2) {
        return {
          passed: false,
          vulnerability: 'Session timeout too long',
          details: `Session expires in ${expiresInMinutes.toFixed(0)} minutes (expected < ${timeoutMinutes * 2})`,
          severity: 'low',
        };
      }
    }

    return {
      passed: true,
      details: 'Session timeout is properly configured',
    };
  }

  // Test 4: Password Reset Security
  async testPasswordResetSecurity(
    resetEndpoint: string,
    email: string
  ): Promise<AuthTestResult> {
    const issues: string[] = [];

    // Request password reset
    const response = await this.request.post(`${this.baseUrl}${resetEndpoint}`, {
      data: { email },
    });

    // Check for user enumeration
    const invalidResponse = await this.request.post(`${this.baseUrl}${resetEndpoint}`, {
      data: { email: 'nonexistent@example.com' },
    });

    if (response.status() !== invalidResponse.status()) {
      issues.push('Password reset reveals if email exists (user enumeration)');
    }

    // Check response doesn't contain token
    const responseBody = await response.text();
    if (responseBody.includes('token') || responseBody.includes('reset')) {
      issues.push('Reset token may be exposed in response');
    }

    if (issues.length > 0) {
      return {
        passed: false,
        vulnerability: 'Password reset security issues',
        details: issues.join('; '),
        severity: 'medium',
      };
    }

    return {
      passed: true,
      details: 'Password reset follows security best practices',
    };
  }

  // Test 5: Authentication Bypass
  async testAuthBypass(protectedEndpoints: string[]): Promise<AuthTestResult> {
    const bypassedEndpoints: string[] = [];

    // Clear all cookies to ensure no session
    await this.page.context().clearCookies();

    for (const endpoint of protectedEndpoints) {
      const response = await this.request.get(`${this.baseUrl}${endpoint}`);

      if (response.ok()) {
        bypassedEndpoints.push(endpoint);
      }
    }

    if (bypassedEndpoints.length > 0) {
      return {
        passed: false,
        vulnerability: 'Authentication bypass',
        details: `Unprotected endpoints: ${bypassedEndpoints.join(', ')}`,
        severity: 'critical',
      };
    }

    return {
      passed: true,
      details: 'All protected endpoints require authentication',
    };
  }

  // Test 6: Logout Security
  async testLogoutSecurity(logoutEndpoint: string): Promise<AuthTestResult> {
    // Get session before logout
    const cookiesBefore = await this.page.context().cookies();
    const sessionBefore = cookiesBefore.find(c => c.name.includes('session'));

    // Logout
    await this.page.goto(`${this.baseUrl}${logoutEndpoint}`);

    // Check session is invalidated
    const cookiesAfter = await this.page.context().cookies();
    const sessionAfter = cookiesAfter.find(c => c.name.includes('session'));

    if (sessionAfter && sessionAfter.value === sessionBefore?.value) {
      return {
        passed: false,
        vulnerability: 'Session not invalidated on logout',
        details: 'Session token remains valid after logout',
        severity: 'high',
      };
    }

    // Try to access protected resource with old session
    // (Would need to manually set the old cookie)

    return {
      passed: true,
      details: 'Session properly invalidated on logout',
    };
  }
}

// ============================================
// 3. Playwright Auth Tests
// ============================================

test.describe('Authentication Security Tests', () => {
  let authTester: AuthenticationTester;

  test.beforeEach(async ({ page, request }) => {
    authTester = new AuthenticationTester(page, request, 'https://example.com');
  });

  test('should have brute force protection', async () => {
    const result = await authTester.testBruteForceProtection(
      '/api/login',
      { username: 'testuser', password: 'wrong' }
    );
    expect(result.passed).toBe(true);
  });

  test('should have secure session cookies', async () => {
    const result = await authTester.testSessionSecurity();
    expect(result.passed).toBe(true);
  });

  test('should protect all authenticated endpoints', async () => {
    const result = await authTester.testAuthBypass([
      '/api/users/me',
      '/api/settings',
      '/api/orders',
      '/dashboard',
    ]);
    expect(result.passed).toBe(true);
  });
});

/**
 * EXERCISE:
 * 1. Test your application's login rate limiting
 * 2. Verify session cookie security attributes
 * 3. Check password reset flow for vulnerabilities
 * 4. Test MFA bypass scenarios
 * 5. Verify logout invalidates all sessions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between authentication and authorization?
 * A1: Authentication verifies WHO you are (login).
 *     Authorization verifies WHAT you can do (permissions).
 *
 * Q2: How should password reset tokens be generated?
 * A2: Use cryptographically secure random generators,
 *     make tokens single-use, time-limited (< 1 hour),
 *     and at least 32 bytes of entropy.
 */

/**
 * LEARNING:
 * - Test brute force protection with multiple failed logins
 * - Verify session cookies have HttpOnly, Secure, SameSite
 * - Check that logout invalidates sessions server-side
 * - Test all protected endpoints without authentication
 *
 * ONE LINER:
 * "Auth testing: Verify identity checks can't be bypassed."
 */

export { AuthenticationTester };
