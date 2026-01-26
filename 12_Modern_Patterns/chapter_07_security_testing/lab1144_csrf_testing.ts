/**
 * Lab 1144: CSRF (Cross-Site Request Forgery) Testing
 *
 * CONCEPT:
 * CSRF attacks trick users into performing unwanted actions on sites
 * where they're authenticated. Testing verifies that CSRF protections
 * (tokens, SameSite cookies, origin checks) are properly implemented.
 *
 * BULLET POINTS:
 * - CSRF tokens: Unique tokens that must accompany state-changing requests
 * - SameSite cookies: Prevent cookies from being sent with cross-site requests
 * - Origin/Referer validation: Check request origin matches expected domain
 * - Double-submit cookies: Token in cookie and request body must match
 * - Custom headers: Require custom headers that can't be set cross-origin
 *
 * EXAMPLES:
 * - Test form submission without CSRF token
 * - Verify token validation on state-changing endpoints
 * - Check SameSite cookie attributes
 */

import { test, expect, Page, APIRequestContext } from '@playwright/test';

// ============================================
// 1. CSRF Attack Scenarios
// ============================================

/*
CSRF Attack Flow:
1. User logs into legitimate site (bank.com)
2. User visits malicious site (evil.com)
3. Evil.com contains hidden form that submits to bank.com
4. Browser sends user's cookies with the request
5. Bank.com processes request as if user initiated it

Protection Methods:
┌─────────────────────────────────────────────────────────┐
│ Method              │ How it works                      │
├─────────────────────┼───────────────────────────────────┤
│ CSRF Token          │ Server generates unique token     │
│                     │ that must be included in requests │
├─────────────────────┼───────────────────────────────────┤
│ SameSite Cookie     │ Cookie only sent with same-site   │
│                     │ requests (Strict/Lax)             │
├─────────────────────┼───────────────────────────────────┤
│ Origin Check        │ Verify Origin header matches      │
│                     │ expected domain                   │
├─────────────────────┼───────────────────────────────────┤
│ Custom Header       │ Require X-Requested-With header   │
│                     │ (can't be set cross-origin)       │
└─────────────────────┴───────────────────────────────────┘
*/

// ============================================
// 2. CSRF Test Helper
// ============================================

interface CSRFTestResult {
  vulnerable: boolean;
  details: string;
  recommendation?: string;
}

class CSRFTester {
  private page: Page;
  private request: APIRequestContext;
  private baseUrl: string;

  constructor(page: Page, request: APIRequestContext, baseUrl: string) {
    this.page = page;
    this.request = request;
    this.baseUrl = baseUrl;
  }

  // Test 1: Request without CSRF token
  async testMissingToken(endpoint: string, method: string, body: any): Promise<CSRFTestResult> {
    try {
      const response = await this.request.fetch(`${this.baseUrl}${endpoint}`, {
        method,
        data: body,
        headers: {
          'Content-Type': 'application/json',
          // Intentionally NOT including CSRF token
        },
      });

      if (response.ok()) {
        return {
          vulnerable: true,
          details: `Endpoint ${endpoint} accepts requests without CSRF token`,
          recommendation: 'Implement CSRF token validation for all state-changing requests',
        };
      }

      return {
        vulnerable: false,
        details: `Endpoint properly rejects requests without CSRF token (${response.status()})`,
      };
    } catch (error: any) {
      return {
        vulnerable: false,
        details: `Request failed: ${error.message}`,
      };
    }
  }

  // Test 2: Request with invalid CSRF token
  async testInvalidToken(endpoint: string, method: string, body: any): Promise<CSRFTestResult> {
    const invalidTokens = [
      'invalid-token-12345',
      '',
      'null',
      '<script>alert(1)</script>',
      '../../../etc/passwd',
    ];

    for (const token of invalidTokens) {
      const response = await this.request.fetch(`${this.baseUrl}${endpoint}`, {
        method,
        data: { ...body, _csrf: token },
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
      });

      if (response.ok()) {
        return {
          vulnerable: true,
          details: `Endpoint accepts invalid CSRF token: "${token}"`,
          recommendation: 'Validate CSRF tokens against server-side stored values',
        };
      }
    }

    return {
      vulnerable: false,
      details: 'Endpoint properly rejects all invalid CSRF tokens',
    };
  }

  // Test 3: Cross-origin request simulation
  async testCrossOriginRequest(endpoint: string, method: string, body: any): Promise<CSRFTestResult> {
    const response = await this.request.fetch(`${this.baseUrl}${endpoint}`, {
      method,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'https://evil-site.com',
        'Referer': 'https://evil-site.com/attack-page',
      },
    });

    if (response.ok()) {
      return {
        vulnerable: true,
        details: 'Endpoint accepts requests from different origin',
        recommendation: 'Implement Origin/Referer header validation',
      };
    }

