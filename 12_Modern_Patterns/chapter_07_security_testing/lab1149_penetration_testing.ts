/**
 * Lab 1149: Penetration Testing with Playwright
 *
 * CONCEPT:
 * Penetration testing (pen testing) simulates real-world attacks to find
 * vulnerabilities before malicious actors do. Playwright can automate
 * many pen testing scenarios for web applications.
 *
 * BULLET POINTS:
 * - Reconnaissance: Gather information about the target
 * - Scanning: Identify open ports, services, vulnerabilities
 * - Exploitation: Attempt to exploit found vulnerabilities
 * - Post-exploitation: Assess impact and persistence
 * - Reporting: Document findings and recommendations
 *
 * EXAMPLES:
 * - Automated vulnerability scanning
 * - Authentication bypass testing
 * - Session management testing
 */

import { test, expect, Page, APIRequestContext } from '@playwright/test';

// ============================================
// 1. Pen Test Phases
// ============================================

/*
Penetration Testing Methodology:

┌─────────────────────────────────────────────────────────────┐
│ Phase 1: RECONNAISSANCE                                      │
│ - Gather information about target                           │
│ - Identify technologies, endpoints, users                   │
├─────────────────────────────────────────────────────────────┤
│ Phase 2: SCANNING                                           │
│ - Port scanning, vulnerability scanning                     │
│ - Identify potential attack vectors                         │
├─────────────────────────────────────────────────────────────┤
│ Phase 3: EXPLOITATION                                       │
│ - Attempt to exploit vulnerabilities                        │
│ - Gain unauthorized access                                  │
├─────────────────────────────────────────────────────────────┤
│ Phase 4: POST-EXPLOITATION                                  │
│ - Assess impact, escalate privileges                        │
│ - Determine data exposure                                   │
├─────────────────────────────────────────────────────────────┤
│ Phase 5: REPORTING                                          │
│ - Document findings, severity, recommendations              │
│ - Provide remediation guidance                              │
└─────────────────────────────────────────────────────────────┘
*/

// ============================================
// 2. Reconnaissance Module
// ============================================

interface ReconResult {
  technologies: string[];
  endpoints: string[];
  forms: string[];
  cookies: string[];
  headers: Record<string, string>;
}

class ReconModule {
  constructor(private page: Page, private request: APIRequestContext) {}

  async gatherInfo(baseUrl: string): Promise<ReconResult> {
    await this.page.goto(baseUrl);

    // Detect technologies
    const technologies = await this.detectTechnologies();

    // Find endpoints
    const endpoints = await this.findEndpoints();

    // Find forms
    const forms = await this.findForms();

    // Get cookies
    const cookies = (await this.page.context().cookies()).map(c => c.name);

    // Get response headers
    const response = await this.request.get(baseUrl);
    const headers = response.headers();

    return { technologies, endpoints, forms, cookies, headers };
  }

  private async detectTechnologies(): Promise<string[]> {
    const techs: string[] = [];

    // Check for common frameworks
    const checks = [
      { selector: '[ng-app], [ng-controller]', tech: 'Angular' },
      { selector: '[data-reactroot], [data-reactid]', tech: 'React' },
      { selector: '[data-v-]', tech: 'Vue.js' },
      { selector: 'script[src*="jquery"]', tech: 'jQuery' },
    ];

    for (const check of checks) {
      if (await this.page.locator(check.selector).count() > 0) {
        techs.push(check.tech);
      }
    }

    // Check meta tags
    const generator = await this.page.locator('meta[name="generator"]').getAttribute('content');
    if (generator) techs.push(generator);

    return techs;
  }

  private async findEndpoints(): Promise<string[]> {
    const links = await this.page.locator('a[href]').all();
    const endpoints: Set<string> = new Set();

    for (const link of links) {
      const href = await link.getAttribute('href');
      if (href && !href.startsWith('http') && !href.startsWith('#')) {
        endpoints.add(href);
      }
    }

    return Array.from(endpoints);
  }

  private async findForms(): Promise<string[]> {
    const forms = await this.page.locator('form').all();
    const formInfo: string[] = [];

    for (const form of forms) {
      const action = await form.getAttribute('action') || 'current page';
      const method = await form.getAttribute('method') || 'GET';
      formInfo.push(`${method.toUpperCase()} ${action}`);
    }

    return formInfo;
  }
}

// ============================================
// 3. Vulnerability Scanner
// ============================================

interface VulnerabilityFinding {
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  description: string;
  evidence?: string;
  recommendation: string;
}

class VulnerabilityScanner {
  private findings: VulnerabilityFinding[] = [];

  constructor(private page: Page, private request: APIRequestContext) {}

  async scan(baseUrl: string): Promise<VulnerabilityFinding[]> {
    this.findings = [];

    await this.checkSecurityHeaders(baseUrl);
    await this.checkSensitiveDataExposure(baseUrl);
    await this.checkDirectoryListing(baseUrl);
    await this.checkErrorHandling(baseUrl);

    return this.findings;
  }

  private async checkSecurityHeaders(url: string): Promise<void> {
    const response = await this.request.get(url);
    const headers = response.headers();

    const requiredHeaders = [
      { name: 'content-security-policy', severity: 'high' as const },
      { name: 'strict-transport-security', severity: 'high' as const },
      { name: 'x-frame-options', severity: 'medium' as const },
      { name: 'x-content-type-options', severity: 'low' as const },
    ];

    for (const header of requiredHeaders) {
      if (!headers[header.name]) {
        this.findings.push({
          type: 'Missing Security Header',
          severity: header.severity,
          description: `${header.name} header is missing`,
          recommendation: `Add ${header.name} header to all responses`,
        });
      }
    }
  }

  private async checkSensitiveDataExposure(url: string): Promise<void> {
    const sensitiveFiles = [
      '/.env', '/.git/config', '/config.json', '/package.json',
      '/wp-config.php', '/.htaccess', '/web.config',
    ];

    for (const file of sensitiveFiles) {
      const response = await this.request.get(`${url}${file}`);
      if (response.ok()) {
        this.findings.push({
          type: 'Sensitive File Exposure',
          severity: 'critical',
          description: `Sensitive file accessible: ${file}`,
          evidence: `GET ${file} returned 200`,
          recommendation: 'Block access to sensitive files',
        });
      }
    }
  }

  private async checkDirectoryListing(url: string): Promise<void> {
    const directories = ['/images/', '/uploads/', '/backup/', '/admin/'];

    for (const dir of directories) {
      const response = await this.request.get(`${url}${dir}`);
      const body = await response.text();

      if (body.includes('Index of') || body.includes('Directory listing')) {
        this.findings.push({
          type: 'Directory Listing Enabled',
          severity: 'medium',
          description: `Directory listing enabled: ${dir}`,
          recommendation: 'Disable directory listing',
        });
      }
    }
  }

  private async checkErrorHandling(url: string): Promise<void> {
    // Trigger error with invalid input
    const response = await this.request.get(`${url}/api/test?id='`);
    const body = await response.text();

    const errorPatterns = [
      'stack trace', 'exception', 'error in', 'syntax error',
      'mysql_', 'pg_', 'ORA-', 'at line',
    ];

    for (const pattern of errorPatterns) {
      if (body.toLowerCase().includes(pattern.toLowerCase())) {
        this.findings.push({
          type: 'Verbose Error Messages',
          severity: 'medium',
          description: 'Application exposes detailed error messages',
          evidence: `Found "${pattern}" in error response`,
          recommendation: 'Use generic error messages in production',
        });
        break;
      }
    }
  }

  getReport(): string {
    const lines: string[] = [];
    lines.push('# Vulnerability Scan Report\n');

    const bySeverity = {
      critical: this.findings.filter(f => f.severity === 'critical'),
      high: this.findings.filter(f => f.severity === 'high'),
      medium: this.findings.filter(f => f.severity === 'medium'),
      low: this.findings.filter(f => f.severity === 'low'),
    };

    lines.push(`## Summary`);
    lines.push(`- Critical: ${bySeverity.critical.length}`);
    lines.push(`- High: ${bySeverity.high.length}`);
    lines.push(`- Medium: ${bySeverity.medium.length}`);
    lines.push(`- Low: ${bySeverity.low.length}\n`);

    for (const finding of this.findings) {
      lines.push(`### [${finding.severity.toUpperCase()}] ${finding.type}`);
      lines.push(finding.description);
      if (finding.evidence) lines.push(`Evidence: ${finding.evidence}`);
      lines.push(`Recommendation: ${finding.recommendation}\n`);
    }

    return lines.join('\n');
  }
}

// ============================================
// 4. Playwright Pen Tests
// ============================================

test.describe('Penetration Testing', () => {
  test('reconnaissance scan', async ({ page, request }) => {
    const recon = new ReconModule(page, request);
    const result = await recon.gatherInfo('https://example.com');

    console.log('Technologies:', result.technologies);
    console.log('Endpoints:', result.endpoints.slice(0, 10));
    console.log('Forms:', result.forms);
  });

  test('vulnerability scan', async ({ page, request }) => {
    const scanner = new VulnerabilityScanner(page, request);
    const findings = await scanner.scan('https://example.com');

    console.log(scanner.getReport());

    const critical = findings.filter(f => f.severity === 'critical');
    expect(critical).toHaveLength(0);
  });
});

/**
 * EXERCISE:
 * 1. Run reconnaissance on your application
 * 2. Perform vulnerability scanning
 * 3. Test authentication bypass scenarios
 * 4. Document all findings
 * 5. Create remediation plan
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between pen testing and vulnerability scanning?
 * A1: Vulnerability scanning is automated detection of known issues.
 *     Pen testing includes manual exploitation and creative attacks.
 *
 * Q2: When should you perform pen testing?
 * A2: Before major releases, after significant changes, annually,
 *     and after security incidents.
 */

/**
 * LEARNING:
 * - Pen testing simulates real attacks
 * - Follow methodology: recon, scan, exploit, report
 * - Always get authorization before testing
 * - Document everything for remediation
 *
 * ONE LINER:
 * "Pen testing: Find vulnerabilities before attackers do."
 */

export { ReconModule, VulnerabilityScanner };