    return {
      vulnerable: false,
      details: 'Endpoint properly rejects cross-origin requests',
    };
  }

  // Test 4: Check SameSite cookie attribute
  async testSameSiteCookie(): Promise<CSRFTestResult> {
    await this.page.goto(this.baseUrl);
    const cookies = await this.page.context().cookies();

    const sessionCookies = cookies.filter(c =>
      c.name.toLowerCase().includes('session') ||
      c.name.toLowerCase().includes('auth') ||
      c.name.toLowerCase().includes('token')
    );

    const vulnerableCookies = sessionCookies.filter(c =>
      c.sameSite === 'None' || !c.sameSite
    );

    if (vulnerableCookies.length > 0) {
      return {
        vulnerable: true,
        details: `Cookies without SameSite protection: ${vulnerableCookies.map(c => c.name).join(', ')}`,
        recommendation: 'Set SameSite=Strict or SameSite=Lax on session cookies',
      };
    }

    return {
      vulnerable: false,
      details: 'All session cookies have SameSite protection',
    };
  }

  // Test 5: Token reuse after logout
  async testTokenReuseAfterLogout(
    loginEndpoint: string,
    logoutEndpoint: string,
    protectedEndpoint: string,
    credentials: any
  ): Promise<CSRFTestResult> {
    // Login and get CSRF token
    await this.page.goto(`${this.baseUrl}/login`);
    const csrfToken = await this.page.locator('input[name="_csrf"]').getAttribute('value');

    // Logout
    await this.page.goto(`${this.baseUrl}${logoutEndpoint}`);

    // Try to use old token
    const response = await this.request.fetch(`${this.baseUrl}${protectedEndpoint}`, {
      method: 'POST',
      headers: {
        'X-CSRF-Token': csrfToken || '',
      },
    });

    if (response.ok()) {
      return {
        vulnerable: true,
        details: 'CSRF token remains valid after logout',
        recommendation: 'Invalidate CSRF tokens on logout',
      };
    }

    return {
      vulnerable: false,
      details: 'CSRF tokens are properly invalidated on logout',
    };
  }
}

// ============================================
// 3. Playwright CSRF Tests
// ============================================

test.describe('CSRF Security Tests', () => {
  let csrfTester: CSRFTester;

  test.beforeEach(async ({ page, request }) => {
    csrfTester = new CSRFTester(page, request, 'https://example.com');
  });

  test('should reject requests without CSRF token', async () => {
    const result = await csrfTester.testMissingToken(
      '/api/transfer',
      'POST',
      { amount: 1000, to: 'attacker' }
    );

    expect(result.vulnerable).toBe(false);
  });

  test('should reject invalid CSRF tokens', async () => {
    const result = await csrfTester.testInvalidToken(
      '/api/transfer',
      'POST',
      { amount: 1000, to: 'attacker' }
    );

    expect(result.vulnerable).toBe(false);
  });

  test('should reject cross-origin requests', async () => {
    const result = await csrfTester.testCrossOriginRequest(
      '/api/transfer',
      'POST',
      { amount: 1000, to: 'attacker' }
    );

    expect(result.vulnerable).toBe(false);
  });

  test('should have SameSite cookie protection', async () => {
    const result = await csrfTester.testSameSiteCookie();
    expect(result.vulnerable).toBe(false);
  });
});

// ============================================
// 4. CSRF Token Extraction Helper
// ============================================

async function extractCSRFToken(page: Page): Promise<string | null> {
  // Try common CSRF token locations
  const selectors = [
    'input[name="_csrf"]',
    'input[name="csrf_token"]',
    'input[name="authenticity_token"]',
    'meta[name="csrf-token"]',
  ];

  for (const selector of selectors) {
    const element = page.locator(selector).first();
    if (await element.count() > 0) {
      const value = await element.getAttribute('value') ||
                    await element.getAttribute('content');
      if (value) return value;
    }
  }

  return null;
}

/**
 * EXERCISE:
 * 1. Test CSRF protection on your application's forms
 * 2. Verify token rotation on sensitive actions
 * 3. Check all state-changing endpoints
 * 4. Test token binding to user session
 * 5. Verify CORS configuration
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between CSRF and XSS?
 * A1: CSRF tricks users into performing actions they didn't intend.
 *     XSS injects malicious scripts into pages. CSRF exploits trust
 *     the server has in the user; XSS exploits trust the user has
 *     in the server.
 *
 * Q2: Why isn't checking Referer header enough?
 * A2: Referer can be stripped by privacy settings, proxies, or
 *     HTTPS→HTTP transitions. It's a defense-in-depth measure,
 *     not a primary protection.
 */

/**
 * LEARNING:
 * - CSRF tokens must be unique per session/request
 * - SameSite cookies provide browser-level protection
 * - Always validate Origin/Referer as additional check
 * - Test all state-changing endpoints (POST, PUT, DELETE)
 *
 * ONE LINER:
 * "CSRF testing: Ensure actions require user intent, not just cookies."
 */

export { CSRFTester, extractCSRFToken };
